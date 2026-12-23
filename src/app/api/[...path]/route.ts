import { getLocale, getTranslations } from 'next-intl/server';
import { NextRequest, NextResponse } from 'next/server';
import { frontendEnv, serverEnv } from '@/config/env';
import type { Locale } from '@/i18n/config';
import type { ApiSuccessEnvelope } from '@/types/api';

const ACCESS_COOKIE = 'ht_access';
const ACCESS_COOKIE_PATH = '/api';
const REFRESH_COOKIE = 'ht_refresh';
const REFRESH_COOKIE_PATH = '/api/auth';
const MAX_BODY_BYTES = 5_000_000;
const NO_STORE = { 'Cache-Control': 'private, no-store' };
const ID_RE = /^[a-zA-Z0-9_-]{16,128}$/;

type ResourceSpec = {
  routes: Record<string, readonly string[]>;
  byId?: readonly string[];
};

const ALLOWED_RESOURCES: Record<string, ResourceSpec> = {
  auth: {
    routes: { login: ['POST'], refresh: ['POST'], logout: ['POST'], me: ['GET'] },
  },
  users: {
    routes: { '': ['GET', 'POST'], many: ['GET'], summary: ['GET'], bulk: ['PUT', 'DELETE'] },
    byId: ['GET', 'PUT', 'DELETE'],
  },
};

type Session = { accessToken: string; refreshToken: string; user?: unknown };

function isAllowed(method: string, path: string): boolean {
  const slash = path.indexOf('/');
  const resource = slash === -1 ? path : path.slice(0, slash);
  const sub = slash === -1 ? '' : path.slice(slash + 1);
  if (slash !== -1 && !sub) return false;

  const spec = Object.hasOwn(ALLOWED_RESOURCES, resource)
    ? ALLOWED_RESOURCES[resource]
    : undefined;
  if (!spec) return false;

  const methods = Object.hasOwn(spec.routes, sub) ? spec.routes[sub] : undefined;
  if (methods?.includes(method)) return true;

  return Boolean(
    sub &&
      !Object.hasOwn(spec.routes, sub) &&
      spec.byId?.includes(method) &&
      ID_RE.test(sub),
  );
}

function isSameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  return Boolean(origin && origin === `${req.nextUrl.protocol}//${host}`);
}

/**
 * IP do reverse proxy gần nhất (hoặc chính Next khi không có proxy) ghi nhận.
 * Chỉ lấy mục cuối vì các mục đứng trước do trình duyệt tự khai được.
 */
function clientIp(request: NextRequest): string | undefined {
  return request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim();
}

async function upstreamRequest(
  request: NextRequest,
  path: string,
  locale: Locale,
  tokens: { access?: string; refresh?: string },
): Promise<Response> {
  const { method, nextUrl } = request;
  const isLogin = path === 'auth/login';
  const isRotate = path === 'auth/refresh';
  const ip = clientIp(request);

  let body: string | undefined;
  if (isRotate) {
    body = JSON.stringify({ refreshToken: tokens.refresh });
  } else if (method !== 'GET') {
    body = (await request.text()) || undefined;
  }

  return fetch(`${serverEnv.apiBaseUrl}/${path}${nextUrl.search}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'x-custom-lang': locale,
      ...(ip && { 'X-Forwarded-For': ip }),
      ...(tokens.access &&
        !isLogin &&
        !isRotate && { Authorization: `Bearer ${tokens.access}` }),
    },
    body,
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.any([
      request.signal,
      AbortSignal.timeout(frontendEnv.apiTimeoutMs),
    ]),
  });
}

async function sessionResponse(
  response: Response,
  isLogin: boolean,
): Promise<{ response: NextResponse; session: Session }> {
  const { data } = (await response.json()) as ApiSuccessEnvelope<Session>;
  if (!data?.accessToken || !data.refreshToken) {
    throw new Error('INVALID_SESSION');
  }
  return {
    session: data,
    response: NextResponse.json(
      { success: true, data: isLogin ? data.user : true },
      { headers: NO_STORE },
    ),
  };
}

function setSessionCookies(
  res: NextResponse,
  session: Session | null,
  isHttps: boolean,
): void {
  const options = {
    httpOnly: true,
    sameSite: 'strict' as const,
    secure: isHttps,
    ...(session ? {} : { maxAge: 0 }),
  };
  res.cookies.set(ACCESS_COOKIE, session?.accessToken ?? '', {
    ...options,
    path: ACCESS_COOKIE_PATH,
  });
  res.cookies.set(REFRESH_COOKIE, session?.refreshToken ?? '', {
    ...options,
    path: REFRESH_COOKIE_PATH,
  });
}

async function apiUnavailable(locale: Locale): Promise<NextResponse> {
  const t = await getTranslations({ locale, namespace: 'common' });
  return NextResponse.json(
    {
      success: false,
      error: {
        code: 'API_UNAVAILABLE',
        message: t('apiUnavailable'),
      },
    },
    { status: 502, headers: NO_STORE },
  );
}

async function forward(request: NextRequest) {
  const { method, headers, cookies, nextUrl } = request;
  const path = nextUrl.pathname.slice('/api/'.length);
  if (!isAllowed(method, path)) {
    return new NextResponse(null, { status: 404 });
  }
  if (method !== 'GET' && !isSameOrigin(request)) {
    return new NextResponse(null, { status: 403 });
  }
  if (Number(headers.get('content-length')) > MAX_BODY_BYTES) {
    return new NextResponse(null, { status: 413 });
  }

  const access = cookies.get(ACCESS_COOKIE)?.value;
  const refresh = cookies.get(REFRESH_COOKIE)?.value;
  const isLogin = path === 'auth/login';
  const isRotate = path === 'auth/refresh';
  const isLogout = path === 'auth/logout';

  if (path === 'auth/me' && !access && !refresh) {
    return NextResponse.json(
      { success: true, data: null },
      { headers: NO_STORE },
    );
  }

  const locale = await getLocale();
  let session: Session | undefined;
  let result: NextResponse;
  try {
    const response = await upstreamRequest(request, path, locale, {
      access,
      refresh,
    });
    if ((isLogin || isRotate) && response.ok) {
      const next = await sessionResponse(response, isLogin);
      session = next.session;
      result = next.response;
    } else {
      result = new NextResponse(response.body, {
        status: response.status,
        headers: { ...NO_STORE, 'Content-Type': 'application/json' },
      });
    }
  } catch {
    result = await apiUnavailable(locale);
  }

  if (
    session ||
    isLogout ||
    (isRotate && [400, 401, 403].includes(result.status))
  ) {
    setSessionCookies(result, session ?? null, nextUrl.protocol === 'https:');
  }
  return result;
}

export { forward as GET, forward as POST, forward as PUT, forward as DELETE };
