import React from 'react';
import { useForm } from 'react-hook-form';
import ReactSelectInputController from '../../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../common/components/FormComponents/SimpleFormBuilder';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const TransactionLogSearchForm = ({
  setSearchQuery = () => {},
  isLoading = false
}) => {
  const { control, handleSubmit, reset } = useForm();

  const onFormSubmit = (data) => {
    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    setSearchQuery(searchQuery);
  };

  const onFormReset = () => {
    reset();
    setSearchQuery('');
  };

  const formInputs = [
    {
      name: 'uniqueTransId',
      label: 'Unique Transaction ID',
      required: true,
      inputProps: {
        placeholder: 'Enter Unique Transaction ID'
      }
    },
    {
      name: 'logType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: [
          'Search',
          'RePrice',
          'Book',
          'Ticket',
          'FareRules',
          'ImportPnr',
          'Cancel',
          'Auth'
        ].map((type) => ({
          id: type,
          name: convertToTitleCase(type)
        }))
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

export default TransactionLogSearchForm;
