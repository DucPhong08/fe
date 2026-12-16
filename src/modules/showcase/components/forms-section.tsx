'use client';

import { useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { Check, Layers, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Combobox, type ComboboxOption } from '@/components/ui/combobox';
import { DatePicker } from '@/components/ui/date-picker';
import { FormField, Input, SearchInput } from '@/components/ui/input';
import { RadioGroup } from '@/components/ui/radio-group';
import { Select } from '@/components/ui/select';
import { SwitchRow, type SwitchSaveStatus } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';

export function FormsSection() {
  const t = useTranslations();
  const format = useFormatter();
  const { notify } = useToast();

  const [searchVal, setSearchVal] = useState('');
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [role, setRole] = useState('');
  const [dept, setDept] = useState('cntt');
  const [date, setDate] = useState<string | null>('2026-12-16');
  const [agree, setAgree] = useState(false);
  const [mixed, setMixed] = useState(true);
  const [autoAudit, setAutoAudit] = useState(true);
  const [saveStatus, setSaveStatus] = useState<SwitchSaveStatus>('idle');
  const [strategy, setStrategy] = useState('rolling');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const departments: readonly ComboboxOption[] = [
    {
      value: 'daotao',
      label: t('showcase.undergraduate'),
      description: t('showcase.undergraduateText'),
    },
    {
      value: 'cntt',
      label: t('showcase.it'),
      description: t('showcase.itText'),
    },
    {
      value: 'khaothi',
      label: t('showcase.assessment'),
      description: t('showcase.assessmentText'),
    },
    {
      value: 'taichinh',
      label: t('showcase.finance'),
      description: t('showcase.financeText'),
    },
  ];

  const roleOptions = [
    { value: '', label: t('showcase.selectRole') },
    { value: 'admin', label: t('users.rolesAdmin') },
    { value: 'editor', label: t('showcase.editor') },
    { value: 'viewer', label: t('showcase.viewer') },
  ] as const;

  const strategies = [
    {
      value: 'rolling',
      label: t('showcase.rolling'),
      description: t('showcase.rollingText'),
      icon: Layers,
    },
    {
      value: 'canary',
      label: t('showcase.canary'),
      description: t('showcase.canaryText'),
      icon: Shield,
    },
  ] as const;

  function toggleAudit(next: boolean) {
    setAutoAudit(next);
    setSaveStatus('saving');
    window.setTimeout(() => {
      setSaveStatus('saved');
      window.setTimeout(() => setSaveStatus('idle'), 1800);
    }, 350);
  }

  function validateForm() {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = t('showcase.nameNeeded');
    if (!role) next.role = t('showcase.roleNeeded');
    if (!dept) next.dept = t('showcase.departmentNeeded');
    if (!date) next.date = t('showcase.dateNeeded');
    if (!agree) next.terms = t('showcase.termsNeeded');
    setErrors(next);

    if (date && Object.keys(next).length === 0) {
      const deptLabel =
        departments.find((item) => item.value === dept)?.label ?? dept;
      notify({
        tone: 'success',
        title: t('showcase.valid'),
        description: t('showcase.formSuccess', {
          name: name.trim(),
          department: deptLabel,
          date: format.dateTime(new Date(`${date}T00:00:00`), 'shortDate'),
        }),
      });
      return;
    }
    notify({
      tone: 'error',
      title: t('showcase.missing'),
      description: t('showcase.missingText'),
    });
  }

  return (
    <section aria-labelledby="sec-forms" className="space-y-4">
      <div>
        <h2
          id="sec-forms"
          className="scroll-mt-5 text-lg font-semibold text-foreground"
        >
          {t('showcase.validation')}
        </h2>
        <p className="text-sm text-muted">{t('showcase.validationText')}</p>
      </div>

      <Card>
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            validateForm();
          }}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField label={t('showcase.search')} hint={t('showcase.type')}>
              {(ctrl) => (
                <SearchInput
                  {...ctrl}
                  value={searchVal}
                  onValueChange={setSearchVal}
                  placeholder={t('showcase.query')}
                />
              )}
            </FormField>

            <FormField label={t('showcase.name')} required error={errors.name}>
              {(ctrl) => (
                <Input
                  {...ctrl}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                  }}
                  placeholder={t('showcase.example')}
                />
              )}
            </FormField>

            <FormField label={t('showcase.role')} required error={errors.role}>
              {(ctrl) => (
                <Select
                  {...ctrl}
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value);
                    if (errors.role) setErrors((p) => ({ ...p, role: '' }));
                  }}
                  options={roleOptions}
                />
              )}
            </FormField>

            <FormField
              label={t('showcase.department')}
              required
              error={errors.dept}
            >
              {(ctrl) => (
                <Combobox
                  {...ctrl}
                  options={departments}
                  value={dept}
                  onValueChange={(v) => {
                    setDept(v);
                    if (errors.dept) setErrors((p) => ({ ...p, dept: '' }));
                  }}
                  placeholder={t('showcase.findDepartment')}
                />
              )}
            </FormField>

            <FormField
              label={t('showcase.date')}
              required
              error={errors.date}
              hint={t('showcase.format')}
            >
              {(ctrl) => (
                <DatePicker
                  {...ctrl}
                  value={date}
                  onValueChange={(v) => {
                    setDate(v);
                    if (errors.date) setErrors((p) => ({ ...p, date: '' }));
                  }}
                  minDate="2026-01-01"
                  maxDate="2027-12-31"
                />
              )}
            </FormField>

            <FormField label={t('showcase.notes')}>
              {(ctrl) => (
                <Textarea
                  {...ctrl}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  maxLength={180}
                  showCount
                  placeholder={t('showcase.notesHint')}
                />
              )}
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-border pt-5 md:grid-cols-2">
            <div className="space-y-3">
              <p className="text-sm font-medium text-foreground">
                {t('showcase.checkSwitch')}
              </p>
              <Checkbox
                checked={agree}
                onCheckedChange={(c) => {
                  setAgree(c);
                  if (c && errors.terms) {
                    setErrors((p) => ({ ...p, terms: '' }));
                  }
                }}
                label={t('showcase.accept')}
                description={t('showcase.acceptHint')}
                error={errors.terms}
              />
              <Checkbox
                checked={false}
                indeterminate={mixed}
                onCheckedChange={(c) => setMixed(!c)}
                label={t('showcase.mixed')}
                description={t('showcase.mixedText')}
              />
              <SwitchRow
                label={t('showcase.logging')}
                description={t('showcase.loggingText')}
                checked={autoAudit}
                onCheckedChange={toggleAudit}
                saveStatus={saveStatus}
              />
            </div>

            <RadioGroup
              label={t('showcase.strategy')}
              layout="card"
              options={strategies}
              value={strategy}
              onValueChange={setStrategy}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
            <Button
              variant="outline"
              onClick={() => {
                setName('');
                setRole('');
                setErrors({});
              }}
            >
              {t('showcase.reset')}
            </Button>
            <Button type="submit" variant="primary" icon={Check}>
              {t('showcase.validate')}
            </Button>
          </div>
        </form>
      </Card>
    </section>
  );
}
