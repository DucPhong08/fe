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
    items: [
      { label: 'Tổng quan', href: '/', icon: 'home' },
      { label: 'Quản lý người dùng', href: '/users', icon: 'users' },
    ],
  },
  {
    label: 'Hệ thống giao diện',
    items: [
      { label: 'Thư viện thành phần', href: '/components', icon: 'components' },
      { label: 'Tùy biến & Cài đặt', href: '/settings', icon: 'settings' },
    ],
  },
];
