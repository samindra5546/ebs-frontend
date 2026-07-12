import React from 'react';
import { Card } from 'react-bootstrap';

const MetricCardSkeleton = () => (
  <Card className="h-100">
    <Card.Body className="p-3 d-flex flex-column gap-2 placeholder-glow">
      <div className="d-flex align-items-center justify-content-between">
        <div
          className="placeholder bg-secondary rounded-circle"
          style={{ width: 42, height: 42, opacity: 0.18 }}
        />
      </div>
      <div>
        <div
          className="placeholder bg-secondary rounded mb-1"
          style={{ height: '0.75rem', width: '55%', opacity: 0.15, display: 'block' }}
        />
        <div
          className="placeholder bg-secondary rounded"
          style={{ height: '1.2rem', width: '75%', opacity: 0.2, display: 'block' }}
        />
      </div>
      <div
        className="placeholder bg-secondary rounded"
        style={{ height: '0.75rem', width: '60%', opacity: 0.12, display: 'block' }}
      />
    </Card.Body>
  </Card>
);

export default MetricCardSkeleton;
