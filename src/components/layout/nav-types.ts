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
