import React from 'react';
import { Card } from 'react-bootstrap';

const PieCardSkeleton = () => (
  <Card className="h-100">
    <Card.Body className="d-flex flex-column placeholder-glow gap-3">
      <div>
        <div
          className="placeholder bg-secondary rounded mb-2"
          style={{ height: '1.3rem', width: '60%', opacity: 0.2, display: 'block' }}
        />
        <div
          className="placeholder bg-secondary rounded"
          style={{ height: '2.5rem', width: '100%', opacity: 0.15, display: 'block' }}
        />
      </div>
      <div
        className="placeholder bg-secondary rounded-circle mx-auto"
        style={{ width: 160, maxWidth: '100%', aspectRatio: '1 / 1', opacity: 0.1 }}
      />
      {[55, 40, 50, 42, 48].map((w, i) => (
        <div key={i} className="d-flex justify-content-between">
          <div
            className="placeholder bg-secondary rounded"
            style={{ height: '0.82rem', width: `${w}%`, opacity: 0.13 }}
          />
          <div
            className="placeholder bg-secondary rounded"
            style={{ height: '0.82rem', width: '30%', opacity: 0.13 }}
          />
        </div>
      ))}
    </Card.Body>
  </Card>
);

export default PieCardSkeleton;
