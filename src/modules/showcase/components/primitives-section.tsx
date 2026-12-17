'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Check,
  Info,
  MoreHorizontal,
  Plus,
  Send,
  SlidersHorizontal,
} from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Drawer } from '@/components/ui/drawer';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LucianTabs } from '@/components/ui/lucian-tabs';
import { BaseModal, ConfirmDialog } from '@/components/ui/modal';
import { Pagination } from '@/components/ui/pagination';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Tabs, type TabsVariant } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';
import { Tooltip } from '@/components/ui/tooltip';

export function PrimitivesSection() {
  const t = useTranslations();
  const { notify } = useToast();

  const [alertVisible, setAlertVisible] = useState(true);
  const [tabsVariant, setTabsVariant] = useState<TabsVariant>('boxed');
  const [btnLoading, setBtnLoading] = useState(false);
  const [previewPage, setPreviewPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const tabItems = [
    {
      value: 'overview',
      label: t('common.overview'),
      count: 4,
      content: (
        <p className="text-sm text-muted">
          {t.rich('showcase.linkTab', {
            code: (chunks) => (
              <code className="font-mono text-foreground">{chunks}</code>
            ),
          })}
        </p>
      ),
    },
    {
      value: 'tokens',
      label: t('showcase.tokens'),
      count: 12,
      content: <p className="text-sm text-muted">{t('showcase.colors')}</p>,
    },
    {
      value: 'a11y',
      label: t('showcase.accessibility'),
      content: (
        <p className="text-sm text-muted">
          {t.rich('showcase.tabKeys', {
            code: (chunks) => (
              <code className="font-mono text-foreground">{chunks}</code>
            ),
          })}
        </p>
      ),
    },
  ] as const;

  const tabVariantOptions = [
    { value: 'boxed', label: t('showcase.tabBoxed') },
    { value: 'underline', label: t('showcase.tabUnderline') },
    { value: 'solid', label: t('showcase.tabSolid') },
    { value: 'segmented', label: t('showcase.tabSegmented') },
  ];

  const variantLabel =
    tabVariantOptions.find((item) => item.value === tabsVariant)?.label ??
    tabsVariant;

  return (
    <>
      <section aria-labelledby="sec-primitives" className="space-y-4">
        <div>
          <h2
            id="sec-primitives"
            className="scroll-mt-5 text-lg font-semibold text-foreground"
          >
            {t('showcase.controls')}
          </h2>
          <p className="text-sm text-muted">{t('showcase.controlsText')}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card title={t('showcase.buttonBadge')}>
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="primary" icon={Plus}>
                  {t('showcase.btnPrimary')}
                </Button>
                <Button variant="outline" icon={SlidersHorizontal}>
                  {t('showcase.btnOutline')}
                </Button>
                <Button variant="secondary">
                  {t('showcase.btnSecondary')}
                </Button>
                <Button variant="ghost">{t('showcase.btnGhost')}</Button>
                <Button variant="danger">{t('showcase.btnDanger')}</Button>
                <Button
                  variant="outline"
                  isLoading={btnLoading}
                  onClick={() => {
                    setBtnLoading(true);
                    window.setTimeout(() => setBtnLoading(false), 900);
                  }}
                >
                  {btnLoading ? t('showcase.processing') : t('showcase.try')}
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                <Badge tone="neutral">{t('showcase.badgeNeutral')}</Badge>
                <Badge tone="success" dot>
                  {t('showcase.badgeSuccess')}
                </Badge>
                <Badge tone="warning" dot>
                  {t('showcase.badgeWarning')}
                </Badge>
                <Badge tone="error" dot>
                  {t('showcase.badgeError')}
                </Badge>
                <Badge tone="info">{t('showcase.badgeInfo')}</Badge>
              </div>
            </div>
          </Card>

          <Card title={t('showcase.overlays')}>
            <div className="flex flex-wrap items-center gap-2.5">
              <Tooltip content={t('showcase.more')}>
                <Button variant="outline" icon={Info}>
                  {t('showcase.hover')}
                </Button>
              </Tooltip>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" icon={MoreHorizontal}>
                    {t('showcase.context')}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLabel>{t('showcase.quick')}</DropdownMenuLabel>
                  <DropdownMenuItem
                    icon={Check}
                    onSelect={() =>
                      notify({
                        tone: 'success',
                        title: t('showcase.selectedAction'),
                      })
                    }
                  >
                    {t('showcase.complete')}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    icon={Send}
                    shortcut="⌘S"
                    onSelect={() =>
                      notify({ tone: 'info', title: t('showcase.sent') })
                    }
                  >
                    {t('showcase.send')}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    danger
                    onSelect={() => setConfirmOpen(true)}
                  >
                    {t('showcase.confirmDialog')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button variant="outline" onClick={() => setModalOpen(true)}>
                {t('showcase.openModal')}
              </Button>
              <Button variant="outline" onClick={() => setDrawerOpen(true)}>
                {t('showcase.openDrawer')}
              </Button>
            </div>

            <div className="mt-4 space-y-2 border-t border-border pt-4">
              <p className="text-xs font-medium text-muted">
                {t('showcase.pagination')}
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

        <Card title={t('showcase.alert')}>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {alertVisible ? (
              <Alert
                tone="info"
                title={t('showcase.syncInfo')}
                description={t('showcase.dismiss')}
                onDismiss={() => setAlertVisible(false)}
              />
            ) : (
              <Alert
                tone="info"
                title={t('showcase.dismissed')}
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setAlertVisible(true)}
                  >
                    {t('showcase.restore')}
                  </Button>
                }
              />
            )}
            <Alert
              tone="success"
              title={t('showcase.connection')}
              description={t('showcase.cluster')}
            />
            <Alert
              tone="warning"
              title={t('showcase.rate')}
              description={t('showcase.quota')}
            />
            <Alert
              tone="error"
              title={t('showcase.dto')}
              description={t('showcase.conflict')}
            />
          </div>
        </Card>

        <Card
          title={t('showcase.tabTypes')}
          action={
            <Select
              aria-label={t('showcase.chooseTabs')}
              value={tabsVariant}
              onChange={(e) => setTabsVariant(e.target.value as TabsVariant)}
              options={tabVariantOptions}
              wrapperClassName="w-40"
            />
          }
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-medium text-muted">
                {t('showcase.tailwind', { variant: variantLabel })}
              </p>
              <Tabs variant={tabsVariant} items={tabItems} />
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-muted">
                {t('showcase.lucianLabel')}
              </p>
              <LucianTabs ariaLabel={t('showcase.lucian')} items={tabItems} />
            </div>
          </div>
        </Card>
      </section>

      <BaseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t('showcase.modal')}
        description={t('showcase.modalText')}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              {t('showcase.close')}
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                notify({ tone: 'success', title: t('showcase.confirmed') });
                setModalOpen(false);
              }}
            >
              {t('common.confirm')}
            </Button>
          </>
        }
      >
        <p className="text-sm text-foreground">
          {t.rich('showcase.layer', {
            code: (chunks) => <code className="font-mono">{chunks}</code>,
          })}
        </p>
      </BaseModal>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          notify({ tone: 'info', title: t('showcase.done') });
          setConfirmOpen(false);
        }}
        tone="danger"
        title={t('showcase.confirmDanger')}
        description={t('showcase.safeFocus')}
      />

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={t('showcase.drawer')}
        description={t('showcase.drawerText')}
        footer={
          <Button variant="primary" onClick={() => setDrawerOpen(false)}>
            {t('showcase.finish')}
          </Button>
        }
      >
        <div className="space-y-3 text-sm text-foreground">
          <p>{t('showcase.drawerUse')}</p>
          <Switch aria-label={t('showcase.drawerSwitch')} defaultChecked />
        </div>
      </Drawer>
    </>
  );
}
