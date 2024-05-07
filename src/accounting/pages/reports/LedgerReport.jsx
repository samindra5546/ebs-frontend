import React from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CreateLedgerReport from '../../components/reports/create-ledger-report';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

const { REPORT_TITLE_TXT, LEDGER_TXT } = BREADCRUMB_TEXT.report;

const LedgerReport = () => {
  return (
    <div>
      <PageTitle
        activeMenu={LEDGER_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={LEDGER_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header fs-3">Ledger Report</div>
            <CreateLedgerReport fields={fields} />
          </div>
        </div>
      </div>
    </div>
  );
};

const fields = [
  {
    id: 1,
    type: 'radioGroup',
    name: 'dateFilter',
    title: 'Date Filter',
    dataLabel: 'label',
    dataValue: 'value',
    options: [
      {
        value: 'vd',
        label: 'Value Date'
      },
      {
        value: 'td',
        label: 'Transaction Date'
      }
    ]
  },

  {
    id: 2,
    dataLabel: 'label',
    dataValue: 'value',
    type: 'radioGroup',
    name: 'glType',
    title: 'GLType',
    options: [
      {
        value: 'p',
        label: 'Parent Gl'
      },
      {
        value: 'c',
        label: 'Subsidiary Gl'
      }
    ]
  },

  {
    id: 3,
    name: 'GlDetails',
    title: 'GL Details',
    options: [
      {
        label: 'Account Number',
        name: 'accountNumber',
        placeholder: 'Enter Account Number',
        type: 'autocomplete',
        inputDisable: true,
        dataLabel: 'accountNo',
        dataValue: 'accountNo',
        required: true,
        onPasteAutoFill: true
      },
      {
        label: 'Account Name',
        name: 'accountName',
        type: 'text',
        disabled: true
        // placeholder: "Subsidary GL Name",
      }
    ]
  },

  {
    id: 4,
    name: 'DateRange',
    title: 'Date Range',
    options: [
      {
        label: 'From Date',
        name: 'fromDate',
        type: 'date',
        placeholder: 'Select From Date'
        // required: true,
      },
      {
        label: 'To Date',
        name: 'toDate',
        type: 'date',
        placeholder: 'Select To Date'
      }
    ]
  }
];

export default LedgerReport;
