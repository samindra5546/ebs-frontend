import React from 'react';
import { Card } from 'react-bootstrap';

const ChartCardSkeleton = () => (
  <Card className="h-100">
    <Card.Body className="d-flex flex-column placeholder-glow" style={{ minHeight: 320 }}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div
          className="placeholder bg-secondary rounded"
          style={{ height: '1.3rem', width: '42%', opacity: 0.2 }}
        />
        <div
          className="placeholder bg-secondary rounded"
          style={{ height: '2.5rem', width: '22%', opacity: 0.15 }}
        />
      </div>
      <div
        className="placeholder bg-secondary rounded"
        style={{ flex: 1, minHeight: 200, opacity: 0.08 }}
      />
    </Card.Body>
  </Card>
);

export default ChartCardSkeleton;
