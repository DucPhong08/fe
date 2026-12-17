import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { ArrowDown, ArrowUp, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { Select } from '@/components/ui/select';
import { COLUMN_DEFAULTS, COLUMN_LABELS, type Width } from '../users.constants';

interface Props {
  view: typeof COLUMN_DEFAULTS;
  setView: (next: typeof COLUMN_DEFAULTS) => void;
}

export function ColumnSettings({ view, setView }: Props) {
  const t = useTranslations();

  const [open, setOpen] = useState(false);
  const options = [
    { value: 'auto', label: t('users.automatic') },
    { value: 'medium', label: t('users.medium') },
    { value: 'wide', label: t('users.wide') },
  ];

  function move(index: number, direction: number) {
    const order = [...view.order];
    const [item] = order.splice(index, 1);
    order.splice(index + direction, 0, item);
    setView({ ...view, order });
  }
  return (
    <>
      <Button
        icon={SlidersHorizontal}
        className="w-11 px-0"
        aria-label={t('users.columnOptions')}
        title={t('users.columnOptions')}
        onClick={() => setOpen(true)}
      />
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title={t('users.columnOptions')}
        description={t('users.columnHint')}
        footer={
          <>
            <Button onClick={() => setView(COLUMN_DEFAULTS)}>
              {t('common.reset')}
            </Button>
            <Button variant="primary" onClick={() => setOpen(false)}>
              {t('common.done')}
            </Button>
          </>
        }
      >
        <ol className="divide-y divide-border">
          {view.order.map((id, i) => (
            <li key={id} className="space-y-2 py-3">
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-medium">
                <input
                  type="checkbox"
                  className="size-5 rounded accent-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                  checked={view.visible[id] !== false}
                  onChange={(e) =>
                    setView({
                      ...view,
                      visible: { ...view.visible, [id]: e.target.checked },
                    })
                  }
                />
                {t(COLUMN_LABELS[id])}
              </label>
              <div className="flex items-center gap-2">
                <Select
                  wrapperClassName="flex-1"
                  aria-label={t('users.width', {
                    column: t(COLUMN_LABELS[id]),
                  })}
                  options={options}
                  value={view.width[id] ?? 'auto'}
                  onChange={(e) =>
                    setView({
                      ...view,
                      width: { ...view.width, [id]: e.target.value as Width },
                    })
                  }
                />
                <Button
                  aria-label={t('users.up', { column: t(COLUMN_LABELS[id]) })}
                  icon={ArrowUp}
                  disabled={!i}
                  onClick={() => move(i, -1)}
                />
                <Button
                  aria-label={t('users.down', { column: t(COLUMN_LABELS[id]) })}
                  icon={ArrowDown}
                  disabled={i === view.order.length - 1}
                  onClick={() => move(i, 1)}
                />
              </div>
            </li>
          ))}
        </ol>
      </Drawer>
    </>
  );
}
