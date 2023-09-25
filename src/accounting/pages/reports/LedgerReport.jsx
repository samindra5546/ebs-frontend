import React from 'react'
import CreateLedgerReport from '../../components/reports/create-ledger-report'

const LedgerReport = () => {
  return (
    <div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header fs-3">Ledger Report</div>
            <CreateLedgerReport fields={fields} />
          </div>
        </div>
      </div>
    </div>
  )
}

const fields = [
  {
    id: 1,
    type: 'radioGroup',
    name: 'Account',
    title: 'Account',
    dataLabel: 'label',
    dataValue: 'value',
    options: [
      {
        value: '1',
        label: 'Single Account',
      },
      {
        value: '2',
        label: 'Multiple Account',
      },
      {
        value: '',
        label: 'None',
      },
    ],
  },

  {
    id: 2,
    type: 'radioGroup',
    name: 'DateFilter',
    title: 'Date Filter',
    dataLabel: 'label',
    dataValue: 'value',
    options: [
      {
        value: '3',
        label: 'value Date',
      },
      {
        value: '4',
        label: 'Transaction Date',
      },
      {
        value: '',
        label: 'None',
      },
    ],
  },

  {
    id: 3,
    dataLabel: 'label',
    dataValue: 'value',
    type: 'radioGroup',
    name: 'GLType',
    title: 'GLType',
    options: [
      {
        value: '6',
        label: 'Parent Gl',
      },
      {
        value: '7',
        label: 'Subsiriary Gl',
      },
      {
        value: '',
        label: 'None',
      },
    ],
  },

  {
    id: 4,
    dataLabel: 'label',
    dataValue: 'value',
    type: 'radioGroup',
    name: 'ReportType',
    title: 'Report Type',
    options: [
      {
        value: '8',
        label: 'Summary',
      },
      {
        value: '9',
        label: 'Details',
      },
      {
        value: '',
        label: 'None',
      },
    ],
  },

  {
    id: 5,
    name: 'GlDetails',
    title: 'GL Details',
    options: [
      {
        label: 'GL Code',
        name: 'GlCode',
        type: 'text',
        placeholder: 'Enter Subsidary GL Code',
        required: true,
      },
      {
        label: 'GL Name',
        name: 'GLName',
        type: 'text',
        placeholder: 'Subsidary GL Name',
      },
      {
        label: 'From Account No',
        name: 'FromAccount',
        type: 'text',
        placeholder: 'Enter From Account No',
        required: true,
      },
      {
        label: 'To Account No',
        name: 'ToAccount',
        type: 'text',
        placeholder: 'Transaction No To',
        required: true,
      },
    ],
  },

  {
    id: 6,
    name: 'DateRange',
    title: 'Date Range',
    options: [
      {
        label: 'From Date',
        name: 'From',
        type: 'date',
        placeholder: 'Select From Date',
        // required: true,
      },
      {
        label: 'To Date',
        name: 'To',
        type: 'date',
        placeholder: 'Select To Date',
      },
    ],
  },
]

export default LedgerReport
