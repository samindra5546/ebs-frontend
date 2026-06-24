import React, { useMemo } from 'react';
import { Col, Row } from 'react-bootstrap';

/**
 * InputLoaderSkeleton
 *
 * Shimmer placeholder for form input fields while async data (e.g. dimension
 * options from useCompanyDimensions) is loading. Drop it in place of the real
 * fields and swap it out once isLoading is false.
 *
 * Props
 * ─────
 * count   number   Number of skeleton inputs to show  (default: 4)
 * lg      number   Bootstrap Col lg breakpoint        (default: 6)
 * xl      number   Bootstrap Col xl breakpoint        (default: 4)
 * xxl     number   Bootstrap Col xxl breakpoint       (default: undefined)
 */

const InputLoaderSkeleton = ({ count = 4, lg = 6, xl = 4, xxl }) => {
  const items = useMemo(
    () =>
      new Array(parseInt(count, 10)).fill(null).map((_, i) => (
        <Col key={i} lg={lg} xl={xl} {...(xxl != null && { xxl })}>
          <div className="mb-3 placeholder-glow">
            <div
              className="placeholder bg-secondary rounded mb-1"
              style={{ height: '1.5rem', width: '45%', opacity: 0.25 }}
            />
            <div
              className="placeholder bg-secondary rounded w-100"
              style={{ height: '2.25rem', opacity: 0.15 }}
            />
          </div>
        </Col>
      )),
    [count, lg, xl, xxl]
  );

  return <Row>{items}</Row>;
};

export default InputLoaderSkeleton;
