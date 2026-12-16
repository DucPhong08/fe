'use client';

import { useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { Activity, Bell, Database, Sparkles } from 'lucide-react';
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

export function CardsSection() {
  const t = useTranslations();
  const format = useFormatter();
  const [loading, setLoading] = useState(false);

  return (
    <section aria-labelledby="sec-cards" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="sec-cards"
            className="scroll-mt-5 text-lg font-semibold text-foreground"
          >
            {t('showcase.cards')}
          </h2>
          <p className="text-sm text-muted">{t('showcase.cardsText')}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setLoading((v) => !v)}
        >
          {loading ? t('showcase.showData') : t('showcase.loading')}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          label={t('showcase.successRate')}
          value={format.number(0.9994, {
            style: 'percent',
            maximumFractionDigits: 2,
          })}
          delta={format.number(0.0012, {
            style: 'percent',
            maximumFractionDigits: 2,
            signDisplay: 'always',
          })}
          trend="up"
          icon={<Activity className="h-4 w-4" aria-hidden="true" />}
          hint={t('showcase.lastDay')}
          isLoading={loading}
        />
        <StatCard
          label={t('showcase.overdue')}
          value={format.number(3)}
          delta={format.number(-0.4, {
            style: 'percent',
            signDisplay: 'always',
          })}
          trend="down"
          icon={<Bell className="h-4 w-4" aria-hidden="true" />}
          hint={t('showcase.overLimit')}
          isLoading={loading}
        />
        <StatCard
          label={t('showcase.sessions')}
          value={format.number(184)}
          delta={t('showcase.steady')}
          trend="neutral"
          icon={<Database className="h-4 w-4" aria-hidden="true" />}
          hint={t('showcase.sessionCount')}
          isLoading={loading}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card
          variant="default"
          title={t('showcase.basicCard')}
          badge={<Badge tone="neutral">{t('showcase.default')}</Badge>}
          description={t('showcase.basicText')}
          isLoading={loading}
          footer={<span>{t('showcase.cardNote')}</span>}
        >
          <p className="text-sm text-foreground">{t('showcase.contact')}</p>
        </Card>

        <Card
          variant="elevated"
          title={t('showcase.elevatedCard')}
          badge={<Badge tone="info">{t('showcase.subtle')}</Badge>}
          description={t('showcase.elevatedText')}
          isLoading={loading}
        >
          <p className="text-sm text-foreground">{t('showcase.summary')}</p>
        </Card>

        <Card variant="interactive" isLoading={loading}>
          <CardHeader>
            <div className="space-y-1">
              <CardTitle>{t('showcase.interactive')}</CardTitle>
              <CardDescription>{t('showcase.interactiveText')}</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-foreground">{t('showcase.shortcuts')}</p>
          </CardContent>
          <CardFooter>
            <span className="text-xs">{t('showcase.interaction')}</span>
            <Sparkles className="h-4 w-4 text-muted" aria-hidden="true" />
          </CardFooter>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card
          variant="outlined"
          title={t('showcase.border')}
          description={t('showcase.borderText')}
        >
          <p className="text-sm text-foreground">{t('showcase.emphasis')}</p>
        </Card>

        <Card
          variant="muted"
          title={t('showcase.list')}
          description={t('showcase.listText')}
          isFlushList
        >
          <ul className="divide-y divide-border text-sm">
            <li className="flex items-center justify-between rounded-xl px-3 py-2.5 transition-colors hover:bg-surface">
              <span className="font-medium text-foreground">
                {t('showcase.item1')}
              </span>
              <span className="text-xs text-muted">{t('showcase.ready')}</span>
            </li>
            <li className="flex items-center justify-between rounded-xl px-3 py-2.5 transition-colors hover:bg-surface">
              <span className="font-medium text-foreground">
                {t('showcase.item2')}
              </span>
              <span className="text-xs text-muted">{t('showcase.sync')}</span>
            </li>
          </ul>
        </Card>
      </div>
    </section>
  );
}
