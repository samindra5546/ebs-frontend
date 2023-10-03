import React from 'react'
import CreateTrailbalanceReport from '../../components/reports/create-trailbalance-report'

const TrailBalanceReport = () => {
  return (
    <div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header fs-3">TrialBalanceReport</div>
            <CreateTrailbalanceReport fields={fields} />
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
    name: 'accType',
    title: 'Account Type Details',
    dataLabel: 'label',
    dataValue: 'value',
    options: [
      {
        value: '1',
        label: 'Parent Gl',
      },
      {
        value: '2',
        label: 'Subsiriary Gl',
      },
      {
        value: '0',
        label: 'Both',
      },
      
    ],
  },

  {
    id: 2,
    type: 'radioGroup',
    name: 'dateFilter',
    title: 'Date Filter',
    dataLabel: 'label',
    dataValue: 'value',
    options: [
      {
        value: '1',
        label: 'value Date',
      },
      {
        value: '2',
        label: 'Transaction Date',
      },
      {
        value: '0',
        label: 'Both',
      },
    ],
  },

  {
    id: 3,
    type: 'radioGroup',
    name: 'reportType',
    title: 'Report Type',
    dataLabel: 'label',
    dataValue: 'value',
    options: [
      {
        value: '1',
        label: 'Trail Balance Summary',
      },
      {
        value: '2',
        label: 'Trail Balance Details',
      },
      {
        value: '0',
        label: 'Both',
      },
    ],
  },



  {
    id: 4,
    name: 'Others',
    title: 'Others',
    options: [
      {
        type: 'checkbox',
        name: 'isIgnoreZero',
        text:'Ignore Zero Balance',
      },
      {
        type: 'checkbox',
        name: 'isIgnoreYear',
        text:'Ignore Year Closing',
      },
    ],
  },
  {
    id: 5,
    name: 'BranchSelection',
    title: 'Branch Selection',
    options: [
      {
        label: 'Branch Code',
        name: 'BranchCode',
        type: 'text',
        placeholder: 'Enter Branch Code',
        required: true,
      },
      {
        label: 'Branch Name',
        name: 'BranchName',
        type: 'text',
        placeholder: 'Enter Branch Name',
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

export default TrailBalanceReport
