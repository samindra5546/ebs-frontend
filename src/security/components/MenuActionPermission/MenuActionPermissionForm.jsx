import React from 'react';
import { useFieldArray, useWatch } from 'react-hook-form';
import CheckBoxInputController from '../../../common/components/FormComponents/CheckBoxInputController';

const MenuActionPermissionForm = ({ control = {}, index }) => {
  const { fields, replace } = useFieldArray({
    control,
    name: `permissionList.${index}.menuActionPermissions`,
    keyName: 'fieldId'
  });

  const menuActionPermissions = useWatch({
    control,
    name: `permissionList.${index}.menuActionPermissions`
  });

  const checkedPermissions = menuActionPermissions?.filter(
    (obj) => obj?.hasPermission
  );

  const isAllChecked =
    menuActionPermissions?.length === checkedPermissions?.length;

  function handleCheckBoxChange(value) {
    const updatedPermissions = menuActionPermissions?.map((obj) => {
      return {
        ...obj,
        hasPermission: value
      };
    });

    replace(updatedPermissions);
  }

  return (
    <div className="row">
      <div className="col-12 d-flex justify-content-end align-items-center gap-3 position-relative">
        <div
          className={`form-check my-0 py-0 position-aboslute top-0`}
          style={{ transform: 'translateY(-45px)' }}>
          <input
            id={`input-${index}`}
            className="form-check-input"
            type="checkbox"
            role="checkbox"
            defaultValue={isAllChecked}
            checked={isAllChecked}
            onChange={(e) => handleCheckBoxChange(e?.target?.checked)}
          />

          <label className="form-check-label ms-3" htmlFor={`input-${index}`}>
            Check All
          </label>
        </div>
      </div>
      {fields.map((menuAction, innerIndex) => {
        return (
          <div
            key={menuAction?.fieldId}
            className="col-xl-3"
            data-route-path={`${menuAction?.apiRoute || '-/-'}`}>
            <CheckBoxInputController
              className="text-break"
              control={control}
              name={`permissionList.${index}.menuActionPermissions.${innerIndex}.hasPermission`}
              activeText={`${menuAction?.name}`}
              defaultValue={menuAction?.hasPermission}
            />
          </div>
        );
      })}
    </div>
  );
};

export default MenuActionPermissionForm;
