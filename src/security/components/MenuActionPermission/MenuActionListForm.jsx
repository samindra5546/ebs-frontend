// --- third-party packages ---
import React, { useMemo } from 'react';
import { useFieldArray } from 'react-hook-form';

// --- other modules ---
import CommonTable from '@accounting/components/common/CommonTable';

// --- local ---
import {
  GrantedCount,
  PermissionCheckboxes,
  SelectAllCheckbox
} from './MenuActionPermissionForm';

/**
 * One row per menu of the selected submodule: its actions as checkboxes,
 * how many are granted, and a select-all. Rows carry their field-array
 * `index`, so the table's own search can hide rows without breaking the
 * form paths of the rest.
 */
const MenuActionListForm = ({ control, setValue }) => {
  const { fields } = useFieldArray({
    control,
    name: 'permissionList',
    keyName: 'fieldId'
  });

  const rows = useMemo(
    () =>
      fields.map((menu, index) => ({
        index,
        menuName: menu?.menuName
      })),
    [fields]
  );

  const headings = [
    { label: 'Menu', key: 'menuName', style: { width: '16rem' } },
    {
      label: 'Permissions',
      key: 'index',
      style: { whiteSpace: 'normal' },
      render: (index) => (
        <PermissionCheckboxes control={control} index={index} />
      )
    },
    {
      label: 'Granted',
      key: 'granted',
      className: 'text-center',
      style: { width: '6rem', textAlign: 'center' },
      render: (_, row) => <GrantedCount control={control} index={row.index} />
    },
    {
      label: 'All',
      key: 'selectAll',
      className: 'text-center',
      style: { width: '4rem', textAlign: 'center' },
      render: (_, row) => (
        <div className="d-flex justify-content-center">
          <SelectAllCheckbox
            control={control}
            setValue={setValue}
            index={row.index}
            menuName={row.menuName}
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
      testId="menu-action-permission-table"
    />
  );
};

export default MenuActionListForm;
