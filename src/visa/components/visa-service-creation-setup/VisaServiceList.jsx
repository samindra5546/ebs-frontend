import React, { Fragment } from 'react';
import { useVisaQuery } from '../../visa-api/visaQueryClient';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import { CustomTourTableClient } from '../../../tour/components/common/CustomTourTableClient';
import { createColumnHelper } from '@tanstack/react-table';
import { useNavigate } from 'react-router-dom';

const VisaServiceList = () => {
  const columnHelper = createColumnHelper();
  const navigate = useNavigate();

  const {
    data: countryWiseVisaServiceList,
    isLoading: generalInquiriesLoading,
    refetch: generalInquiryRefetch
  } = useVisaQuery(
    [`general-inquiry`],
    // `/tourInquiries?page=${page}&size=${size}`,
    `countryWiseVisaService?pageNumber=1&pageSize=1000`,
    {
      onSuccess: (data) => {
        // rollbackPageByRecords(data?.content);
      }
    }
  );

  const VisaServiceColumns = [
    columnHelper.accessor('visaServiceName', {
      header: () => <span>Visa Service Name</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    }),
    columnHelper.accessor('visaCountry', {
      header: () => <span>Country Name</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    }),
    columnHelper.accessor('visaMode', {
      header: () => <span>Visa Mode</span>
    }),
    columnHelper.accessor('visaType', {
      header: () => <span>Visa Type</span>,
      cell: (props) => <>{props.getValue()}</>
    }),
    columnHelper.accessor('visaEntryType', {
      header: () => <span>Entry Type</span>,
      cell: (props) => <>{props.getValue()}</>
    }),
    columnHelper.accessor('validity', {
      header: () => <span>Validity</span>,
      cell: (props) => <>{props.getValue()}</>
    }),
    columnHelper.accessor('maxStay', {
      header: () => <span>Maximum Stay</span>,
      cell: (props) => <>{props.getValue()}</>
    }),
    columnHelper.accessor('processingTime', {
      header: () => <span>Processing Time</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    }),
    columnHelper.accessor('visaFeePerPerson', {
      header: () => <span>Visa Fee</span>,
      cell: (props) => <>{props.getValue()}</>
    }),
    columnHelper.accessor('serviceChargePerPerson', {
      header: () => <span>Service Charge</span>,
      cell: (props) => <>{props.getValue()}</>
    }),
    columnHelper.accessor('salesChannel', {
      header: () => <span>Sales Channel</span>,
      cell: (props) => <>{props.getValue()}</>
    }),
    columnHelper.accessor('isActive', {
      header: () => <span>Status</span>,
      cell: (props) => (
        <>
          {props.getValue() ? (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-success me-1"></i> Active
            </div>
          ) : (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-danger me-1"></i> Inactive
            </div>
          )}
        </>
      )
    })
    // // columnHelper.accessor('id', {
    //   header: () => <span>Action</span>,
    //   cell: packageTagActionFn
    // })
  ];

  console.log({ countryWiseVisaServiceList });

  return (
    <Fragment>
      <TourPageTitle
        activeMenu={'Country Wise Visa Service List'}
        motherMenu="Visa Service"
        pageContent={'Visa Service List : Visa Service'}
      />

      <div className="d-flex justify-content-end mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/visa/visa-service/create')}>
          {'Create'}
        </button>
      </div>

      <CustomTourTableClient
        columns={VisaServiceColumns}
        data={countryWiseVisaServiceList?.content}
        title="Country Wise Visa Service List"
      />
    </Fragment>
  );
};

export default VisaServiceList;
