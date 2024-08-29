import React from 'react';
import { Card, ProgressBar, Table } from 'react-bootstrap';
import ReactPagination from '../../../flight/components/SharedLayouts/ReactPagination';

const RouteWiseSummary = () => {
  const data = [
    {
      id: 1,
      route: 'DAC-BKK,BKK-DAC',
      gmv: 42342,
      received: 434,
      tickets: 6
    },
    {
      id: 2,
      route: 'DAC-DXB',
      gmv: 4234,
      received: 4234234,
      tickets: 9
    },
    {
      id: 3,
      route: 'DAC-CGP,CGP-DAC',
      gmv: 3245434,
      received: 234,
      tickets: 3
    },
    {
      id: 4,
      route: 'DAC-CNN',
      gmv: 324534,
      received: 434,
      tickets: 6
    },
    {
      id: 5,
      route: 'DAC-DEL',
      gmv: 3434345,
      received: 34,
      tickets: 3
    },
    {
      id: 6,
      route: 'DAC-ZYL',
      gmv: 46563,
      received: 5455,
      tickets: 54
    },
    {
      id: 7,
      route: 'DAC-JSR',
      gmv: 54656,
      received: 45,
      tickets: 77
    },
    {
      id: 8,
      route: 'DAC-ZYL,ZYL-JED',
      gmv: 324534,
      received: 355656,
      tickets: 3
    },
    {
      id: 9,
      route: 'DAC-SIN',
      gmv: 545433,
      received: 565,
      tickets: 3
    },
    {
      id: 10,
      route: 'DAC-HNK',
      gmv: 656665,
      received: 623777,
      tickets: 1
    }
  ];

  return (
    <Card>
      <Card.Title className="fw-bold fs-4 mt-2">Route Wise Summary</Card.Title>
      <Card.Body id="transactions-summary-table">
        <Table>
          <thead>
            <tr>
              <th>Route</th>
              <th>GMV</th>
              <th>Received</th>
              <th>Tickets</th>
            </tr>
          </thead>
          <tbody>
            {data.map((field, i) => {
              return (
                <tr key={i + 1}>
                  <td>{field.route}</td>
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
              totalPages={1}
            />
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default RouteWiseSummary;

