import { getLocale, getTranslations } from 'next-intl/server';
import { NextRequest, NextResponse } from 'next/server';
import { frontendEnv } from '@/config/env';
import type { ApiSuccessEnvelope } from '@/types/api';

const routes = new Set([
  'POST auth/login',
  'POST auth/refresh',
  'POST auth/logout',
  'GET auth/me',
  'GET users',
  'GET users/many',
  'GET users/summary',
  'POST users',
  'PUT users/bulk',
  'DELETE users/bulk',
]);
const userById = /^(GET|PUT|DELETE) users\/[a-zA-Z0-9_-]{16,128}$/;
const noStore = { 'Cache-Control': 'private, no-store' };

type Session = { accessToken: string; refreshToken: string; user?: unknown };

async function forward(request: NextRequest) {
  const { method, headers, cookies, nextUrl } = request;
  const path = nextUrl.pathname.slice('/api/'.length);
  const route = `${method} ${path}`;
  if (!routes.has(route) && !userById.test(route))
    return new NextResponse(null, { status: 404 });
  const origin = headers.get('origin');
  if (
    method !== 'GET' &&
    (!origin || origin !== `${nextUrl.protocol}//${headers.get('host')}`)
  ) {
    return new NextResponse(null, { status: 403 });
  }
  if (Number(headers.get('content-length')) > 5_000_000)
    return new NextResponse(null, { status: 413 });

  const access = cookies.get('ht_access')?.value;
  const refresh = cookies.get('ht_refresh')?.value;
  const login = path === 'auth/login';
  const rotate = path === 'auth/refresh';
  const logout = path === 'auth/logout';
  if (path === 'auth/me' && !access && !refresh) {
    return NextResponse.json(
      { success: true, data: null },
      { headers: noStore },
    );
  }
  const base =
    process.env.API_BASE_URL?.replace(/\/+$/, '') || frontendEnv.apiBaseUrl;
  let session: Session | undefined;
  let result: NextResponse;
  try {
    let body: string | undefined;
    if (rotate) body = JSON.stringify({ refreshToken: refresh });
    else if (method !== 'GET') body = (await request.text()) || undefined;

    const response = await fetch(`${base}/${path}${nextUrl.search}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'x-custom-lang': await getLocale(),
        ...(access &&
          !login &&
          !rotate && { Authorization: `Bearer ${access}` }),
      },
      body,
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.any([
        request.signal,
        AbortSignal.timeout(frontendEnv.apiTimeoutMs),
      ]),
    });
    const status = response.status;
    if ((login || rotate) && response.ok) {
      const { data } = (await response.json()) as ApiSuccessEnvelope<Session>;
      if (!data?.accessToken || !data.refreshToken)
        throw new Error('INVALID_SESSION');
      session = data;
      result = NextResponse.json(
        { success: true, data: login ? data.user : true },
        { headers: noStore },
      );
    } else {
      result = new NextResponse(response.body, {
        status,
        headers: { ...noStore, 'Content-Type': 'application/json' },
      });
    }
  } catch {
    const t = await getTranslations('common');
    result = NextResponse.json(
      {
        success: false,
        error: {
          code: 'API_UNAVAILABLE',
          message: t('apiUnavailable'),
        },
      },
      { status: 502, headers: noStore },
    );
  }
  if (
    session ||
    logout ||
    (rotate && [400, 401, 403].includes(result.status))
  ) {
    const options = {
      httpOnly: true,
      sameSite: 'strict' as const,
      secure: nextUrl.protocol === 'https:',
      ...(session ? {} : { maxAge: 0 }),
    };
    result.cookies.set('ht_access', session?.accessToken ?? '', {
      ...options,
      path: '/api',
    });
    result.cookies.set('ht_refresh', session?.refreshToken ?? '', {
      ...options,
      path: '/api/auth',
    });
  }
  return result;
}

export { forward as GET, forward as POST, forward as PUT, forward as DELETE };
