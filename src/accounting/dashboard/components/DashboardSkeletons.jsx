import React from 'react';
import { Card } from 'react-bootstrap';

export const MetricCardSkeleton = () => (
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

export const ChartCardSkeleton = () => (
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

export const ListCardSkeleton = ({ rows = 7 }) => (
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

export const PieCardSkeleton = () => (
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
