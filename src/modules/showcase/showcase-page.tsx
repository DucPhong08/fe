'use client';

import { useTranslations } from 'next-intl';
import { CardsSection } from './components/cards-section';
import { FormsSection } from './components/forms-section';
import { PrimitivesSection } from './components/primitives-section';
import { StudioSection } from './components/studio-section';
import { TableSection } from './components/table-section';

export function ShowcasePageContent() {
  const t = useTranslations();
  const sections = [
    ['sec-studio', t('showcase.studioNav')],
    ['sec-cards', t('showcase.cards')],
    ['sec-table', t('showcase.data')],
    ['sec-primitives', t('showcase.buttons')],
    ['sec-forms', t('showcase.forms')],
  ] as const;

  return (
    <div className="space-y-8">
      <nav aria-label={t('showcase.groups')} className="flex flex-wrap gap-2">
        {sections.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            className="inline-flex min-h-11 items-center rounded-control border border-border bg-surface px-4 text-sm font-medium text-primary hover:border-primary"
          >
            {label}
          </a>
        ))}
      </nav>
      <StudioSection />
      <CardsSection />
      <TableSection />
      <PrimitivesSection />
      <FormsSection />
    </div>
  );
}
