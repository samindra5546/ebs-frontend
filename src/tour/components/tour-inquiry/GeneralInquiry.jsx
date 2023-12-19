import React, { Fragment, useState } from 'react';
import TourPageTitle from '../common/TourPageTitle';
import useTourUrlPagination from '../../hooks/useTourUrlPagination';
import GeneralInquiryList from './GeneralInquiryList';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import { Button } from 'react-bootstrap';

export const GeneralInquiry = () => {
  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useTourUrlPagination();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    data: generalInquiries,
    isLoading: generalInquiriesLoading,
    refetch: generalInquiryRefetch
  } = useTourQuery(
    [`general-inquiry`, page, size],
    // `/tourInquiries?page=${page}&size=${size}`,
    `/tourInquiries?page=${1}&size=${1000}`,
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
      <div className="d-flex justify-content-end mb-4">
        <Button
          variant="outline-secondary"
          type="button"
          onClick={() => setIsModalOpen(true)}>
          <i className="fa fa-filter"></i>
        </Button>
      </div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <GeneralInquiryList
              allGeneralInquiries={generalInquiries}
              refetch={generalInquiryRefetch}
              allGeneralInquiriesLoading={generalInquiriesLoading}
              isModalOpen={isModalOpen}
              setIsModalOpen={setIsModalOpen}
              // page={page}
              // size={size}
              // setPage={setPage}
              // setSize={setSize}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
};
