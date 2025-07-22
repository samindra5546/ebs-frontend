import { useQuery } from '@tanstack/react-query';
import React from 'react';
import * as yup from 'yup';
import DatePickerController from './DatePickerController';
// import DatePickerController from '../../../../accounting/components/common/AccDatePickerController';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import useValidatedForm from '../../../../common/hooks/useValidatedForm';

const DatabaseAuditLogSearch = ({
  handleSearchSubmit = () => {},
  isLoading = false
}) => {

  const { data: { data: userOptions } = {}, isLoading: isUserOptionsLoading } =
    useQuery(['/api/User/DropdownForUsers']);

    const { data: { data: dataSources } = {}, isLoading: isDataSourceOptionsLoading } =
    useQuery(['api/CommonDropdown/GetDropdownForDataSources']);  

    const searchSchema = yup.object().shape({
      TableName: yup.string().trim().notRequired(),
      TablePrimaryKey: yup
        .number()
        .transform((p, o) => (o === '' ? null : p))
        .positive('Must be greater than 0')
        .notRequired()
    });

  const { control, handleSubmit, watch, reset } =
    useValidatedForm(searchSchema);

  const onFormSubmit = (data) => {
    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');
     console.log(data);
    handleSearchSubmit(searchQuery);
  };

  const onFormReset = () => {
    reset();
    handleSearchSubmit('');
  };

  const formInputs = [
    {
      name: 'FromDate',
      controller: DatePickerController,
      inputProps: {
        max: new Date()
      }
    },
    {
      name: 'ToDate',
      controller: DatePickerController,
      inputProps: {
        min: watch('FromDate', null),
        max: new Date()
      }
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
        options: userOptions?.map(user => ({
          ...user,
          name: `${user.code}`,
        })) ?? [],
        isLoading: isUserOptionsLoading,
      }
    },
    {
      name: 'DataSource',
      label: 'Data Source',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: dataSources ?? [],
        isLoading: isDataSourceOptionsLoading,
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
