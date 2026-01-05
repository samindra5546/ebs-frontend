import React, { Fragment } from 'react';
import { useFieldArray } from 'react-hook-form';
import MenuActionPermissionForm from './MenuActionPermissionForm';

const MenuActionListForm = ({ control = {} }) => {
  const { fields } = useFieldArray({
    control,
    name: 'permissionList',
    keyName: 'fieldId'
  });

  return fields?.map((menu, index) => (
    <Fragment key={menu.fieldId}>
      <MenuActionPermissionForm
        control={control}
        index={index}
        menuName={menu?.menuName}
      />
      <hr className="p-0 m-0 mt-1 mb-2" />
    </Fragment>
  ));
};

export default MenuActionListForm;
