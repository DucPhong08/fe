'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Moon, RotateCcw, Sparkles, Sun } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, StatCard } from '@/components/ui/card';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { Input } from '@/components/ui/input';
import { RadioGroup } from '@/components/ui/radio-group';
import { SwitchRow, type SwitchSaveStatus } from '@/components/ui/switch';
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
    label: 'Giao diện sáng (Light)',
    description: 'Nền #f4f4f6, card trắng #ffffff, tương phản WCAG AA.',
    icon: Sun,
  },
  {
    value: 'dark',
    label: 'Giao diện tối (Dark)',
    description: 'Nền #05060f, bề mặt #0f111a, dịu mắt ban đêm.',
    icon: Moon,
  },
] as const;

const ACCENT_OPTIONS: readonly {
  value: AccentColor;
  label: string;
  swatchLight: string;
  swatchDark: string;
  contrastNote: string;
}[] = [
  {
    value: 'neutral',
    label: 'Trung tính',
    swatchLight: '#181818',
    swatchDark: '#e9edf5',
    contrastNote: '17.7:1',
  },
  {
    value: 'blue',
    label: 'Xanh dương',
    swatchLight: '#1d4ed8',
    swatchDark: '#60a5fa',
    contrastNote: '6.7:1',
  },
  {
    value: 'teal',
    label: 'Xanh ngọc',
    swatchLight: '#0f766e',
    swatchDark: '#2dd4bf',
    contrastNote: '5.4:1',
  },
  {
    value: 'violet',
    label: 'Tím chàm',
    swatchLight: '#6d28d9',
    swatchDark: '#a78bfa',
    contrastNote: '7.1:1',
  },
  {
    value: 'amber',
    label: 'Hổ phách',
    swatchLight: '#b45309',
    swatchDark: '#fbbf24',
    contrastNote: '5.0:1',
  },
];

const DENSITY_OPTIONS = [
  {
    value: 'compact',
    label: 'Thu gọn (Compact)',
    description: 'Tăng số dòng hiển thị trên màn hình vận hành.',
  },
  {
    value: 'comfortable',
    label: 'Tiêu chuẩn (Comfortable)',
    description: 'Cân bằng khoảng thở và mật độ thông tin.',
  },
  {
    value: 'spacious',
    label: 'Thoáng (Spacious)',
    description: 'Tối ưu đọc lướt cho màn hình tổng quan.',
  },
] as const;

const RADIUS_OPTIONS = [
  { value: 'sharp', label: 'Góc sắc (6px)' },
  { value: 'default', label: 'Mặc định (12px)' },
  { value: 'rounded', label: 'Bo mềm (16px)' },
] as const;

interface PreviewTokenRow {
  id: string;
  token: string;
  usage: string;
  status: string;
}

const PREVIEW_ROWS: readonly PreviewTokenRow[] = [
  { id: 't1', token: '--primary', usage: 'Nút chính & chỉ báo đang chọn', status: 'WCAG AA' },
  { id: 't2', token: '--density-cell-y', usage: 'Đệm dọc ô DataTable', status: 'Runtime' },
  { id: 't3', token: '--radius', usage: 'Bo góc Card & Control', status: 'Runtime' },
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
  const [saveStates, setSaveStates] = useState<Record<string, SwitchSaveStatus>>(
    {},
  );
  const saveTimersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = saveTimersRef.current;
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, []);

  const simulateAutoSave = (key: string, nextValue: boolean, setter: (v: boolean) => void) => {
    setter(nextValue);
    setSaveStates((prev) => ({ ...prev, [key]: 'saving' }));
    const t1 = window.setTimeout(() => {
      setSaveStates((prev) => ({ ...prev, [key]: 'saved' }));
      const t2 = window.setTimeout(() => {
        setSaveStates((prev) => ({ ...prev, [key]: 'idle' }));
      }, 1800);
      saveTimersRef.current.push(t2);
    }, 300);
    saveTimersRef.current.push(t1);
  };

  const previewColumns: DataTableColumn<PreviewTokenRow>[] = [
    {
      id: 'token',
      header: 'CSS Token',
      cell: (row) => (
        <code className="font-mono text-xs font-medium text-foreground">
          {row.token}
        </code>
      ),
    },
    {
      id: 'usage',
      header: 'Vai trò',
      cell: (row) => <span className="text-xs text-muted">{row.usage}</span>,
    },
    {
      id: 'status',
      header: 'Chuẩn',
      align: 'right',
      cell: (row) => <Badge tone="success">{row.status}</Badge>,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <div className="min-w-0 space-y-6 lg:col-span-3">
        <Card
          title="Giao diện & Màu nhấn"
          description="Lưu đồng bộ vào localStorage ('base-fe-prefs') và áp trước khi paint để tránh FOUC."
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
                  description: 'Theme sáng, màu nhấn trung tính, mật độ chuẩn.',
                });
              }}
            >
              Mặc định
            </Button>
          }
        >
          <div className="space-y-6">
            <RadioGroup
              label="Chế độ màu (data-theme)"
              layout="card"
              options={THEME_OPTIONS}
              value={mounted ? theme : 'light'}
              onValueChange={(val) => setTheme(val as ThemeMode)}
            />

            <div className="space-y-2.5">
              <p className="text-sm font-medium text-foreground">
                Màu nhấn thương hiệu (data-accent · WCAG AA &ge; 4.5:1)
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {ACCENT_OPTIONS.map((item) => {
                  const active = (mounted ? accent : 'neutral') === item.value;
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
                        <p className="font-mono text-[11px] text-muted">
                          {item.contrastNote}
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
          title="Mật độ & Bo góc"
          description="Điều chỉnh trực tiếp biến CSS --density-* và --radius trên thẻ <html>."
        >
          <div className="space-y-6">
            <RadioGroup
              label="Mật độ hiển thị (data-density)"
              layout="column"
              options={DENSITY_OPTIONS}
              value={mounted ? density : 'comfortable'}
              onValueChange={(val) => setDensity(val as DensityMode)}
            />

            <div className="border-t border-border pt-5">
              <RadioGroup
                label="Độ bo góc thành phần (data-radius)"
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
              ? 'Tùy chọn vận hành (Tự lưu)'
              : 'Tùy chọn vận hành (Lưu thủ công)'
          }
          description={
            autoSavePref
              ? 'Mọi thay đổi được lưu ngay kèm chỉ báo trạng thái tại chỗ.'
              : 'Tự động lưu giao diện đang tắt — bấm "Lưu cấu hình ngay" để ghi vào localStorage.'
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
                      'Đã ghi theme, màu nhấn, mật độ và bo góc vào localStorage.',
                  });
                }}
              >
                Lưu cấu hình ngay
              </Button>
            ) : undefined
          }
        >
          <div className="divide-y divide-border">
            <SwitchRow
              label="Đồng bộ bộ lọc bảng vào URL SearchParams"
              description="Giữ nguyên trang, sắp xếp và từ khóa khi tải lại trình duyệt."
              checked={syncUrlPref}
              saveStatus={saveStates.syncUrl ?? 'idle'}
              onCheckedChange={(v) =>
                simulateAutoSave('syncUrl', v, setSyncUrlPref)
              }
            />
            <SwitchRow
              label="Giữ dữ liệu cũ khi đang tải lại (isFetching)"
              description="Hiển thị thanh tiến độ mảnh thay vì xóa bảng bằng skeleton."
              checked={keepPrevPref}
              saveStatus={saveStates.keepPrev ?? 'idle'}
              onCheckedChange={(v) =>
                simulateAutoSave('keepPrev', v, setKeepPrevPref)
              }
            />
            <SwitchRow
              label="Tự động lưu tùy chỉnh giao diện"
              description="Ghi trực tiếp cấu hình màu nhấn và mật độ vào trình duyệt."
              checked={autoSavePref}
              saveStatus={saveStates.autoSave ?? 'idle'}
              onCheckedChange={(v) =>
                simulateAutoSave('autoSave', v, setAutoSavePref)
              }
            />
          </div>
        </Card>
      </div>

      <div className="min-w-0 space-y-6 lg:col-span-2">
        <Card
          variant="elevated"
          title="Xem trước trực tiếp"
          badge={<Badge tone="info">Trực tiếp</Badge>}
          description="Card, StatCard, Input, Button và DataTable tự động cập nhật theo token."
        >
          <div className="space-y-4">
            <StatCard
              label="Chỉ số mẫu theo token hiện tại"
              value="98,6%"
              delta="+2,4%"
              trend="up"
              icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
              hint={`Theme: ${mounted ? theme : 'light'} · Accent: ${mounted ? accent : 'neutral'}`}
            />

            <div className="space-y-2.5 rounded-card border border-border bg-background p-3">
              <Input
                aria-label="Ô nhập xem trước bo góc"
                defaultValue="Token CSS cập nhật tức thì"
              />
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="primary" size="sm">
                  Nút chính
                </Button>
                <Button variant="outline" size="sm">
                  Nút phụ
                </Button>
                <Badge tone="success" dot>
                  WCAG AA
                </Badge>
              </div>
            </div>

            <DataTable
              caption="Bảng xem trước token"
              columns={previewColumns}
              rows={PREVIEW_ROWS}
              getRowKey={(row) => row.id}
              tableClassName="min-w-[360px]"
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
