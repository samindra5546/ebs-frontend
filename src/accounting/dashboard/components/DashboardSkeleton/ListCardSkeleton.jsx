import React from 'react';
import { Card } from 'react-bootstrap';

const ListCardSkeleton = ({ rows = 7 }) => (
  <Card className="h-100">
    <Card.Body className="d-flex flex-column placeholder-glow">
      <div className="mb-3">
        <div
          className="placeholder bg-secondary rounded mb-2"
          style={{ height: '1.3rem', width: '70%', opacity: 0.2, display: 'block' }}
        />
        <div
          className="placeholder bg-secondary rounded"
          style={{ height: '2.5rem', width: '100%', opacity: 0.15, display: 'block' }}
        />
      </div>
      <div className="d-flex flex-column justify-content-between" style={{ flex: 1 }}>
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="d-flex flex-column py-1 gap-1">
            <div className="d-flex align-items-center justify-content-between">
              <div
                className="placeholder bg-secondary rounded"
                style={{ height: '0.82rem', width: `${38 + (i % 3) * 9}%`, opacity: 0.13 }}
              />
              <div
                className="placeholder bg-secondary rounded"
                style={{ height: '0.82rem', width: '1rem', opacity: 0.13 }}
              />
            </div>
            <div
              className="placeholder bg-secondary rounded ms-auto"
              style={{ height: '0.82rem', width: '38%', opacity: 0.13 }}
            />
          </div>
        ))}
      </div>
    </Card.Body>
  </Card>
);

export default ListCardSkeleton;
