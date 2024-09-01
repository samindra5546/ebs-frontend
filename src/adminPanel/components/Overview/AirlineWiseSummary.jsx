import React from 'react';
import { Card, ProgressBar, Table } from 'react-bootstrap';
import ReactPagination from '../../../flight/components/SharedLayouts/ReactPagination';

const AirlineWiseSummary = () => {
  const data = [
    {
      id: 1,
      name: 'BG',
      gmv: 3443554,
      received: 434,
      tickets: 6
    },
    {
      id: 2,
      name: 'BS',
      gmv: 42345454,
      received: 4234234,
      tickets: 9
    },
    {
      id: 3,
      name: 'VQ',
      gmv: 3245434,
      received: 234,
      tickets: 3
    },
    {
      id: 4,
      name: '6E',
      gmv: 324534,
      received: 434,
      tickets: 6
    },
    {
      id: 5,
      name: '2A',
      gmv: 3434345,
      received: 34,
      tickets: 3
    },
    {
      id: 6,
      name: 'AI',
      gmv: 46563,
      received: 5455,
      tickets: 54
    },
    {
      id: 7,
      name: 'UK',
      gmv: 54656,
      received: 45,
      tickets: 77
    },
    {
      id: 8,
      name: 'TG',
      gmv: 324534,
      received: 355656,
      tickets: 3
    },
    {
      id: 9,
      name: 'EK',
      gmv: 6566656,
      received: 6777,
      tickets: 1
    },
    {
      id: 10,
      name: 'TU',
      gmv: 6566656,
      received: 6777,
      tickets: 1
    }
  ];

  return (
    <Card>
      <Card.Title className="fw-bold fs-4 mt-2">
        Airline Wise Summary Till Date
      </Card.Title>
      <Card.Body id="transactions-summary-table">
        <Table>
          <thead>
            <tr>
              <th>Airlines</th>
              <th>Tickets</th>
              <th>GMV</th>
              <th>Received</th>
            </tr>
          </thead>
          <tbody>
            {data.map((field, i) => {
              return (
                <tr key={i + 1}>
                  <td>{field.name}</td>
                  <td>
                    <div className="d-flex align-items-center justify-content-center gap-2">
                      <span>{field?.tickets}</span>
                      <ProgressBar
                        now={field?.tickets}
                        className="flex-grow-1"
                      />
                    </div>
                  </td>
                  <td>
                    <div className="d-flex align-items-center justify-content-center gap-2">
                      <span>{field?.gmv}</span>
                      <ProgressBar
                        now={field?.gmv / 100000}
                        className="flex-grow-1"
                      />
                    </div>
                  </td>
                  <td>{field.received}</td>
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

export default AirlineWiseSummary;

