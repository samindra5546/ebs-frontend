import React, { Fragment } from 'react';
import { GeneralInquiryTable } from './GeneralInquiryTable';
import TourPageTitle from '../common/TourPageTitle';
import useTourUrlPagination from '../../hooks/useTourUrlPagination';
import GeneralInquiryList from './GeneralInquiryList';
import { useTourQuery } from '../../tour-api/tourQueryClient';

export const GeneralInquiry = () => {
  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useTourUrlPagination();

  const {
    data: generalInquiries,
    isLoading: generalInquiriesLoading,
    refetch: generalInquiryRefetch
  } = useTourQuery(
    [`general-inquiry`, page, size],
    `/tourInquiries?page=${page}&size=${size}`,
    // `/tourInquiries?page=${1}&size=${1000}`,
    {
      onSuccess: (data) => {
        rollbackPageByRecords(data?.content);
      }
    }
  );
  return (
    <Fragment>
      <TourPageTitle
        activeMenu="General Inquiries"
        motherMenu="Tour Inquiry"
        pageContent="General Inquiries"
      />
      <div className="d-flex justify-content-end"></div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">General Inquiries List</h4>
            </div>
            <div className="card-body">
              <GeneralInquiryTable
                allGeneralInquiries={generalInquiries}
                allGeneralInquiriesLoading={generalInquiriesLoading}
                page={page}
                size={size}
                setPage={setPage}
                setSize={setSize}
                refetch={generalInquiryRefetch}
              />
            </div>
            <div className="card-body">
              <GeneralInquiryList
                allGeneralInquiries={generalInquiries}
                allGeneralInquiriesLoading={generalInquiriesLoading}
                // page={page}
                // size={size}
                // setPage={setPage}
                // setSize={setSize}
                refetch={generalInquiryRefetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

