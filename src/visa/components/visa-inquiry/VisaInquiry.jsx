import React, { Fragment } from 'react';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import useTourUrlPagination from '../../../tour/hooks/useTourUrlPagination';
import VisaInquiryList from "./VisaInquiryList";
import { useTourQuery } from '../../../tour/tour-api/tourQueryClient';

export const VisaInquiry = () => {
    const { page, size, setPage, setSize, rollbackPageByRecords } =
        useTourUrlPagination();

    const {
        data: visaInquiries,
        isLoading: visaInquiriesLoading,
        refetch: visaInquiryRefetch
    } = useTourQuery(
        [`visa-inquiry`, page, size],
        `/visaInquiry?page=${page}&size=${size}`,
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
                activeMenu="Visa Inquiries"
                motherMenu="Visa"
                pageContent="Visa Inquiries"
            />
            <div className="d-flex justify-content-end"></div>
            <div className="row">
                <div className="col-lg-12">
                    <div className="card">
                        <div className="card-header d-flex justify-content-between gap-2">
                            <h4 className="card-title">Visa Inquiries List</h4>
                        </div>
                        <div className="card-body">
                            <VisaInquiryList
                                allVisaInquiries={visaInquiries}
                                allGeneralInquiriesLoading={visaInquiriesLoading}
                                // page={page}
                                // size={size}
                                // setPage={setPage}
                                // setSize={setSize}
                                refetch={visaInquiryRefetch}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </Fragment>
    );
};

