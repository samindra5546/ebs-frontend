import React, { useState } from "react";
import { Table } from "react-bootstrap";
import TablePagination from "../../../admin/Components/Common/TableComponents/TablePagination";
import TableEmptyMessage from "../../../admin/Components/SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../../admin/Components/SharedLayouts/TableLoaderSkeleton";

export const TourPackageInquiryTable = ({
                                            allPackageInquiries,
                                            allPackageInquiriesLoading,
                                            page,
                                            size,
                                            refetch
                                        }) => {
    return (
        <>
            <Table responsive className="primary-table-bordered table-bordered">
                <thead className="thead-primary">
                <tr>
                    <th scope="col" className="text-center" style={{ width: "3%" }}>
                        SL No
                    </th>
                    <th scope="col" className="w-25 text-center">
                        Inquiry ID
                    </th>
                    <th scope="col" className="w-25 text-center">
                        Personal Info
                    </th>
                    <th scope="col" className="w-25 text-center">
                        Date of Inquiry
                    </th>
                    <th scope="col" className="w-25 text-center">
                        Mobile
                    </th>
                    <th scope="col" className="w-25 text-center">
                        Tour Code
                    </th>
                    <th scope="col" className="w-25 text-center">
                        Package Name
                    </th>
                    <th scope="col" className="">
                        Location
                    </th>
                    <th scope="col" className="">
                        Preferred Date
                    </th>
                    <th scope="col" className="">
                        Next Reminder Date
                    </th>
                    <th scope="col" className="text-center">
                        Requirement
                    </th>
                    <th scope="col" className="text-center">
                        Customer Type
                    </th>
                    <th scope="col" className="text-center">
                        Action
                    </th>
                    <th scope="col" className="text-center">
                        Status
                    </th>
                </tr>
                </thead>
                {allPackageInquiriesLoading ? (
                    <TableLoaderSkeleton rowCount={size} />
                ) : (
                    <tbody>
                    {!allPackageInquiries?.content ? (
                        <TableEmptyMessage />
                    ) : (
                        allPackageInquiries?.content?.map((item, index) => {
                            const {
                                id,
                                name,
                                inquiryNumber,
                                email,
                                dateOfInquiry,
                                mobileNumber,
                                tourCode,
                                packageName,
                                inquiryLocation,
                                preferredJourneyDate,
                                nextReminderDate,
                                requirement,
                                inquiryType,
                                inquiryStatus,
                            } = item;
                            return (
                                <tr key={index}>
                                    <th className="text-center">
                                        {(page - 1) * size + (index + 1)}
                                    </th>
                                    <td className="text-center">{inquiryNumber}</td>
                                    <td className="text-center">
                                        <p>{name}</p>
                                        <p style={{color: "#838080"}}>{email}</p>
                                    </td>
                                    <td className="text-center">{dateOfInquiry}</td>
                                    <td className="text-center">{mobileNumber}</td>
                                    <td className="text-center">{tourCode}</td>
                                    <td className="text-center">{packageName}</td>
                                    <td className="text-center">{inquiryLocation}</td>
                                    <td className="text-center">{preferredJourneyDate}</td>
                                    <td className="text-center">{nextReminderDate}</td>
                                    <td className="text-center">{requirement}</td>
                                    <td className="text-center">{inquiryType}</td>
                                    <td className="text-center">
                                        <div className="d-flex flex-row">
                                            <div className="p-1 text-decoration-underline"><a href="#">Tour Booking</a></div>
                                            <div className=""></div>
                                            <div className="p-1 text-decoration-underline"><a href="#">Response</a></div>
                                            <div className="p-1 text-decoration-underline"><a href="#">Decline</a></div>
                                        </div>

                                    </td>
                                    <td className="text-center">{inquiryStatus}</td>
                                </tr>
                            );
                        })
                    )}
                    </tbody>
                )}
            </Table>

            <TablePagination
                totalPages={allPackageInquiries?.totalPages}
                totalRecords={allPackageInquiries?.totalElements}
            />
        </>
    );
};
