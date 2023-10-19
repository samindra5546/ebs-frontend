import React, { Fragment, useRef, useState } from "react";
import PageTitle from "../../../admin/Components/SharedLayouts/PageTitle";
import TableSearchBar from "../../../admin/Components/Common/TableComponents/TableSearchBar";
import useUrlPagination from "../../../hooks/useUrlPagination";
import {TourPackageInquiryTable} from "./TourPackageInquiryTable";
import {useTourQuery} from "../../tour-api/tourQueryClient";

export const TourPackageInquiry = () => {

    const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
        useUrlPagination();
    const {
        data: packageInquiries,
        isLoading: allPackageInquiriesLoading,
        refetch: refetch,
    } = useTourQuery(
        ['tour_inquiry_list',searchParam, page, size],
        `/tourInquiries/getAllTourInquiry?page=${page}&size=${size}`,

        {
            onSuccess: ({ data = {} }) => {
                rollbackPageByRecords(data?.totalRecords);
            },
        },
    );

    return (
        <Fragment>
            <PageTitle
                activeMenu="Tour Package Inquiry"
                motherMenu="Tour Configuration"
                pageContent="Tour Package Inquiry"
            />
            <div className="d-flex justify-content-end">
            </div>
            <div className="row">
                <div className="col-lg-12">
                    <div className="card">
                        <div className="card-header d-flex justify-content-between gap-2">
                            <h4 className="card-title">Tour Package Inquiries List</h4>
                            <TableSearchBar />
                        </div>
                        <div className="card-body">
                            <TourPackageInquiryTable
                                allPackageInquiries={packageInquiries}
                                allPackageInquiriesLoading={allPackageInquiriesLoading}
                                refetch={refetch}
                                page={page}
                                size={size}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </Fragment>
    );
};
