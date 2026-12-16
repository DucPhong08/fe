export type NavIconName =
  | 'home'
  | 'users'
  | 'components'
  | 'settings'
  | 'database'
  | 'activity'
  | 'shield'
  | 'folder';

export interface NavItem {
  label: string;
  href: string;
  icon?: NavIconName;
  badge?: string | number;
  isActionable?: boolean;
}

export interface NavGroup {
  label?: string;
  items: readonly NavItem[];
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export const DEFAULT_NAV_GROUPS: readonly NavGroup[] = [
  {
    label: 'Quản lý',
    items: [
      { label: 'Tổng quan', href: '/', icon: 'home' },
      { label: 'Người dùng', href: '/users', icon: 'users' },
    ],
  },
  {
    label: 'Giao diện',
    items: [
      { label: 'Thư viện thành phần', href: '/components', icon: 'components' },
      { label: 'Cài đặt', href: '/settings', icon: 'settings' },
    ],
  },
];
