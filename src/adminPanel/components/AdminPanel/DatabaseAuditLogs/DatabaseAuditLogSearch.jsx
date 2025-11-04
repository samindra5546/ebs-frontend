import { useQuery } from '@tanstack/react-query';
import * as yup from 'yup';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import useValidatedForm from '../../../../common/hooks/useValidatedForm';
import { handleOnErrorValidationMessage } from '../../../../flight/helpers/validationMessageHandler';

const DatabaseAuditLogSearch = ({
  handleSearchSubmit = () => {},
  isLoading = false
}) => {
  const {
    data: { data: tableNameOptions } = {},
    isLoading: isTableNameOptionsLoading
  } = useQuery(['/api/AuditLog/GetDropdownForTableName']);

  const { data: { data: userOptions } = {}, isLoading: isUserOptionsLoading } =
    useQuery(['/api/CommonDropdown/GetDropdownForAllUsers'], {
      onError: (error) => handleOnErrorValidationMessage(error)
    });

  const searchSchema = yup
    .object()
    .shape({
      TableName: yup.string().trim().required('Table name required'),
      TablePrimaryKey: yup
        .number()
        .transform((p, o) => (o === '' ? null : p))
        .positive('Must be greater than 0')
        .notRequired()
    })
    .required();

  const { control, handleSubmit, watch, reset } =
    useValidatedForm(searchSchema);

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
        options: userOptions,
        isLoading: isUserOptionsLoading
      }
    },
    {
      name: 'TablePrimaryKey',
      label: 'Primary Key',
      inputProps: {
        type: 'number'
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
