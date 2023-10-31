import React, {useEffect, useState} from "react";
import { Table } from "react-bootstrap";
import TablePagination from "../../../admin/Components/Common/TableComponents/TablePagination";
import TableEmptyMessage from "../../../admin/Components/SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../../admin/Components/SharedLayouts/TableLoaderSkeleton";
import moment from "moment/moment";
import {useNavigate} from "react-router-dom";
import {useTourPatch} from "../../tour-api/tourQueryClient";
import Swal from "sweetalert2";
import {declineConfirmation} from "../../../helper/declineConfirmation";
import Loader from "../../../admin/Components/SharedLayouts/Loader";

export const TourPackageInquiryTable = ({
                                            allPackageInquiries,
                                            allPackageInquiriesLoading,
                                            page,
                                            size,
                                            refetch
                                        }) => {
    const navigate = useNavigate();
    const [tourPackageInquiryId, setTourPackageInquiryId] = useState(null)
    const { mutate: tourPackageInquiryDeclineMutate, isLoading: tourPackageInquiryDeclineLoading } = useTourPatch(`tourInquiries/decline/${tourPackageInquiryId}`, {
        onSuccess: () => {
            Swal.fire('Declined!', `Tour Package Inquiry has been declined.`, 'success')
            refetch()
            setTourPackageInquiryId(null)
        }
    })
    const tourPackageInquiryDeclineHandler = (tourInquiryId) => {
        console.log(tourInquiryId)
        if (tourInquiryId) {
            declineConfirmation().then((result) => {
                if (result.isConfirmed) {
                    setTourPackageInquiryId(tourInquiryId)
                    tourPackageInquiryDeclineMutate()
                }
            })
        }
    }

    useEffect(() => {
        refetch();
    }, []);

    const bookingButtonHandler = (tourInquiryId) => {
        navigate(`/package-booking`,
            {
                state: {
                    tourPackageInquiryId: tourInquiryId
                }
            });
    }
    const responseButtonHandler = (rowData) => {
        navigate('/inquiry-response',
            {
                state: {
                    selectedData: rowData.tourInquiryId,
                    selectedinquiryNumber: rowData.inquiryNumber
                }
            });
    }

    const status = {
        NEW: 'Pending',
        LEAD_GENERATED: 'Reminder',
        BOOKED: 'Booked'
    }

    const formatDate = (date) => {
        let formatStyle = "DD-MM-YYYY";
        return date ? moment(date).format(formatStyle) : null;
    }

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
                                tourInquiryId,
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
                                        <p style={{marginBottom: 0,lineHeight: '22px'}}>{name}</p>
                                        <p style={{color: "#838080",marginBottom: 0}}>{email}</p>
                                    </td>
                                    <td className="text-center">{dateOfInquiry}</td>
                                    <td className="text-center">{mobileNumber}</td>
                                    <td className="text-center">{tourCode}</td>
                                    <td className="text-center">{packageName}</td>
                                    <td className="text-center">{inquiryLocation}</td>
                                    <td className="text-center">{preferredJourneyDate}</td>
                                    <td className="text-center">{formatDate(nextReminderDate)}</td>
                                    <td className="text-center">{requirement}</td>
                                    <td className="text-center">{inquiryStatus === 'NEW' ? 'New' : 'Lead'}</td>
                                    <td className="text-center">
                                        {Boolean(tourPackageInquiryDeclineLoading && tourPackageInquiryId === tourInquiryId) ? (
                                            <Loader roleDeleteLoading />
                                        ) : (
                                            <>
                                                <button className="btn btn-success shadow sharp m-1"
                                                        disabled={inquiryStatus === 'Declined'}
                                                        onClick={() => bookingButtonHandler(item?.tourInquiryId)}>
                                                    Tour Booking
                                                </button>
                                                <button
                                                    className="btn btn-info shadow sharp m-1"
                                                    //  disabled={inquiryStatus === 'Declined'}
                                                    onClick={() => responseButtonHandler(item)}>
                                                    Response
                                                </button>
                                                <button
                                                    className="btn btn-danger shadow sharp"
                                                    disabled={inquiryStatus === 'Declined'}
                                                    onClick={() => {
                                                        tourPackageInquiryDeclineHandler(tourInquiryId)
                                                    }}>
                                                    Decline
                                                </button>
                                            </>
                                        )}

                                    </td>
                                    <td className="text-center">{status[inquiryStatus]}</td>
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
