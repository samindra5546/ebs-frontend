// --- third-party packages ---
import React, { Children } from 'react';
import { Col, Row } from 'react-bootstrap';

// --- local ---
import {
  FIELD_ROW_GUTTER,
  FIELDSET_STYLE,
  FULL_SECTION
} from './reportFilterLayout';
import styles from './FilterSection.module.css';

/**
 * One titled group of a report filter: the box, legend and field grid shared
 * by the revamped filters (Trial Balance, Transaction Report - 2026-11-05).
 * See reportFilterLayout.js for how fields are grouped and the section shapes.
 *
 * - `col`: the section's own width, normally HALF_SECTION.col or
 *   FULL_SECTION.col.
 * - `children`: the field <Col>s. No field row renders when there are none.
 * - `afterFields`: rendered under the field row - e.g. InputLoaderSkeleton,
 *   which brings its own <Row> and so cannot sit inside the field row.
 *
 * The column is a flex column and the fieldset grows, so two half sections
 * sharing a row end at the same height.
 */
const FilterSection = ({
  title,
  col = FULL_SECTION.col,
  children,
  afterFields = null
}) => (
  <Col className="d-flex flex-column" {...col}>
    <fieldset
      className={`border rounded flex-grow-1 ${styles.section}`}
      style={FIELDSET_STYLE}>
      <legend className="float-none w-auto fs-4 fw-bold mb-1">{title}</legend>
      {Children.toArray(children).length > 0 && (
        <Row className={FIELD_ROW_GUTTER}>{children}</Row>
      )}
      {afterFields}
    </fieldset>
  </Col>
);

export default FilterSection;
