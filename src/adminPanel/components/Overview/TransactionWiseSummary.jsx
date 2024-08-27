import React from 'react';
import { Card, ProgressBar, Table } from 'react-bootstrap';
import ReactPagination from '../../../flight/components/SharedLayouts/ReactPagination';

const TransactionWiseSummary = () => {
  const data = [
    {
      id: 1,
      name: 'Trust',
      gmv: 42342,
      received: 434,
      tickets: 6
    },
    {
      id: 2,
      name: 'IFIC',
      gmv: 4234,
      received: 4234234,
      tickets: 9
    },
    {
      id: 3,
      name: 'Sonali',
      gmv: 3245434,
      received: 234,
      tickets: 3
    },
    {
      id: 4,
      name: 'Janata',
      gmv: 324534,
      received: 434,
      tickets: 6
    },
    {
      id: 5,
      name: 'Pubali',
      gmv: 3434345,
      received: 34,
      tickets: 3
    },
    {
      id: 6,
      name: 'Agrani',
      gmv: 46563,
      received: 5455,
      tickets: 54
    },
    {
      id: 7,
      name: 'UCB',
      gmv: 54656,
      received: 45,
      tickets: 77
    },
    {
      id: 8,
      name: 'Standard Chartered',
      gmv: 324534,
      received: 355656,
      tickets: 3
    },
    {
      id: 9,
      name: 'Brac',
      gmv: 6566656,
      received: 6777,
      tickets: 1
    },
    {
      id: 10,
      name: 'Ceylon',
      gmv: 6566656,
      received: 6777,
      tickets: 1
    }
  ];

  return (
    <Card>
      <Card.Title className="text-uppercase fw-bold fs-4 mt-2">
        Transaction Wise Summary
      </Card.Title>
      <Card.Body id="transactions-summary-table">
        <Table>
          <thead>
            <tr>
              <th>Bank Name</th>
              <th>GMV</th>
              <th>Received</th>
              <th>Tickets</th>
            </tr>
          </thead>
          <tbody>
            {data.map((field, i) => {
              return (
                <tr key={i + 1}>
                  <td>{field.name}</td>
                  <td>{field.gmv}</td>
                  <td>{field.received}</td>
                  <td>
                    <div className="d-flex align-items-center justify-content-center gap-2">
                      <span>{field?.tickets}</span>
                      <ProgressBar
                        now={field?.tickets}
                        className="flex-grow-1"
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>

        <div className="d-flex justify-content-end my-3">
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

export default TransactionWiseSummary;

