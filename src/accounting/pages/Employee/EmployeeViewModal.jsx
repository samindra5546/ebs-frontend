import CommonModal from '@accounting/components/common/CommonModal';
import { formatDatewithMonth } from '@/utilities/dateFormatter';
import React from 'react';
import { Col, Row } from 'react-bootstrap';
import { MdClose } from 'react-icons/md';
import styles from '../chequeManagement/common.module.css';
import { EMPLOYEE_DETAIL_ROWS, mapReconGlsToRows } from './employeeConfig';

const renderValue = (employee, { key, isDate, isStatus }) => {
  const value = employee?.[key];

  if (isStatus) return value ? 'Active' : 'Inactive';
  if (isDate) return value ? formatDatewithMonth(value) : 'N/A';

  return value || 'N/A';
};

const EmployeeViewModal = ({ employee = {}, isLoading, onClose }) => {
  const reconGlRows = mapReconGlsToRows(employee);

  return (
    <CommonModal show={true} size="lg">
      <div className="d-flex justify-content-between">
        <h3 className="mb-3">Employee Details</h3>
        <div onClick={onClose} className={styles.hoverEffectPointer}>
          <MdClose size={20} />
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : (
        <>
          <fieldset
            className="border rounded"
            style={{ marginBottom: '2%', padding: '0 2% 2%' }}>
            <legend className="float-none w-auto fs-4 fw-bold">
              Employee Information
            </legend>

            <Row>
              {EMPLOYEE_DETAIL_ROWS.map((row) => (
                <Col xs={12} md={12} lg={6} key={row?.key}>
                  <div className="row">
                    <div className="col-6 fw-bold">{row?.label}:</div>
                    <div className="col-6 text-break">
                      {renderValue(employee, row)}
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          </fieldset>

          <fieldset
            className="border rounded"
            style={{ marginBottom: '2%', padding: '0 2% 2%' }}>
            <legend className="float-none w-auto fs-4 fw-bold">
              Recon GL Map
            </legend>

            <table
              className="table table-responsive table-hover"
              style={{ marginBottom: '-2px' }}>
              <thead className="text-center thead-primary">
                <tr>
                  <th className="p-2 text-wrap w-25">Recon GL No</th>
                  <th className="p-2 w-50">Recon GL Name</th>
                </tr>
              </thead>

              <tbody>
                {reconGlRows.length > 0 ? (
                  reconGlRows.map((row, index) => (
                    <tr key={`${row?.no}-${index}`}>
                      <td>{row?.no}</td>
                      <td>{row?.name}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={2} className="text-danger text-center">
                      No Information Found!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </fieldset>
        </>
      )}
    </CommonModal>
  );
};

export default EmployeeViewModal;
