import React from 'react';

const UnpostedVoucherSkeleton = () => (
  <div className="mb-3 p-2 p-sm-3 rounded placeholder-glow">
    <div className="d-flex align-items-center gap-2 mb-2 px-1">
      <div
        className="placeholder bg-secondary rounded-circle"
        style={{ width: '1.15rem', height: '1.15rem', opacity: 0.18 }}
      />
      <div
        className="placeholder bg-secondary rounded"
        style={{ height: '1rem', width: '9rem', opacity: 0.2 }}
      />
      <div
        className="placeholder bg-secondary rounded-pill"
        style={{ height: '1.3rem', width: '7rem', opacity: 0.15 }}
      />
    </div>
    <div
      className="placeholder bg-secondary rounded d-flex align-items-center justify-content-between px-3 py-2"
      style={{ height: '2.5rem', opacity: 0.1 }}>
      <span
        className="placeholder bg-secondary rounded"
        style={{ height: '0.85rem', width: '40%', opacity: 0.18 }}
      />
      <span
        className="placeholder bg-secondary rounded-pill"
        style={{ height: '1.5rem', width: '6rem', opacity: 0.18 }}
      />
    </div>
  </div>
);

export default UnpostedVoucherSkeleton;
