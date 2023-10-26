import React, { Fragment, useRef, useState } from "react";
import PageTitle from "../../../admin/Components/SharedLayouts/PageTitle";
import TableSearchBar from "../../../admin/Components/Common/TableComponents/TableSearchBar";
import useUrlPagination from "../../../hooks/useUrlPagination";
import {TourPackageInquiryTable} from "./TourPackageInquiryTable";
import {useTourQuery} from "../../tour-api/tourQueryClient";
import {useLocation} from "react-router-dom";

export const TourPackageInquiry = () => {
    const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
        useUrlPagination();

    let search = useLocation().search;
    let paramHajj = new URLSearchParams(search).get('isHajjUmrahPackage');
    console.log(paramHajj)
    if(paramHajj == null){
        paramHajj = 'false';
    }
    const [isHajjUmrahPackage, setIsHajjUmrahPackage] = useState(paramHajj);
    const {
        data: packageInquiries,
        isLoading: allPackageInquiriesLoading,
        refetch: refetch,
    } = useTourQuery(
        ['tour_inquiry_list' + isHajjUmrahPackage,searchParam, page, size],
        `/tourInquiries/getAllInquiriesByInquiryFor?page=${page}&size=${size}&isUmrah=${isHajjUmrahPackage}`,
        {
            onSuccess: ({ data = {} }) => {
                rollbackPageByRecords(data?.totalRecords);
            },
        },
    );

    const handleRadioChange = (e) => {
        setIsHajjUmrahPackage(e.target.value);
        const url = new URL(window.location.href)
        url.searchParams.set('isHajjUmrahPackage', e.target.value)
        window.history.pushState({ path: url.href }, '', url.href)
    }

    return (
        <Fragment>
            <PageTitle
                activeMenu={isHajjUmrahPackage === 'false' ? `Tour Package Inquiry` : `Hajj Package Inquiry`}
                motherMenu="Dashboard"
                pageContent={isHajjUmrahPackage === 'false' ? `Tour Package Inquiry` : `Hajj Package Inquiry`}
            />
            <div className="d-flex justify-content-end">
            </div>
            <div className="row">
                <div className="col-lg-12">
                    <div className="card">
                        <div className="card-header d-flex justify-content-between gap-2">
                            <h1 className="fw-bold" style={{color: '#362465'}}>{isHajjUmrahPackage === 'false' ? `Tour Package Inquiry` : `Hajj Package Inquiry`}</h1>
                            <TableSearchBar />
                        </div>
                        <div className="card-body">
                            <div className="mb-2">
                                <input
                                    id="tour"
                                    className="mt-2"
                                    type="radio"
                                    name="isHajjOrUmrah"
                                    value="false"
                                    onChange={handleRadioChange}
                                    checked={isHajjUmrahPackage === 'false'}
                                    style={{ height: '20px', width: '20px' }}
                                />
                                <label htmlFor="tour" className="ms-2 me-3">
                                    <span style={{ fontSize: '18px' }}>Tour Package</span>
                                </label>

                                <input
                                    id="hajj"
                                    className="mt-2"
                                    type="radio"
                                    name="isHajjOrUmrah"
                                    value="true"
                                    onChange={handleRadioChange}
                                    checked={isHajjUmrahPackage === 'true'}
                                    style={{ height: '20px', width: '20px' }}
                                />
                                <label htmlFor="hajj" className="ms-2">
                                    <span  style={{ fontSize: '18px' }}>Hajj Package</span>
                                </label>
                            </div>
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
