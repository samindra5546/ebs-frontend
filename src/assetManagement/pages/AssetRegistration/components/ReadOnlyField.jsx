import React from 'react';
import { Form } from 'react-bootstrap';

// Read-only display for fields auto-filled by the Asset Group cascade
// (GL Name & Code, Depreciation Method) - not part of the visible RHF inputs,
// the underlying id/code is tracked separately for submit.
const ReadOnlyField = ({ label, value, placeholder }) => (
  <Form.Group className="mb-3">
    <Form.Label className="fs-5 w-100">{label}</Form.Label>
    <Form.Control value={value ?? ''} placeholder={placeholder} disabled readOnly />
  </Form.Group>
);

export default ReadOnlyField;
