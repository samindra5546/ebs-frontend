import React from "react";
import { Table } from "react-bootstrap";

const GeneralPolicyTable = ({ data, updateHandler }) => {
  return (
    <Table responsive className="primary-table-bordered table-bordered">
      <thead className="thead-primary">
        <tr>
          <th scope="col" className="w-5">SL</th>
          <th scope="col" className="w-25">Rule Name</th>
          <th scope="col" className="w-25">Value</th>
        </tr>
      </thead>

      <tbody>
        <tr>
          <td>1</td>
          <td>Default Markup</td>
          <td>{data.defaultMarkup}</td>
        </tr>
        <tr>
          <td>2</td>
          <td>Price Range 1</td>
          <td>{data.priceRange1}</td>
        </tr>
        <tr>
          <td>3</td>
          <td>Price Range 2</td>
          <td>{data.priceRange2}</td>
        </tr>
        <tr>
          <td>4</td>
          <td>Price Range 3</td>
          <td>{data.priceRange3}</td>
        </tr>
      </tbody>
    </Table>
  );
};

export default GeneralPolicyTable;
