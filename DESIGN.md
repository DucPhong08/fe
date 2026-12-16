# Base FE — Design System & Architecture Guide

Nền tảng frontend (`base-fe`) chạy trên **Next.js 15 (App Router)**, **React 19**, **TypeScript strict**, **Tailwind CSS v3 (`^3.4.17`)**, **`lucide-react`**, tích hợp đồng bộ hai bộ skill thiết kế trong `.agents/skills/`:

1. **`evondevKit` (`ui-ux`)** — hệ thống token phẳng đường tóc (Flat Hairline), kiểm soát tương phản WCAG AA (`>= 4.5:1`), nhịp chiều cao 40px (`min-h-10` / `h-11 md:h-10`), phân tầng bề mặt `--background` < `--surface` < `--surface-overlay`, và thanh cuộn tự ẩn 4px (`ScrollbarAutohide`).
2. **`lucian-uxui` (`Seokwoooo/lucian-uxui`)** — thư viện thành phần tương tác tự chứa (`.ux`), chuyển động spring/jelly có hỗ trợ bàn phím WAI-ARIA và `prefers-reduced-motion: reduce`.

## 1. Hệ thống Token & Tùy biến Runtime trên Tailwind CSS v3

- **Không nâng cấp lên Tailwind v4**: giữ nguyên `@tailwind base; @tailwind components; @tailwind utilities;` trong `src/app/globals.css` (tuyệt đối không dùng `@theme inline`, `@custom-variant`, `outline-hidden`, `bg-linear-to-r`).
- **Hỗ trợ modifier độ mờ (`/5`, `/8`, `/70`, `/3`, `/4`, `/45`)**: trong `tailwind.config.ts`, mọi màu ngữ nghĩa ánh xạ bằng `color-mix(in srgb, var(--token) calc(<alpha-value> * 100%), transparent)` cùng `borderRadius.card` (`--radius`) và `borderRadius.control` (`--radius-control`).
- **Tùy biến trực tiếp qua thuộc tính trên `<html>` (Zero FOUC)**: script đồng bộ trong `src/app/layout.tsx` và hook `useTheme` (`src/hooks/use-theme.ts`) đọc `localStorage` (`base-fe-prefs`, tương thích ngược `base-fe-theme`):
  - `data-theme` + `.dark`: `'light' | 'dark'`
  - `data-accent`: `'neutral' | 'blue' | 'teal' | 'violet' | 'amber'` (đạt WCAG AA `>= 4.5:1` cả hai nền sáng/tối)
  - `data-density`: `'compact' | 'comfortable' | 'spacious'` (`--density-cell-y`, `--density-cell-x`, `--density-card-p`, `--density-control-h`)
  - `data-radius`: `'sharp' | 'default' | 'rounded'` (`--radius`, `--radius-control`)

## 2. Kiến trúc Render & Phân tầng Component (R2 & R3)

- **Server Components mặc định**: `layout.tsx`, `AppShell`, `Breadcrumbs`, `PageHeader`, `Card`, `StatCard`, `Alert`, `Badge`, `Skeleton` và các file `src/app/**/page.tsx` đều không gắn `'use client'`.
- **`'use client'` chỉ nằm ở lá tương tác**: `Sidebar`, `Topbar`, `ThemeControls`, `DataTable`, các form controls (`Input`, `Select`, `Combobox`, `DatePicker`, `Checkbox`, `Switch`, `RadioGroup`), overlays (`BaseModal`, `ConfirmDialog`, `Drawer`, `DropdownMenu`, `Tooltip`), và workspace islands (`OverviewTable`, `UsersWorkspace`, `ComponentsShowcase`, `SettingsWorkspace`). Các client component dùng `useSearchParams()` đều được bọc `<Suspense>` tại route Server Component.
- **Flagship `Card` (`src/components/ui/card.tsx`)**: thuần Server Component; giữ nguyên props tương thích ngược (`title`, `description`, `icon`, `action`, `isFlushList`), bổ sung `variant` (`default`, `outlined`, `elevated`, `muted`, `interactive`), `density`, `isLoading` (`CardSkeleton`), `badge`, `footer`, composable sub-components (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`) và `StatCard`.
- **Flagship `DataTable` (`src/components/ui/data-table.tsx` + `src/components/ui/table.tsx`)**: giữ tương thích `BaseTable`; hỗ trợ cột định kiểu, sắp xếp (`aria-sort`, icon căn phải `flex-row-reverse`), tìm kiếm + filter chips + bulk selection bar, chọn dòng tri-state, ẩn/hiện cột, đổi mật độ, mở rộng dòng, row actions, sticky header/cột đầu, mobile row fallback (`renderMobileRow`), `TableSkeleton` + thanh `isFetching` giữ dữ liệu cũ, và `Pagination`.

## 3. Cấu trúc Route & Hợp đồng API Backend (`hoc-tap`)

- **`/`**: Tổng quan (Server Component KPI `StatCard` + `OverviewTable` client island gọn nhẹ + tóm tắt hợp đồng Backend R1).
- **`/users`**: Không gian quản lý người dùng đầy đủ (`DataTable` + `useTableState` + `BaseModal` + `ConfirmDialog` + `Drawer` + live `QueryParser` / Raw SQL inspector + probe `/monitoring/health`).
- **`/components`**: Trình diễn đầy đủ 22 UI primitives, `Card` variants, `DataTable` preview và Form Controls kèm kiểm thử validation.
- **`/settings`**: Trình tùy biến Theme/Accent/Density/Radius với tự lưu `SwitchRow` và xem trước trực tiếp.
- **Hợp đồng Backend (`src/lib/api-client.ts`)**: `base-fe` chạy cổng `3001`, kết nối BE cổng `3000` (`NEXT_PUBLIC_API_BASE_URL`), bóc envelope `TransformInterceptor` / `AppExceptionFilter`, và biên dịch truy vấn `QueryParser` (`page`, `limit`, `sort`, `q`, `filter[field][op]`).
