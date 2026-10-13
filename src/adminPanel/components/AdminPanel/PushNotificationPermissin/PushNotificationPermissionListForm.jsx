// --- third-party packages ---
import React, { useMemo } from 'react';
import { Form } from 'react-bootstrap';
import { useFieldArray, useWatch } from 'react-hook-form';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';

// Checkbox grid: there is no per-field validation to show.
const NO_ERRORS = {};

// Header checkbox: activates or deactivates every listed user at once.
const SelectAllActive = ({ control, setValue }) => {
  const permissions = useWatch({ control, name: 'permissionList' }) ?? [];
  const active = permissions.filter((permission) => permission?.isActive);

  return (
    <Form.Check
      id="push-permission-select-all"
      label="Active"
      className="d-inline-flex gap-2 mb-0"
      checked={permissions.length > 0 && active.length === permissions.length}
      ref={(node) => {
        if (node) {
          node.indeterminate =
            active.length > 0 && active.length < permissions.length;
        }
      }}
      // Each row's own field, not the array as a whole: a root-level
      // setValue on a field array does not reach the per-row checkboxes.
      onChange={(event) =>
        permissions.forEach((_, index) =>
          setValue(`permissionList.${index}.isActive`, event.target.checked, {
            shouldDirty: true
          })
        )
      }
    />
  );
};

/**
 * One row per user of the chosen role: whether they receive the chosen push
 * notification. Rows carry their field-array `index`, so the table's own
 * search can hide rows without breaking the form paths of the rest.
 */
export default function PushNotificationPermissionListForm({
  control,
  setValue
}) {
  const { fields } = useFieldArray({
    control,
    name: 'permissionList',
    keyName: 'fieldId'
  });

  const rows = useMemo(
    () =>
      fields.map((permission, index) => ({
        index,
        userName: permission?.userName,
        email: permission?.email
      })),
    [fields]
  );

  const headings = [
    { label: 'User Name', key: 'userName' },
    { label: 'User Email', key: 'email' },
    {
      label: <SelectAllActive control={control} setValue={setValue} />,
      key: 'index',
      className: 'text-center',
      style: { width: '8rem', textAlign: 'center' },
      render: (index) => (
        <div className="d-flex justify-content-center">
          <CommonInputFields
            name={`permissionList.${index}.isActive`}
            type="checkbox"
            aria-label="Active"
            noBottomMargin
            control={control}
            errors={NO_ERRORS}
          />
        </div>
      )
    }
  ];

  return (
    <CommonTable
      headings={headings}
      data={rows}
      page={1}
      size={rows.length || 1}
      disablePagination
      enableSearch
      testId="push-notification-permission-table"
    />
  );
}
