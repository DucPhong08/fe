import type { BadgeTone } from '@/components/ui/badge';
import type { PageResult, SortOrder } from '@/types/api';

export type AccountRole = 'admin' | 'user';
export type AccountStatus = 'active' | 'locked';

export interface AccountRow {
  id: string;
  email: string;
  fullName: string;
  department: string;
  role: AccountRole;
  status: AccountStatus;
  quota: number;
  lastLoginIp: string;
  createdAt: string;
}

export type AccountFormValues = Pick<
  AccountRow,
  'email' | 'fullName' | 'department' | 'role' | 'status'
> & {
  quota: string;
};

/** Dữ liệu mẫu trình diễn UI (tách biệt với UserRecord / CreateUserDto / UpdateUserDto của Backend). */
export const INITIAL_ACCOUNTS: readonly AccountRow[] = [
  {
    id: 'usr-01',
    email: 'thao.nguyen@qldt.edu.vn',
    fullName: 'Nguyễn Thị Phương Thảo',
    department: 'Phòng Đào tạo Đại học & Sau đại học — Cơ sở Trung tâm',
    role: 'admin',
    status: 'active',
    quota: 1284500,
    lastLoginIp: '10.14.2.18',
    createdAt: '2026-11-18T08:30:00.000Z',
  },
  {
    id: 'usr-02',
    email: 'minh.tran@qldt.edu.vn',
    fullName: 'Trần Quang Minh',
    department: 'Khoa Công nghệ Thông tin',
    role: 'user',
    status: 'active',
    quota: 250000,
    lastLoginIp: '10.14.8.44',
    createdAt: '2026-11-15T10:15:00.000Z',
  },
  {
    id: 'usr-03',
    email: 'linh.pham@qldt.edu.vn',
    fullName: 'Phạm Hoàng Khánh Linh',
    department: 'Bộ môn Hệ thống Thông tin & Cơ sở dữ liệu',
    role: 'user',
    status: 'locked',
    quota: 0,
    lastLoginIp: '172.16.4.91',
    createdAt: '2026-10-29T14:00:00.000Z',
  },
  {
    id: 'usr-04',
    email: 'hung.le@qldt.edu.vn',
    fullName: 'Lê Việt Hùng',
    department: 'Trung tâm Khảo thí & Đảm bảo Chất lượng',
    role: 'admin',
    status: 'active',
    quota: 540000,
    lastLoginIp: '10.14.1.5',
    createdAt: '2026-10-12T07:45:00.000Z',
  },
  {
    id: 'usr-05',
    email: 'anh.vu@qldt.edu.vn',
    fullName: 'Vũ Ngọc Diệp Anh',
    department: 'Văn phòng Quản trị Hạ tầng Số',
    role: 'user',
    status: 'active',
    quota: 95000,
    lastLoginIp: '10.14.9.102',
    createdAt: '2026-09-21T09:20:00.000Z',
  },
  {
    id: 'usr-06',
    email: 'khoa.dang@qldt.edu.vn',
    fullName: 'Đặng Đăng Khoa',
    department: 'Phòng Kế hoạch Tài chính',
    role: 'user',
    status: 'locked',
    quota: 0,
    lastLoginIp: '192.168.12.7',
    createdAt: '2026-09-05T16:10:00.000Z',
  },
  {
    id: 'usr-07',
    email: 'trang.hoang@qldt.edu.vn',
    fullName: 'Hoàng Minh Trang',
    department: 'Trung tâm Học liệu & Thư viện Số',
    role: 'user',
    status: 'active',
    quota: 320000,
    lastLoginIp: '10.14.6.23',
    createdAt: '2026-08-19T11:05:00.000Z',
  },
  {
    id: 'usr-08',
    email: 'nam.bui@qldt.edu.vn',
    fullName: 'Bùi Hải Nam',
    department: 'Phòng Công tác Sinh viên',
    role: 'user',
    status: 'active',
    quota: 180000,
    lastLoginIp: '10.14.3.76',
    createdAt: '2026-08-03T07:20:00.000Z',
  },
];

export const USER_FILTER_KEYS = ['role', 'status'] as const;
export const USER_DEFAULT_HIDDEN_COLUMNS = ['lastLoginIp', 'quota'] as const;

export const EMPTY_ACCOUNT_FORM: AccountFormValues = {
  email: '',
  fullName: '',
  department: '',
  role: 'user',
  status: 'active',
  quota: '100000',
};

export const ROLE_BADGE_META: Record<
  AccountRole,
  { label: string; tone: BadgeTone }
> = {
  admin: { label: 'Quản trị', tone: 'info' },
  user: { label: 'Người dùng', tone: 'neutral' },
};

export const STATUS_BADGE_META: Record<
  AccountStatus,
  { label: string; tone: BadgeTone }
> = {
  active: { label: 'Hoạt động', tone: 'success' },
  locked: { label: 'Tạm khóa', tone: 'error' },
};

export const ROLE_FORM_OPTIONS = Object.entries(ROLE_BADGE_META).map(
  ([value, { label }]) => ({ value, label }),
);
export const STATUS_FORM_OPTIONS = Object.entries(STATUS_BADGE_META).map(
  ([value, { label }]) => ({ value, label }),
);
export const ROLE_FILTER_OPTIONS = [
  { value: '', label: 'Vai trò' },
  ...ROLE_FORM_OPTIONS,
];
export const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'Trạng thái' },
  ...STATUS_FORM_OPTIONS,
];

const dateFormat = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
});
const numberFormat = new Intl.NumberFormat('vi-VN');

export function formatDateVi(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : dateFormat.format(date);
}

export function formatNumberVi(value: number): string {
  return numberFormat.format(value);
}

export interface FilterSortPaginateParams {
  page: number;
  limit: number;
  search: string;
  sortField: string;
  sortOrder: SortOrder;
  filters: Readonly<Record<string, string>>;
}

export function filterSortPaginateAccounts(
  accounts: readonly AccountRow[],
  params: FilterSortPaginateParams,
): { pageResult: PageResult<AccountRow>; filteredCount: number } {
  const keyword = params.search.trim().toLowerCase();
  const roleFilter = params.filters.role;
  const statusFilter = params.filters.status;

  const filtered = accounts.filter((item) => {
    if (roleFilter && item.role !== roleFilter) return false;
    if (statusFilter && item.status !== statusFilter) return false;
    if (!keyword) return true;
    return (
      item.email.toLowerCase().includes(keyword) ||
      item.fullName.toLowerCase().includes(keyword) ||
      item.department.toLowerCase().includes(keyword)
    );
  });

  const dir = params.sortOrder === 'asc' ? 1 : -1;
  const field = params.sortField;
  const sorted = filtered.sort((a, b) => {
    if (field === 'quota') return (a.quota - b.quota) * dir;
    if (field === 'email') return a.email.localeCompare(b.email) * dir;
    if (field === 'fullName') {
      return a.fullName.localeCompare(b.fullName, 'vi') * dir;
    }
    return a.createdAt.localeCompare(b.createdAt) * dir;
  });

  const safeLimit =
    Number.isFinite(params.limit) && params.limit >= 1
      ? Math.trunc(params.limit)
      : 10;
  const total = sorted.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / safeLimit);
  const requestedPage =
    Number.isFinite(params.page) && params.page >= 1
      ? Math.trunc(params.page)
      : 1;
  const safePage =
    totalPages === 0 ? 1 : Math.min(requestedPage, totalPages);
  const start = (safePage - 1) * safeLimit;
  const data = sorted.slice(start, start + safeLimit);

  return {
    filteredCount: total,
    pageResult: {
      data,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages,
    },
  };
}

export function clampAccountPage(
  accounts: readonly AccountRow[],
  params: FilterSortPaginateParams,
): number {
  return filterSortPaginateAccounts(accounts, params).pageResult.page;
}

export function deleteConfirmCopy(
  targets: readonly AccountRow[],
  fallbackCount = targets.length,
): { title: string; description: string; confirmLabel: string } {
  const count =
    targets.length > 0
      ? targets.length
      : Math.max(0, Math.trunc(fallbackCount));
  const single = targets.length === 1 ? targets[0] : null;
  return {
    title: `Xác nhận xóa ${count} tài khoản khỏi danh sách mẫu?`,
    description: single
      ? `Tài khoản ${single.fullName} (${single.email}) sẽ bị gỡ khỏi danh sách mẫu. Tải lại trang để khôi phục.`
      : `${count} tài khoản đã chọn sẽ bị gỡ khỏi danh sách mẫu. Tải lại trang để khôi phục.`,
    confirmLabel: `Xóa ${count} tài khoản`,
  };
}

export function deletedToastCopy(count: number): {
  title: string;
  description: string;
} {
  const safeCount = Math.max(1, Math.trunc(count));
  return {
    title: `Đã xóa ${safeCount} tài khoản khỏi danh sách mẫu`,
    description:
      'Tải lại trang để khôi phục danh sách ban đầu.',
  };
}
