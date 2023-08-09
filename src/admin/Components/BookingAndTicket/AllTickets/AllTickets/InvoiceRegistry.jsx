import React, { useState } from "react";
import { Table } from "react-bootstrap";
import TableLoaderSkeleton from "../../../SharedLayouts/TableLoaderSkeleton";
import TableEmptyMessage from "../../../SharedLayouts/TableEmptyMessage";
import moment from "moment";
import { Link } from "react-router-dom";

const allInvoices = {
  data: {
    data: [
      {
        id: 1,
        generatedOn: "2021-09-01T22:00:00",
        generatedBy: "Sayem",
        invoiceNumber: "FT1234",
        costComponent: "Ticket Issue",
        remarks: "N/A",
        invoiceAmount: "25,500",
        paymentStatus: "Paid",
        paidOn: "2021-09-01T13:00:00",
        trxId: "9F34K43B98",
        pgw: "Brac",
      },
      {
        id: 2,
        generatedOn: "2021-09-01T20:00:00",
        generatedBy: "Sayem",
        invoiceNumber: "FT1234",
        costComponent: "Ticket Issue",
        remarks: "N/A",
        invoiceAmount: "25,500",
        paymentStatus: "Paid",
        paidOn: "2021-09-01T21:00:00",
        trxId: "9F34K43B98",
        pgw: "Brac",
      },
    ],
  },
};

const InvoiceRegistry = ({ allInvoicesLoading }) => {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  return (
    <div className="col-lg-12">
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Invoice Registry</h4>
        </div>
        <div className="card-body">
          <div className=" d-flex justify-content-evenly gap-2">
            <button className="btn btn-success rounded-pill">
              VIEW E-TICKET
            </button>
            <button className="btn btn-success rounded-pill">
              EDIT E-TICKET
            </button>
            <button className="btn btn-success rounded-pill">
              VIEPRINT E-TICKET
            </button>
            <button className="btn btn-success rounded-pill">
              MAIL E-TICKET
            </button>
          </div>
          <div>
            <Table
              responsive
              className="primary-table-bordered table-bordered text-center my-4"
            >
              <thead className="thead-primary">
                <tr>
                  <th scope="col">
                    Generated <br /> on
                  </th>
                  <th scope="col">
                    Generated <br /> by
                  </th>
                  <th scope="col">
                    Invoice <br /> Number
                  </th>
                  <th scope="col">
                    Cost <br /> Component
                  </th>
                  <th scope="col">Remarks</th>
                  <th scope="col">
                    Invoice <br /> Amount <br /> (BDT)
                  </th>
                  <th scope="col">
                    Payment <br /> Status
                  </th>
                  <th scope="col">
                    Paid <br /> on
                  </th>
                  <th scope="col">
                    Trx <br /> ID
                  </th>
                  <th scope="col">PGW</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>

              {allInvoicesLoading ? (
                <TableLoaderSkeleton rowCount={size} />
              ) : (
                <tbody>
                  {!allInvoices?.data?.data?.length ? (
                    <TableEmptyMessage />
                  ) : (
                    allInvoices?.data?.data?.map((item, i) => {
                      const {
                        generatedOn,
                        generatedBy,
                        invoiceNumber,
                        costComponent,
                        remarks,
                        invoiceAmount,
                        paymentStatus,
                        paidOn,
                        trxId,
                        pgw,
                      } = item;
                      return (
                        <tr key={i}>
                          <td>
                            {" "}
                            {moment(generatedOn).format("YYYY-MM-DD")} <br />
                            {moment(generatedOn).format(" HH:mm")}
                          </td>
                          <td>{generatedBy}</td>
                          <td>{invoiceNumber}</td>
                          <td>{costComponent}</td>
                          <td>{remarks}</td>
                          <td>{invoiceAmount}</td>
                          <td>{paymentStatus}</td>
                          <td>
                            {moment(paidOn).format("YYYY-MM-DD")} <br />
                            {moment(paidOn).format(" HH:mm")}
                          </td>
                          <td>{trxId}</td>
                          <td>{pgw}</td>
                          <td>
                            <Link to={"/print-invoice"}>Print</Link>
                          </td>
                        </tr>
                      );
                    })
                  )}
                  <tr>
                    <td colSpan={11}>
                      <u>
                        <b>
                          <Link>Generate New Invoice</Link>
                        </b>
                      </u>
                    </td>
                  </tr>
                </tbody>
              )}
            </Table>
          </div>
          <div className="border border-primary border-4">
            <p className="text-center my-5">
              <Link to={"/ticket-details"}>TICKET DETAILS</Link>
            </p>
          </div>
          <div className="d-flex justify-content-center mt-3">
            <button className="btn btn-primary rounded-pill">
              <Link to={"/split-ticket"} className="text-white">
                SPLIT TICKET
              </Link>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceRegistry;
