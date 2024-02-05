import React, { Fragment, useState } from 'react';
import GeneralInquiryList from './GeneralInquiryList';
import { Button } from 'react-bootstrap';
import PageTitle from '../../../shared/components/Pagetitle';

export const GeneralInquiry = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <Fragment>
      <PageTitle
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
