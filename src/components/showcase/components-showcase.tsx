'use client';

import { useState } from 'react';
import {
  Activity,
  Bell,
  Check,
  Database,
  Info,
  Layers,
  MoreHorizontal,
  Plus,
  Send,
  Shield,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  StatCard,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Combobox, type ComboboxOption } from '@/components/ui/combobox';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { DatePicker } from '@/components/ui/date-picker';
import { Drawer } from '@/components/ui/drawer';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FormField, Input, SearchInput } from '@/components/ui/input';
import { LucianTabs } from '@/components/ui/lucian-tabs';
import { BaseModal, ConfirmDialog } from '@/components/ui/modal';
import { Pagination } from '@/components/ui/pagination';
import { RadioGroup } from '@/components/ui/radio-group';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch, SwitchRow, type SwitchSaveStatus } from '@/components/ui/switch';
import { Tabs, type TabsVariant } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import { Tooltip } from '@/components/ui/tooltip';
import { useDisclosure } from '@/hooks/use-disclosure';

interface PreviewRow {
  id: string;
  module: string;
  endpoint: string;
  latency: number;
  healthy: boolean;
}

const PREVIEW_ROWS: readonly PreviewRow[] = [
  { id: 'r1', module: 'Auth & Session', endpoint: 'POST /auth/login', latency: 22, healthy: true },
  { id: 'r2', module: 'Users CRUD', endpoint: 'GET /users', latency: 18, healthy: true },
  { id: 'r3', module: 'Audit Logs', endpoint: 'GET /audit-logs', latency: 34, healthy: true },
  { id: 'r4', module: 'Redis Cache', endpoint: 'GET /monitoring/ready', latency: 9, healthy: false },
];

const DEPARTMENT_OPTIONS: readonly ComboboxOption[] = [
  {
    value: 'daotao',
    label: 'Phòng Đào tạo Đại học',
    description: 'Quản lý học phần, tín chỉ và kế hoạch học tập',
  },
  {
    value: 'cntt',
    label: 'Khoa Công nghệ Thông tin',
    description: 'Bộ môn Kỹ thuật Phần mềm & Hệ thống Thông tin',
  },
  {
    value: 'khaothi',
    label: 'Trung tâm Khảo thí',
    description: 'Tổ chức thi, chấm bài và chốt điểm',
  },
  {
    value: 'taichinh',
    label: 'Phòng Kế hoạch Tài chính',
    description: 'Học phí, miễn giảm và thanh toán điện tử',
  },
];

const ROLE_SELECT_OPTIONS = [
  { value: '', label: 'Chọn vai trò…' },
  { value: 'admin', label: 'Quản trị viên' },
  { value: 'editor', label: 'Biên tập viên' },
  { value: 'viewer', label: 'Người xem' },
] as const;

const DEPLOY_STRATEGY_OPTIONS = [
  {
    value: 'rolling',
    label: 'Triển khai cuốn chiếu',
    description: 'Không gián đoạn kết nối hiện hành',
    icon: Layers,
  },
  {
    value: 'canary',
    label: 'Thử nghiệm từng phần (Canary)',
    description: 'Đưa 10% lưu lượng sang cụm mới',
    icon: Shield,
  },
] as const;

const TAB_DEMO_ITEMS = [
  {
    value: 'overview',
    label: 'Tổng quan',
    count: 4,
    content: (
      <p className="text-sm text-muted">
        Nội dung tab được gắn liên kết WAI-ARIA chuẩn <code className="font-mono text-foreground">aria-controls</code> và điều hướng phím mũi tên.
      </p>
    ),
  },
  {
    value: 'tokens',
    label: 'Tokens',
    count: 12,
    content: (
      <p className="text-sm text-muted">
        Mọi màu sắc đọc từ CSS variables nên tự động đổi giữa Light/Dark và 5 Accent.
      </p>
    ),
  },
  {
    value: 'a11y',
    label: 'Accessibility',
    content: (
      <p className="text-sm text-muted">
        Hỗ trợ phím <code className="font-mono text-foreground">ArrowLeft</code>, <code className="font-mono text-foreground">ArrowRight</code>, <code className="font-mono text-foreground">Home</code>, <code className="font-mono text-foreground">End</code>.
      </p>
    ),
  },
] as const;

export function ComponentsShowcase() {
  const { notify } = useToast();

  // Trạng thái Card & DataTable preview
  const [cardLoadingDemo, setCardLoadingDemo] = useState(false);
  const [previewSelected, setPreviewSelected] = useState<string[]>([]);
  const [previewPage, setPreviewPage] = useState(1);

  // Trạng thái Primitives
  const [alertVisible, setAlertVisible] = useState(true);
  const [tabsVariant, setTabsVariant] = useState<TabsVariant>('boxed');
  const [btnLoading, setBtnLoading] = useState(false);
  const modalDemo = useDisclosure(false);
  const confirmDemo = useDisclosure(false);
  const drawerDemo = useDisclosure(false);

  // Trạng thái Form Controls + Validation
  const [searchVal, setSearchVal] = useState('');
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [roleVal, setRoleVal] = useState('');
  const [deptVal, setDeptVal] = useState('cntt');
  const [dateVal, setDateVal] = useState<string | null>('2026-12-16');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [indeterminateCheck, setIndeterminateCheck] = useState(true);
  const [autoAudit, setAutoAudit] = useState(true);
  const [saveStatus, setSaveStatus] = useState<SwitchSaveStatus>('idle');
  const [strategy, setStrategy] = useState('rolling');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const previewColumns: DataTableColumn<PreviewRow>[] = [
    {
      id: 'module',
      header: 'Phân hệ',
      cell: (row) => (
        <span className="font-medium text-foreground">{row.module}</span>
      ),
    },
    {
      id: 'endpoint',
      header: 'Endpoint',
      cell: (row) => (
        <code className="font-mono text-xs text-muted">{row.endpoint}</code>
      ),
    },
    {
      id: 'latency',
      header: 'Độ trễ',
      align: 'right',
      cell: (row) => (
        <span className="font-mono text-xs tabular-nums">{row.latency} ms</span>
      ),
    },
    {
      id: 'healthy',
      header: 'Trạng thái',
      cell: (row) => (
        <Badge tone={row.healthy ? 'success' : 'warning'} dot>
          {row.healthy ? 'Sẵn sàng' : 'Đang thử lại'}
        </Badge>
      ),
    },
  ];

  const toggleAutoAudit = (next: boolean) => {
    setAutoAudit(next);
    setSaveStatus('saving');
    window.setTimeout(() => {
      setSaveStatus('saved');
      window.setTimeout(() => setSaveStatus('idle'), 1800);
    }, 350);
  };

  const handleValidateForm = () => {
    const nextErrors: Record<string, string> = {};
    if (!fullName.trim()) {
      nextErrors.fullName = 'Vui lòng nhập họ và tên';
    }
    if (!roleVal) {
      nextErrors.role = 'Vui lòng chọn vai trò phân quyền';
    }
    if (!deptVal) {
      nextErrors.dept = 'Vui lòng chọn đơn vị công tác';
    }
    if (!dateVal) {
      nextErrors.date = 'Vui lòng chọn ngày hiệu lực';
    }
    if (!agreeTerms) {
      nextErrors.terms = 'Cần xác nhận đồng ý quy chuẩn kiểm thử';
    }
    setFormErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      notify({
        tone: 'success',
        title: 'Biểu mẫu hợp lệ',
        description: `Đã xác thực ${fullName.trim()} (${deptVal}) hiệu lực ${dateVal}.`,
      });
    } else {
      notify({
        tone: 'error',
        title: 'Thiếu thông tin bắt buộc',
        description: 'Vui lòng kiểm tra các trường được đánh dấu đỏ bên dưới.',
      });
    }
  };

  return (
    <div className="space-y-8">
      <nav aria-label="Nhóm thành phần" className="flex flex-wrap gap-2">
        {[
          ['sec-cards', 'Thẻ thông tin'],
          ['sec-table', 'Bảng dữ liệu'],
          ['sec-primitives', 'Nút và thông báo'],
          ['sec-forms', 'Biểu mẫu'],
        ].map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            className="inline-flex min-h-11 items-center rounded-control border border-border bg-surface px-4 text-sm font-medium text-primary hover:border-primary"
          >
            {label}
          </a>
        ))}
      </nav>
      <section aria-labelledby="sec-cards" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="sec-cards" className="scroll-mt-5 text-lg font-semibold text-foreground">
              Thẻ thông tin
            </h2>
            <p className="text-sm text-muted">
              So sánh các kiểu thẻ ở trạng thái đang tải và khi có dữ liệu.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCardLoadingDemo((v) => !v)}
          >
            {cardLoadingDemo ? 'Hiện dữ liệu' : 'Thử trạng thái tải'}
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <StatCard
            label="Tỷ lệ thành công API"
            value="99,94%"
            delta="+0,12%"
            trend="up"
            icon={<Activity className="h-4 w-4" aria-hidden="true" />}
            hint="Trong 24 giờ gần nhất"
            isLoading={cardLoadingDemo}
          />
          <StatCard
            label="Yêu cầu quá hạn"
            value="3"
            delta="-40%"
            trend="down"
            icon={<Bell className="h-4 w-4" aria-hidden="true" />}
            hint="Quá thời gian chờ 3,5 giây"
            isLoading={cardLoadingDemo}
          />
          <StatCard
            label="Phiên hoạt động"
            value="184"
            delta="Ổn định"
            trend="neutral"
            icon={<Database className="h-4 w-4" aria-hidden="true" />}
            hint="Tổng số phiên đang sử dụng"
            isLoading={cardLoadingDemo}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card
            variant="default"
            title="Thẻ cơ bản"
            badge={<Badge tone="neutral">Mặc định</Badge>}
            description="Chia nội dung thành từng nhóm nhỏ."
            isLoading={cardLoadingDemo}
            footer={<span>Ghi chú cuối thẻ</span>}
          >
            <p className="text-sm text-foreground">
              Phù hợp cho thông tin hồ sơ, địa chỉ và liên hệ.
            </p>
          </Card>

          <Card
            variant="elevated"
            title="Thẻ nổi"
            badge={<Badge tone="info">Nổi nhẹ</Badge>}
            description="Dùng bóng nhẹ để làm nổi bật một nhóm dữ liệu."
            isLoading={cardLoadingDemo}
          >
            <p className="text-sm text-foreground">
              Phù hợp cho bản tóm tắt hoặc thông tin cần chú ý.
            </p>
          </Card>

          <Card variant="interactive" isLoading={cardLoadingDemo}>
            <CardHeader>
              <div className="space-y-1">
                <CardTitle>Thẻ tương tác</CardTitle>
                <CardDescription>
                  Phản hồi khi di chuyển con trỏ trên thẻ.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-foreground">
                Dùng cho lối tắt đến trang quản lý hoặc một nhóm cài đặt.
              </p>
            </CardContent>
            <CardFooter>
              <span className="text-xs">Trạng thái tương tác</span>
              <Sparkles className="h-4 w-4 text-muted" aria-hidden="true" />
            </CardFooter>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card
            variant="outlined"
            title="Thẻ có viền đậm"
            description="Làm rõ ranh giới giữa các nhóm nội dung."
          >
            <p className="text-sm text-foreground">
              Thích hợp làm vùng nhấn mạnh hoặc nhóm tùy chọn cài đặt.
            </p>
          </Card>

          <Card
            variant="muted"
            title="Thẻ danh sách"
            description="Các mục trong danh sách thẳng hàng với tiêu đề."
            isFlushList
          >
            <ul className="divide-y divide-border text-sm">
              <li className="flex items-center justify-between rounded-xl px-3 py-2.5 transition-colors hover:bg-surface">
                <span className="font-medium text-foreground">Hạng mục 1</span>
                <span className="text-xs text-muted">Sẵn sàng</span>
              </li>
              <li className="flex items-center justify-between rounded-xl px-3 py-2.5 transition-colors hover:bg-surface">
                <span className="font-medium text-foreground">Hạng mục 2</span>
                <span className="text-xs text-muted">Đồng bộ</span>
              </li>
            </ul>
          </Card>
        </div>
      </section>

      {/* 2. DataTable Preview */}
      <section aria-labelledby="sec-table" className="space-y-4">
        <div>
          <h2 id="sec-table" className="scroll-mt-5 text-lg font-semibold text-foreground">
            Bảng dữ liệu
          </h2>
          <p className="text-sm text-muted">
            Thử chọn dòng và thay đổi khoảng cách hiển thị.
          </p>
        </div>

        <DataTable
          caption="Bảng xem trước thành phần"
          columns={previewColumns}
          rows={PREVIEW_ROWS}
          getRowKey={(row) => row.id}
          selectable
          selectedKeys={previewSelected}
          onSelectionChange={setPreviewSelected}
          bulkActions={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                notify({
                  tone: 'info',
                  title: `Đã chọn ${previewSelected.length} phân hệ`,
                });
                setPreviewSelected([]);
              }}
            >
              Ghi nhận ({previewSelected.length})
            </Button>
          }
          enableDensityToggle
          renderMobileRow={(row) => (
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {row.module}
                </p>
                <code className="block truncate font-mono text-xs text-muted">
                  {row.endpoint}
                </code>
              </div>
              <Badge tone={row.healthy ? 'success' : 'warning'} dot>
                {row.latency} ms
              </Badge>
            </div>
          )}
        />
      </section>

      {/* 3. UI Primitives */}
      <section aria-labelledby="sec-primitives" className="space-y-4">
        <div>
          <h2
            id="sec-primitives"
            className="scroll-mt-5 text-lg font-semibold text-foreground"
          >
            Nút, thông báo và hộp thoại
          </h2>
          <p className="text-sm text-muted">
            Đầy đủ nút bấm, nhãn trạng thái, thông báo, tab, menu ngữ cảnh, chú giải, phân trang, modal và drawer.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card title="Button & Badge">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="primary" icon={Plus}>
                  Primary
                </Button>
                <Button variant="outline" icon={SlidersHorizontal}>
                  Outline
                </Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
                <Button
                  variant="outline"
                  isLoading={btnLoading}
                  onClick={() => {
                    setBtnLoading(true);
                    window.setTimeout(() => setBtnLoading(false), 900);
                  }}
                >
                  {btnLoading ? 'Đang xử lý…' : 'Thử Loading'}
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                <Badge tone="neutral">Neutral</Badge>
                <Badge tone="success" dot>
                  Success
                </Badge>
                <Badge tone="warning" dot>
                  Warning
                </Badge>
                <Badge tone="error" dot>
                  Error
                </Badge>
                <Badge tone="info">Info</Badge>
              </div>
            </div>
          </Card>

          <Card title="Tooltip, DropdownMenu, Modal & Drawer">
            <div className="flex flex-wrap items-center gap-2.5">
              <Tooltip content="Thông tin bổ sung theo phím Focus và Hover">
                <Button variant="outline" icon={Info}>
                  Rê hoặc Focus
                </Button>
              </Tooltip>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" icon={MoreHorizontal}>
                    Menu ngữ cảnh
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLabel>Tác vụ nhanh</DropdownMenuLabel>
                  <DropdownMenuItem
                    icon={Check}
                    onSelect={() =>
                      notify({ tone: 'success', title: 'Đã chọn tác vụ 1' })
                    }
                  >
                    Đánh dấu hoàn thành
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    icon={Send}
                    shortcut="⌘S"
                    onSelect={() =>
                      notify({ tone: 'info', title: 'Đã gửi báo cáo' })
                    }
                  >
                    Gửi thông báo
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    danger
                    onSelect={() => confirmDemo.open()}
                  >
                    Mở ConfirmDialog
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button variant="outline" onClick={modalDemo.open}>
                Mở Modal
              </Button>
              <Button variant="outline" onClick={drawerDemo.open}>
                Mở Drawer
              </Button>
            </div>

            <div className="mt-4 space-y-2 border-t border-border pt-4">
              <p className="text-xs font-medium text-muted">
                Skeleton &amp; Pagination độc lập
              </p>
              <div className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3 w-2/5 rounded-full" />
                  <Skeleton className="h-3 w-1/4 rounded-full" />
                </div>
              </div>
              <Pagination
                page={previewPage}
                limit={10}
                total={128}
                totalPages={13}
                onPageChange={setPreviewPage}
                className="border-t-0 px-0 pb-0"
              />
            </div>
          </Card>
        </div>

        <Card title="Alert (4 trạng thái)">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {alertVisible ? (
              <Alert
                tone="info"
                title="Thông tin đồng bộ"
                description="Có thể đóng thông báo này bằng nút X ở góc phải."
                onDismiss={() => setAlertVisible(false)}
              />
            ) : (
              <Alert
                tone="info"
                title="Alert đã được đóng"
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setAlertVisible(true)}
                  >
                    Hiện lại
                  </Button>
                }
              />
            )}
            <Alert
              tone="success"
              title="Kết nối ổn định"
              description="Cụm PostgreSQL chính phản hồi dưới 25ms."
            />
            <Alert
              tone="warning"
              title="Giới hạn tốc độ sắp chạm ngưỡng"
              description="Đã dùng 85% hạn mức gọi API trong phút."
            />
            <Alert
              tone="error"
              title="Lỗi xác thực DTO"
              description="Trường email đã tồn tại trong hệ thống."
            />
          </div>
        </Card>

        <Card
          title="Tabs (4 biến thể) & LucianTabs (#416)"
          action={
            <Select
              aria-label="Chọn biến thể Tabs"
              value={tabsVariant}
              onChange={(e) => setTabsVariant(e.target.value as TabsVariant)}
              options={[
                { value: 'boxed', label: 'Boxed' },
                { value: 'underline', label: 'Underline' },
                { value: 'solid', label: 'Solid' },
                { value: 'segmented', label: 'Segmented' },
              ]}
              wrapperClassName="w-36"
            />
          }
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-medium text-muted">
                Tabs chuẩn Tailwind v3 ({tabsVariant})
              </p>
              <Tabs variant={tabsVariant} items={TAB_DEMO_ITEMS} />
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-muted">
                Lucian UX/UI #416 (Spring Pill Indicator)
              </p>
              <LucianTabs
                ariaLabel="Tab minh họa Lucian UX/UI"
                items={TAB_DEMO_ITEMS}
              />
            </div>
          </div>
        </Card>
      </section>

      {/* 4. Form Controls & Validation */}
      <section aria-labelledby="sec-forms" className="space-y-4">
        <div>
          <h2 id="sec-forms" className="scroll-mt-5 text-lg font-semibold text-foreground">
            Biểu mẫu và kiểm tra dữ liệu
          </h2>
          <p className="text-sm text-muted">
            Thử di chuyển bằng phím Tab và gửi biểu mẫu khi còn thiếu thông tin.
          </p>
        </div>

        <Card>
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              handleValidateForm();
            }}
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField
                label="Tìm kiếm nhanh (SearchInput)"
                hint="Gõ từ khóa để hiện nút xóa nhanh (X)."
              >
                {(ctrl) => (
                  <SearchInput
                    {...ctrl}
                    value={searchVal}
                    onValueChange={setSearchVal}
                    placeholder="Nhập từ khóa bất kỳ…"
                  />
                )}
              </FormField>

              <FormField
                label="Họ và tên"
                required
                error={formErrors.fullName}
              >
                {(ctrl) => (
                  <Input
                    {...ctrl}
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (formErrors.fullName) {
                        setFormErrors((p) => ({ ...p, fullName: '' }));
                      }
                    }}
                    placeholder="Ví dụ: Nguyễn Thị Phương Thảo"
                  />
                )}
              </FormField>

              <FormField
                label="Vai trò (Select)"
                required
                error={formErrors.role}
              >
                {(ctrl) => (
                  <Select
                    {...ctrl}
                    value={roleVal}
                    onChange={(e) => {
                      setRoleVal(e.target.value);
                      if (formErrors.role) {
                        setFormErrors((p) => ({ ...p, role: '' }));
                      }
                    }}
                    options={ROLE_SELECT_OPTIONS}
                  />
                )}
              </FormField>

              <FormField
                label="Đơn vị công tác (Combobox)"
                required
                error={formErrors.dept}
              >
                {(ctrl) => (
                  <Combobox
                    {...ctrl}
                    options={DEPARTMENT_OPTIONS}
                    value={deptVal}
                    onValueChange={(v) => {
                      setDeptVal(v);
                      if (formErrors.dept) {
                        setFormErrors((p) => ({ ...p, dept: '' }));
                      }
                    }}
                    placeholder="Tìm và chọn đơn vị…"
                  />
                )}
              </FormField>

              <FormField
                label="Ngày hiệu lực (DatePicker)"
                required
                error={formErrors.date}
                hint="Định dạng hiển thị dd/MM/yyyy, chuẩn ISO gửi API."
              >
                {(ctrl) => (
                  <DatePicker
                    {...ctrl}
                    value={dateVal}
                    onValueChange={(v) => {
                      setDateVal(v);
                      if (formErrors.date) {
                        setFormErrors((p) => ({ ...p, date: '' }));
                      }
                    }}
                    minDate="2026-01-01"
                    maxDate="2027-12-31"
                  />
                )}
              </FormField>

              <FormField label="Ghi chú (Textarea có bộ đếm)">
                {(ctrl) => (
                  <Textarea
                    {...ctrl}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    maxLength={180}
                    showCount
                    placeholder="Nhập mô tả ngắn cho hồ sơ…"
                  />
                )}
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-6 border-t border-border pt-5 md:grid-cols-2">
              <div className="space-y-3">
                <p className="text-sm font-medium text-foreground">
                  Checkbox &amp; SwitchRow
                </p>
                <Checkbox
                  checked={agreeTerms}
                  onCheckedChange={(c) => {
                    setAgreeTerms(c);
                    if (c && formErrors.terms) {
                      setFormErrors((p) => ({ ...p, terms: '' }));
                    }
                  }}
                  label="Xác nhận kiểm tra ràng buộc biểu mẫu"
                  description="Bắt buộc tích trước khi nhấn Kiểm tra validation."
                  error={formErrors.terms}
                />
                <Checkbox
                  checked={false}
                  indeterminate={indeterminateCheck}
                  onCheckedChange={(c) => setIndeterminateCheck(!c)}
                  label="Trạng thái bán phần (Indeterminate)"
                  description="Dùng ở ô tiêu đề DataTable khi chọn một phần trang."
                />
                <SwitchRow
                  label="Ghi nhật ký kiểm toán tự động"
                  description="Gạt để xem trạng thái Đang lưu… / Đã lưu."
                  checked={autoAudit}
                  onCheckedChange={toggleAutoAudit}
                  saveStatus={saveStatus}
                />
              </div>

              <RadioGroup
                label="Chiến lược phát hành (RadioGroup layout card)"
                layout="card"
                options={DEPLOY_STRATEGY_OPTIONS}
                value={strategy}
                onValueChange={setStrategy}
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setFullName('');
                  setRoleVal('');
                  setFormErrors({});
                }}
              >
                Đặt lại
              </Button>
              <Button type="submit" variant="primary" icon={Check}>
                Kiểm tra validation
              </Button>
            </div>
          </form>
        </Card>
      </section>

      <BaseModal
        open={modalDemo.isOpen}
        onClose={modalDemo.close}
        title="Hộp thoại BaseModal"
        description="Hỗ trợ focus trap, phím Escape, khóa cuộn nền và responsive trên di động."
        footer={
          <>
            <Button variant="secondary" onClick={modalDemo.close}>
              Đóng
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                notify({ tone: 'success', title: 'Đã xác nhận từ Modal' });
                modalDemo.close();
              }}
            >
              Xác nhận
            </Button>
          </>
        }
      >
        <p className="text-sm text-foreground">
          Nội dung hộp thoại nằm trên lớp nổi <code className="font-mono">bg-surface shadow-modal</code> theo đúng quy tắc phân tầng.
        </p>
      </BaseModal>

      <ConfirmDialog
        open={confirmDemo.isOpen}
        onClose={confirmDemo.close}
        onConfirm={() => {
          notify({ tone: 'info', title: 'Đã thực thi từ ConfirmDialog' });
          confirmDemo.close();
        }}
        tone="danger"
        title="Xác nhận hành động nguy hiểm?"
        description="Con trỏ mặc định được đưa về nút Hủy để tránh bấm Enter nhầm."
      />

      <Drawer
        open={drawerDemo.isOpen}
        onClose={drawerDemo.close}
        title="Panel chi tiết Drawer"
        description="Trượt từ cạnh phải, giữ focus trap và khóa cuộn trang nền."
        footer={
          <Button variant="primary" onClick={drawerDemo.close}>
            Hoàn tất
          </Button>
        }
      >
        <div className="space-y-3 text-sm text-foreground">
          <p>
            Drawer phù hợp để xem chi tiết bản ghi hoặc chỉnh sửa nhanh mà không làm mất ngữ cảnh bảng bên dưới.
          </p>
          <Switch
            aria-label="Công tắc minh họa trong Drawer"
            defaultChecked
          />
        </div>
      </Drawer>
    </div>
  );
}
