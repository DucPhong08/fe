'use client';

import { Check, Moon, RotateCcw, Sparkles, Sun } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, StatCard } from '@/components/ui/card';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { Input } from '@/components/ui/input';
import { RadioGroup } from '@/components/ui/radio-group';
import { SwitchRow } from '@/components/ui/switch';
import { useToast } from '@/components/ui/toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import {
  useTheme,
  type AccentColor,
  type DensityMode,
  type RadiusMode,
  type ThemeMode,
} from '@/hooks/use-theme';
import { cn } from '@/lib/cn';

const THEME_OPTIONS = [
  {
    value: 'light',
    label: 'Sáng',
    description: 'Chữ đậm trên nền sáng.',
    icon: Sun,
  },
  {
    value: 'dark',
    label: 'Tối',
    description: 'Chữ sáng trên nền tối.',
    icon: Moon,
  },
] as const;

const ACCENT_OPTIONS: readonly {
  value: AccentColor;
  label: string;
  swatchLight: string;
  swatchDark: string;
}[] = [
  {
    value: 'neutral',
    label: 'Trung tính',
    swatchLight: '#181818',
    swatchDark: '#e9edf5',
  },
  {
    value: 'blue',
    label: 'Xanh dương',
    swatchLight: '#1d4ed8',
    swatchDark: '#60a5fa',
  },
  {
    value: 'teal',
    label: 'Xanh ngọc',
    swatchLight: '#0f766e',
    swatchDark: '#2dd4bf',
  },
  {
    value: 'violet',
    label: 'Tím chàm',
    swatchLight: '#6d28d9',
    swatchDark: '#a78bfa',
  },
  {
    value: 'amber',
    label: 'Hổ phách',
    swatchLight: '#b45309',
    swatchDark: '#fbbf24',
  },
];

const DENSITY_OPTIONS = [
  {
    value: 'compact',
    label: 'Thu gọn',
    description: 'Tăng số dòng hiển thị trên màn hình vận hành.',
  },
  {
    value: 'comfortable',
    label: 'Tiêu chuẩn',
    description: 'Khoảng cách vừa phải giữa các dòng.',
  },
  {
    value: 'spacious',
    label: 'Thoáng',
    description: 'Tối ưu đọc lướt cho màn hình tổng quan.',
  },
] as const;

const RADIUS_OPTIONS = [
  { value: 'sharp', label: 'Góc sắc (6px)' },
  { value: 'default', label: 'Mặc định (12px)' },
  { value: 'rounded', label: 'Bo mềm (16px)' },
] as const;

const PREVIEW_ROWS = [
  { id: '1', label: 'Tài khoản', active: true },
  { id: '2', label: 'Thông báo', active: false },
  { id: '3', label: 'Lịch học', active: true },
];

export function SettingsWorkspace() {
  const { notify } = useToast();
  const {
    theme,
    isDark,
    mounted,
    accent,
    density,
    radius,
    setTheme,
    setAccent,
    setDensity,
    setRadius,
    savePreferences,
    resetPreferences,
  } = useTheme();

  const [syncUrlPref, setSyncUrlPref] = useLocalStorage(
    'base-fe-pref-sync-url',
    true,
  );
  const [keepPrevPref, setKeepPrevPref] = useLocalStorage(
    'base-fe-pref-keep-prev',
    true,
  );
  const [autoSavePref, setAutoSavePref] = useLocalStorage(
    'base-fe-pref-autosave',
    true,
  );

  const previewColumns: DataTableColumn<(typeof PREVIEW_ROWS)[number]>[] = [
    { id: 'label', header: 'Nội dung', accessorKey: 'label' },
    {
      id: 'active',
      header: 'Trạng thái',
      align: 'right',
      cell: (row) => (
        <Badge tone={row.active ? 'success' : 'neutral'} dot>
          {row.active ? 'Đang bật' : 'Đã tắt'}
        </Badge>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <div className="min-w-0 space-y-6 lg:col-span-3">
        <Card
          title="Màu sắc"
          description="Chọn nền và màu cho nút bấm, đường dẫn và mục đang chọn."
          action={
            <Button
              variant="outline"
              size="sm"
              icon={RotateCcw}
              onClick={() => {
                resetPreferences();
                notify({
                  tone: 'info',
                  title: 'Đã khôi phục mặc định',
                  description: 'Nền sáng, màu xanh dương, mật độ tiêu chuẩn.',
                });
              }}
            >
              Mặc định
            </Button>
          }
        >
          <div className="space-y-6">
            <RadioGroup
              label="Chế độ hiển thị"
              layout="card"
              options={THEME_OPTIONS}
              value={mounted ? theme : 'light'}
              onValueChange={(val) => setTheme(val as ThemeMode)}
            />

            <div className="space-y-2.5">
              <p className="text-sm font-medium text-foreground">
                Màu nhấn
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {ACCENT_OPTIONS.map((item) => {
                  const active = (mounted ? accent : 'blue') === item.value;
                  const swatchColor =
                    mounted && isDark ? item.swatchDark : item.swatchLight;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setAccent(item.value)}
                      className={cn(
                        'flex cursor-pointer flex-col items-start gap-2 rounded-control border p-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-focus',
                        active
                          ? 'border-focus bg-surface ring-2 ring-focus'
                          : 'border-border-strong bg-surface hover:bg-surface-hover',
                      )}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span
                          className="h-5 w-5 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                          style={{ backgroundColor: swatchColor }}
                          aria-hidden="true"
                        />
                        {active ? (
                          <Check
                            className="h-4 w-4 text-foreground"
                            aria-hidden="true"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-foreground">
                          {item.label}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>

        <Card
          title="Khoảng cách và bo góc"
          description="Điều chỉnh kích thước các hàng và hình dáng nút bấm."
        >
          <div className="space-y-6">
            <RadioGroup
              label="Mật độ hiển thị"
              layout="column"
              options={DENSITY_OPTIONS}
              value={mounted ? density : 'comfortable'}
              onValueChange={(val) => setDensity(val as DensityMode)}
            />

            <div className="border-t border-border pt-5">
              <RadioGroup
                label="Độ bo góc"
                layout="row"
                options={RADIUS_OPTIONS}
                value={mounted ? radius : 'default'}
                onValueChange={(val) => setRadius(val as RadiusMode)}
              />
            </div>
          </div>
        </Card>

        <Card
          title={
            autoSavePref
              ? 'Tự động lưu'
              : 'Lưu thủ công'
          }
          description={
            autoSavePref
              ? 'Tùy chọn giao diện được lưu trên trình duyệt này.'
              : 'Nhấn “Lưu cấu hình” để giữ các thay đổi sau khi tải lại trang.'
          }
          action={
            !autoSavePref ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  savePreferences();
                  notify({
                    tone: 'success',
                    title: 'Đã lưu cấu hình giao diện',
                    description:
                      'Các lựa chọn đã được lưu trên trình duyệt này.',
                  });
                }}
              >
                Lưu cấu hình
              </Button>
            ) : undefined
          }
        >
          <div className="divide-y divide-border">
            <SwitchRow
              label="Lưu bộ lọc trong đường dẫn"
              description="Giữ nguyên trang, sắp xếp và từ khóa khi tải lại trình duyệt."
              checked={syncUrlPref}
              onCheckedChange={setSyncUrlPref}
            />
            <SwitchRow
              label="Giữ danh sách trong khi tải lại"
              description="Theo dõi tiến độ phía trên bảng."
              checked={keepPrevPref}
              onCheckedChange={setKeepPrevPref}
            />
            <SwitchRow
              label="Tự động lưu tùy chỉnh giao diện"
              description="Giữ màu sắc, mật độ và bo góc khi mở lại trang."
              checked={autoSavePref}
              onCheckedChange={setAutoSavePref}
            />
          </div>
        </Card>
      </div>

      <div className="min-w-0 space-y-6 lg:col-span-2">
        <Card
          variant="elevated"
          title="Xem trước"
          badge={<Badge tone="info">Trực tiếp</Badge>}
          description="Các thành phần bên dưới thay đổi theo lựa chọn của bạn."
        >
          <div className="space-y-4">
            <StatCard
              label="Tỉ lệ hoàn thành"
              value="98,6%"
              delta="+2,4%"
              trend="up"
              icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
            />

            <div className="space-y-2.5 rounded-card border border-border bg-background p-3">
              <Input
                aria-label="Ô nhập xem trước bo góc"
                defaultValue="Nội dung mẫu"
              />
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="primary" size="sm">
                  Nút chính
                </Button>
                <Button variant="outline" size="sm">
                  Nút phụ
                </Button>
                <Badge tone="success" dot>
                  Đã lưu
                </Badge>
              </div>
            </div>

            <DataTable
              caption="Bảng xem trước"
              columns={previewColumns}
              rows={PREVIEW_ROWS}
              getRowKey={(row) => row.id}
              tableClassName="min-w-0"
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
