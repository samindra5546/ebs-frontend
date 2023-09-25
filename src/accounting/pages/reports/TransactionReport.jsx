import React from 'react'
import CreateTransactionReport from '../../components/reports/create-transactions-report'

function TransactionReport() {
  // console.log(errors, 'errors')

  return (
    <div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header fs-3">Transaction Report</div>
            <CreateTransactionReport fields={fields} />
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
    name: 'postingStatus',
    title: 'posting Status',
    dataLabel: 'label',
    dataValue: 'value',
    options: [
      {
        value: '1',
        label: 'Posting Voucher',
      },
      {
        value: '2',
        label: 'Unposted Voucher',
      },
      {
        value: '3',
        label: 'Both',
      },
      {
        value: '',
        label: 'None',
      },
    ],
  },

  {
    id: 2,
    dataLabel: 'label',
    dataValue: 'value',
    type: 'checkboxGroup',
    name: 'Option',
    title: 'Option',
    options: [
      {
        value: '',
        label: 'Posting Voucher',
      },
    ],
  },

  {
    id: 3,
    dataLabel: 'label',
    dataValue: 'value',
    type: 'radioGroup',
    name: 'postingType',
    title: 'posting Type',
    options: [
      {
        value: '4',
        label: 'Both',
      },
      {
        value: '5',
        label: 'Manual Posted',
      },
      {
        value: '6',
        label: 'Auto Posted',
      },
      {
        value: '',
        label: 'None',
      },
    ],
  },

  {
    id: 4,
    label: 'Entry User',
    name: 'EntryUser',
    title: 'Entry User',
    type: 'dropdown',
    placeholder: 'Select user',
    dataLabel: 'label',
    dataValue: 'value',
    options: [
      {
        label: 'name',
        value: 'id',
      },
    ],
  },
  {
    id: 5,
    name: 'TXNBase',
    title: 'Txn Base',
    options: [
      {
        label: 'Subsidary GL Code',
        name: 'subsidaryGlCode',
        type: 'text',
        placeholder: 'Enter Subsidary GL Code',
        required: true,
      },
      {
        label: 'Subsidary GL Name',
        name: 'SubsidaryGLName',
        type: 'text',
        placeholder: 'Subsidary GL Name',
        disabled: true,
      },
      {
        label: 'Transaction No From',
        name: 'TransactionNoFrom',
        type: 'text',
        placeholder: 'Enter Transaction No From',
        required: true,
      },
      {
        label: 'Transaction No To',
        name: 'TransactionNoTo',
        type: 'text',
        placeholder: 'Transaction No To',
        required: true,
      },
    ],
  },

  {
    id: 6,
    name: 'DateFilter',
    title: 'Date Filter',
    options: [
      {
        label: 'From',
        name: 'From',
        type: 'date',
        placeholder: 'Select To Date',
      },
      {
        label: 'To',
        name: 'To',
        type: 'date',
        placeholder: 'Select To Date',
      },
    ],
    radiogroup: {
      name: 'radio',
      type: 'radioGroup',
      dataLabel: 'label',
      dataValue: 'value',
      options: [
        {
          value: '7',
          label: 'value Date',
        },
        {
          value: '8',
          label: 'Transaction Date',
        },
        {
          value: '',
          label: 'None',
        },
      ],
    },
  },
]

export default TransactionReport
