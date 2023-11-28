import React from 'react';
import { Table } from 'react-bootstrap';

const CRMCustomerProfileInfomation = () => {
  return (
    <>
      <h4 className="fs-4 mb-2">Personal Information:</h4>
      <Table responsive className="primary-table-bordered table-container">
        <thead className="table-light">
          <tr>
            <th scope="col" className="fs-6 text-uppercase py-1">
              First Name
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Last Name
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Date of Birth
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Gender
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Nationality
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Passport Number
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Passport Expiry
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Passport Image
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="">Taseen</td>
            <td className="">Bappi</td>
            <td className="">19-06-2023</td>
            <td className="">Male</td>
            <td className="">Bangladeshi</td>
            <td className="">B0000000</td>
            <td className="">19-06-2023</td>
            <td className="">View</td>
          </tr>
        </tbody>
      </Table>
    </>
  );
};

export default CRMCustomerProfileInfomation;
