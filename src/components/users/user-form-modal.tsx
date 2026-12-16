'use client';

import { Button } from '@/components/ui/button';
import { FormField, Input } from '@/components/ui/input';
import { BaseModal } from '@/components/ui/modal';
import { Select } from '@/components/ui/select';
import {
  ROLE_FORM_OPTIONS,
  STATUS_FORM_OPTIONS,
  type AccountFormValues,
  type AccountRole,
  type AccountRow,
  type AccountStatus,
} from './users-data';

export type AccountFormErrors = Partial<Record<keyof AccountFormValues, string>>;

export interface UserFormModalProps {
  open: boolean;
  onClose: () => void;
  editingRow: AccountRow | null;
  form: AccountFormValues;
  errors: AccountFormErrors;
  onChange: (updater: (prev: AccountFormValues) => AccountFormValues) => void;
  onSubmit: () => void;
}

export function UserFormModal({
  open,
  onClose,
  editingRow,
  form,
  errors,
  onChange,
  onSubmit,
}: UserFormModalProps) {
  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={editingRow ? 'Cập nhật tài khoản' : 'Thêm tài khoản mới'}
      description="Biểu mẫu mẫu cục bộ, tách biệt với DTO thực CreateUserDto / UpdateUserDto ở src/types/api.ts."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Hủy
          </Button>
          <Button variant="primary" onClick={onSubmit}>
            {editingRow ? 'Lưu thay đổi' : 'Tạo tài khoản'}
          </Button>
        </>
      }
    >
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <FormField label="Email" required error={errors.email}>
          {(ctrl) => (
            <Input
              {...ctrl}
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, email: e.target.value }))
              }
              placeholder="ten.nguoidung@qldt.edu.vn"
            />
          )}
        </FormField>

        <FormField label="Họ và tên" required error={errors.fullName}>
          {(ctrl) => (
            <Input
              {...ctrl}
              value={form.fullName}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, fullName: e.target.value }))
              }
            />
          )}
        </FormField>

        <FormField
          label="Đơn vị công tác"
          required
          error={errors.department}
        >
          {(ctrl) => (
            <Input
              {...ctrl}
              value={form.department}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, department: e.target.value }))
              }
            />
          )}
        </FormField>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField label="Vai trò">
            {(ctrl) => (
              <Select
                {...ctrl}
                value={form.role}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    role: e.target.value as AccountRole,
                  }))
                }
                options={ROLE_FORM_OPTIONS}
              />
            )}
          </FormField>

          <FormField label="Trạng thái">
            {(ctrl) => (
              <Select
                {...ctrl}
                value={form.status}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    status: e.target.value as AccountStatus,
                  }))
                }
                options={STATUS_FORM_OPTIONS}
              />
            )}
          </FormField>
        </div>

        <FormField
          label="Hạn mức phân bổ"
          required
          error={errors.quota}
          hint="Giá trị số nguyên không âm (0 cho tài khoản khóa hạn mức)."
        >
          {(ctrl) => (
            <Input
              {...ctrl}
              inputMode="numeric"
              value={form.quota}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, quota: e.target.value }))
              }
            />
          )}
        </FormField>
      </form>
    </BaseModal>
  );
}
