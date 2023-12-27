import React, { Fragment, useState } from 'react';
import TourPageTitle from '../common/TourPageTitle';
import useTourUrlPagination from '../../hooks/useTourUrlPagination';
import GeneralInquiryList from './GeneralInquiryList';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import { Button } from 'react-bootstrap';

export const GeneralInquiry = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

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
              isModalOpen={isModalOpen}
              setIsModalOpen={setIsModalOpen}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
};
