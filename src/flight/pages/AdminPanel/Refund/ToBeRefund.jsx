import React from 'react';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import FilterFormBuilder from '../../../../common/components/FormComponents/FilterFormBuilder';
import PageTitle from '../../../components/SharedLayouts/PageTitle';

const ToBeRefund = () => {
  const searchFields = [
    {
      label: 'From Date',
      name: 'fromDate',
      required: true,
      controller: DatePickerController
    },
    {
      label: 'To Date',
      name: 'toDate',
      required: true,
      controller: DatePickerController
    }
  ];

  return (
    <>
      <PageTitle activeMenu="To Be Refund" motherMenu="Refund" />

      <div className="card">
        <div className="card-header d-block">
          <h4 className="card-title">To be Refund List</h4>
          <FilterFormBuilder
            show
            searchFields={searchFields}
            filterButtonText="Search"
          />
        </div>
        <div className="card-body"></div>
      </div>
    </>
  );
};

export default ToBeRefund;
