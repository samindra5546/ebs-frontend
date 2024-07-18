import { Table } from 'react-bootstrap';
import { useFieldArray, useWatch } from 'react-hook-form';
import CheckBoxInputController from '../../../../common/components/FormComponents/CheckBoxInputController';

export default function PushNotificationPermissionListForm({ control }) {
  const { fields, replace } = useFieldArray({
    control,
    name: 'permissionList',
    keyName: 'fieldId'
  });

  const allPermission = useWatch({
    control,
    name: 'permissionList'
  });

  const activePermission = allPermission?.filter(
    (permission) => permission?.isActive
  );

  const isAllChecked = allPermission?.length === activePermission?.length;

  function handleCheckBoxChange(value) {
    const updatedPermissions = allPermission?.map((permission) => {
      return {
        ...permission,
        isActive: value
      };
    });

    replace(updatedPermissions);
  }

  return (
    <Table responsive className="primary-table-bordered table-bordered">
      <thead className="thead-primary">
        <tr>
          <th scope="col" className="text-center" style={{ width: '5%' }}>
            SL
          </th>
          <th scope="col" className="w-50">
            User Name
          </th>
          <th scope="col" className="w-50">
            User Email
          </th>
          <th scope="col" className="text-center">
            <div className={`form-check my-0 py-0`}>
              <input
                id={'check-status'}
                className="form-check-input border"
                type="checkbox"
                role="checkbox"
                defaultValue={isAllChecked}
                checked={isAllChecked}
                onChange={(e) => handleCheckBoxChange(e?.target?.checked)}
              />

              <label
                className="form-check-label ms-3 fw-medium"
                htmlFor={'check-status'}>
                Check All Active
              </label>
            </div>
          </th>
        </tr>
      </thead>

      <tbody>
        {fields.map((permission, index) => {
          return (
            <tr key={permission.fieldId}>
              <th className="text-center">{index + 1}</th>
              <td>{permission?.userName}</td>
              <td>{permission?.email}</td>
              <td>
                <CheckBoxInputController
                  className="text-break"
                  control={control}
                  name={`permissionList.${index}.isActive`}
                  activeText={'Is Active'}
                  defaultValue={permission?.isActive}
                />
              </td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
}
