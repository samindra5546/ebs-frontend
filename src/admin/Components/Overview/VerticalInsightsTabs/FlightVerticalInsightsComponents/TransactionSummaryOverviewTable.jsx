import React from "react";
import { Card, ProgressBar, Table } from "react-bootstrap";
import ReactPagination from "../../../SharedLayouts/ReactPagination";
import DataTypeSwitcherBtn from "./DataTypeSwitcherBtn";

const TRANSACTION_SUMMARY_TABLE_FIELDS = [
  "bKash",
  "Others",
  "SCB",
  "Brac Bank",
  "City Bank",
  "EBL",
  "MTB",
  "UCB",
  "Nagad",
];

const TransactionSummaryOverviewTable = () => {
  return (
    <Card>
      <Card.Title className="text-center fw-bold fs-4 mt-2">
        Transactions Summary Overview
      </Card.Title>
      <Card.Body id="transactions-summary-table">
        <Table className="text-center">
          <thead>
            <tr>
              <th>Channel</th>
              <th>Ticket Volume</th>
              <th>GMV</th>
              <th>Received</th>
              <th>Due</th>
            </tr>
          </thead>
          <tbody>
            {TRANSACTION_SUMMARY_TABLE_FIELDS.map((field, index) => {
              // Generate random number and progress value
              const randomNumber = Math.floor(Math.random() * 10000);
              const randomProgress = Math.floor((randomNumber / 10000) * 100); // Calculate progress based on random number

              return (
                <tr key={index}>
                  <td>{field}</td>
                  <td>
                    <div className="d-flex align-items-center justify-content-center gap-2">
                      <span>{randomNumber}</span>
                      <ProgressBar
                        now={randomProgress}
                        className="flex-grow-1"
                      />
                    </div>
                  </td>
                  <td>
                    <div className="d-flex align-items-center justify-content-center gap-2">
                      <span>{randomNumber}</span>
                      <ProgressBar
                        now={randomProgress}
                        className="flex-grow-1"
                      />
                    </div>
                  </td>
                  <td>
                    <div className="d-flex align-items-center justify-content-center gap-2">
                      <span>{randomNumber}</span>
                      <ProgressBar
                        now={randomProgress}
                        className="flex-grow-1"
                      />
                    </div>
                  </td>
                  <td>
                    <div className="d-flex align-items-center justify-content-center gap-2">
                      <span>{randomNumber}</span>
                      <ProgressBar
                        now={randomProgress}
                        className="flex-grow-1"
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>

        <div className="d-flex justify-content-between align-items-center my-3">
          <div className="flex-grow-1 d-flex justify-content-center">
            <DataTypeSwitcherBtn />
          </div>
          <div>
            <ReactPagination
              currentPage={1}
              setCurrentPage={console.log}
              totalPages={3}
            />
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default TransactionSummaryOverviewTable;
