import React from "react";
import { Modal, Button, Table } from "react-bootstrap";

const GLListModal = ({ show, handleClose, glList = [] }) => {
  return (
    <Modal show={show} onHide={handleClose} size="lg" centered backdrop="static">
      <Modal.Header closeButton>
        <Modal.Title>GL List</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Table bordered hover size="sm"
        className="primary-table-bordered table-bordered table-hover"
        >
          <thead>
            <tr>
              <th>#</th>
              <th>Account No</th>
              <th>Account Name</th>
            </tr>
          </thead>

          <tbody>
            {glList?.length > 0 ? (
              glList.map((gl, index) => (
                <tr key={gl.id}>
                  <td>{index + 1}</td>
                  <td>{gl.chartOfAccountNo}</td>
                  <td>{gl.chartOfAccountName}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center">
                  No GL data found.
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="primary" onClick={handleClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default GLListModal;
