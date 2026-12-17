'use client';
import { useId } from 'react';
import { useFormatter, useTranslations } from 'next-intl';

import {
  CalendarPlus,
  Clock,
  KeyRound,
  Mail,
  Pencil,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { UserAvatar } from '@/components/ui/user-avatar';
import { ROLE_KEYS, fullName, providerLabel } from '../users.constants';
import type { AccountRow } from '../users.types';
import { RoleBadge, Status } from './user-cells';

interface UserDetailProps {
  row: AccountRow;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function UserDetailDrawer({
  row,
  onClose,
  onEdit,
  onDelete,
}: UserDetailProps) {
  const t = useTranslations();
  const format = useFormatter();
  const identityHeadingId = useId();
  const activityHeadingId = useId();

  const identityItems = [
    {
      icon: Mail,
      label: t('common.email'),
      value: row.email,
    },
    {
      icon: ShieldCheck,
      label: t('common.role'),
      value: t(ROLE_KEYS[row.role]),
    },
    {
      icon: KeyRound,
      label: t('users.provider'),
      value: providerLabel(row.provider, t),
    },
  ];

  const activityItems = [
    {
      icon: CalendarPlus,
      label: t('users.createdAt'),
      value: format.dateTime(new Date(row.createdAt), 'shortDate'),
    },
    {
      icon: Clock,
      label: t('users.updatedAt'),
      value: format.dateTime(new Date(row.updatedAt), 'shortDate'),
    },
  ];

  return (
    <Drawer
      open
      title={t('users.detail')}
      onClose={onClose}
      footer={
        <>
          {row.role === 'user' && (
            <Button variant="ghost" icon={Trash2} onClick={onDelete}>
              {t('users.delete')}
            </Button>
          )}
          <Button variant="primary" icon={Pencil} onClick={onEdit}>
            {t('common.edit')}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Visual Identity Card */}
        <section className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
          <div
            aria-hidden="true"
            className="relative h-24 overflow-hidden border-b border-border/60 bg-[radial-gradient(circle_at_15%_20%,var(--vibe-glow),transparent_60%),radial-gradient(circle_at_85%_80%,var(--vibe-glow-secondary),transparent_60%)] bg-[color:var(--vibe-surface-tint)]"
          >
            <div className="absolute -right-6 -top-8 size-32 rounded-full border border-primary/10 bg-surface/35 dark:bg-white/5" />
            <div className="absolute right-10 top-6 size-12 rounded-full border border-primary/10 bg-surface/45 dark:bg-white/5" />
          </div>

          <div className="px-5 pb-5">
            <div className="-mt-10 flex items-end justify-between gap-3">
              <UserAvatar
                src={row.avatar}
                firstName={row.firstName}
                lastName={row.lastName}
                size="xl"
                className="ring-4 ring-surface shadow-card"
              />
              <div className="flex flex-wrap items-center justify-end gap-1.5 pt-2">
                <RoleBadge row={row} />
                <Status active={row.isActive} />
              </div>
            </div>

            <div className="mt-3.5 space-y-1">
              <h3 className="break-words text-xl font-semibold tracking-tight text-foreground">
                {fullName(row)}
              </h3>
              <p className="text-sm text-muted [overflow-wrap:anywhere]">
                {row.email}
              </p>
            </div>
          </div>
        </section>

        {/* Grouped Metadata Cards */}
        <section
          aria-labelledby={identityHeadingId}
          className="rounded-card border border-border bg-background/50 p-4"
        >
          <h4
            id={identityHeadingId}
            className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted"
          >
            {t('users.identitySection')}
          </h4>
          <div className="space-y-3">
            {identityItems.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-control border border-border bg-surface text-muted">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted">{label}</p>
                  <p className="font-medium text-foreground [overflow-wrap:anywhere]">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-labelledby={activityHeadingId}
          className="rounded-card border border-border bg-background/50 p-4"
        >
          <h4
            id={activityHeadingId}
            className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted"
          >
            {t('users.activitySection')}
          </h4>
          <div className="grid gap-3 sm:grid-cols-2">
            {activityItems.map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="flex items-start gap-2.5 rounded-control border border-border/70 bg-surface p-3 text-sm"
              >
                <Icon
                  className="mt-0.5 size-4 shrink-0 text-muted"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs text-muted">{label}</p>
                  <p className="mt-0.5 font-medium text-foreground">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Drawer>
  );
}
