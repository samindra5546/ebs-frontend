import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Swal from "sweetalert2";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { deleteConfirmation } from "../../../helper/deleteConfirmation";
import { handleOnErrorValidationMessage } from "../../../helper/validationMessageHandler";
import TablePagination from "../../../admin/Components/Common/TableComponents/TablePagination";
import Loader from "../../../admin/Components/SharedLayouts/Loader";
import TableEmptyMessage from "../../../admin/Components/SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../../admin/Components/SharedLayouts/TableLoaderSkeleton";
import { dateFormatter } from "../../../utils/dateFormatter";

export const GeneralInquiryTable = ({
  allGeneralInquiries,
  allGeneralInquiriesLoading,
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
              Destination
            </th>
            <th scope="col" className="w-25 text-center">
              Leaving from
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
              Status
            </th>
          </tr>
        </thead>
        {allGeneralInquiriesLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allGeneralInquiries?.content ? (
              <TableEmptyMessage />
            ) : (
              allGeneralInquiries?.content?.map((item, index) => {
                const {
                  id,
                  name,
                  inquiryNumber,
                  email,
                  dateOfInquiry,
                  mobileNumber,
                  inquiryLocation,
                  customerLocation,
                  preferredJourneyDate,
                  requirement,
                  nextReminderDate,
                  inquiryStatus,
                } = item;
                return (
                  <tr key={index}>
                    <th className="text-center">
                      {(page - 1) * size + (index + 1)}
                    </th>
                    <td className="text-center">{inquiryNumber}</td>
                    <td className="text-center">
                      <p>{name}</p> <br/>
                      <p>{email}</p>
                    </td>
                    <td className="text-center">{dateOfInquiry}</td>
                    <td className="text-center">{mobileNumber}</td>
                    <td className="text-center">{inquiryLocation}</td>
                    <td className="text-center">{customerLocation}</td>
                    <td className="text-center">{preferredJourneyDate}</td>
                    <td className="text-center">{nextReminderDate ? nextReminderDate : "Not Set yet."}</td>
                    <td className="text-center">{requirement}</td>
                    <td className="text-center">{inquiryStatus === "Reminder" ? "New" : "Pending"}</td>
                    <td className="text-center">{inquiryStatus}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        )}
      </Table>

      <TablePagination
        totalPages={allGeneralInquiries?.totalPages}
        totalRecords={allGeneralInquiries?.totalElements}
      />
    </>
  );
};
