import React from 'react';
import customerImg from '../../../../images/contacts/5.jpg';
import { Table } from 'react-bootstrap';

const CRMCustomerProfileHeader = () => {
  return (
    <div className="row ">
      <div className="col-lg-3 d-flex align-items-center justify-content-center">
        <img
          src={customerImg}
          alt=""
          height={'120'}
          width={'120'}
          className="rounded-circle"
          style={{ objectFit: 'cover' }}
        />
      </div>
      <div className="col-lg-9">
        <div>
          <div className="d-flex aligns-items-center justify-content-between mb-4">
            <h3 className="m-0">Taseenul Hoque Bappi</h3>
            <div>
              <p className="m-0 bg-primary text-white px-2 rounded-3 text-center ">
                Corporate
              </p>
            </div>
          </div>
          <Table responsive className="primary-table-bordered  table-container">
            <thead className="table-light">
              <tr>
                <th scope="col" className="fs-6 text-uppercase py-1">
                  Email
                </th>
                <th scope="col" className="fs-6 text-uppercase py-1">
                  Phone Number
                </th>
                <th scope="col" className="fs-6 text-uppercase py-1">
                  Customer ID
                </th>
                <th scope="col" className="fs-6 text-uppercase py-1">
                  Account created on
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="">tafsir@mail.com</td>
                <td className="d-flex gap-1 ">
                  0123456789
                  <span className="m-0 bg-primary text-white px-1 rounded-3 text-center ">
                    Primary
                  </span>
                </td>
                <td className="">FT1234</td>
                <td className="">19-06-23 17:50</td>
              </tr>
            </tbody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default CRMCustomerProfileHeader;
