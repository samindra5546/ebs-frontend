import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useForm } from 'react-hook-form';
import DatePickerController from '../../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../common/components/FormComponents/SimpleFormBuilder';

const DatabaseAuditLogSearch = ({
  handleSearchSubmit = () => {},
  isLoading = false
}) => {
  const {
    data: { data: tableNameOptions } = {},
    isLoading: isTableNameOptionsLoading
  } = useQuery(['/api/AuditLog/GetDropdownForTableName']);

  const { data: { data: userOptions } = {}, isLoading: isUserOptionsLoading } =
    useQuery(['/api/CommonDropdown/GetDropdownForAllUsers']);

  const { control, handleSubmit, reset } = useForm();

  const onFormSubmit = (data) => {
    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    handleSearchSubmit(searchQuery);
  };

  const onFormReset = () => {
    reset();
    handleSearchSubmit('');
  };

  const formInputs = [
    {
      name: 'TableName',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: tableNameOptions,
        isLoading: isTableNameOptionsLoading,
        valueKey: 'name'
      }
    },
    {
      name: 'FromDate',
      controller: DatePickerController
    },
    {
      name: 'ToDate',
      controller: DatePickerController
    },
    {
      name: 'AuditAction',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: ['Insert', 'Update', 'Delete'].map((action) => ({
          id: action,
          name: action
        }))
      }
    },
    {
      name: 'UserId',
      label: 'Audit User',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: userOptions,
        isLoading: isUserOptionsLoading
      }
    }
  ];

  return (
    <form onSubmit={handleSubmit(onFormSubmit)}>
      <SimpleFormBuilder
        isSingleColumn
        control={control}
        formInputs={formInputs}
      />
      <SimpleFormActions
        isSingleColumn
        saveText="Search"
        onFormReset={onFormReset}
        isLoading={isLoading}
      />
    </form>
  );
};

export default DatabaseAuditLogSearch;
