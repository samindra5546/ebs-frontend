// --- third-party packages ---
import React from 'react';

const Bar = ({
  width = '100%',
  height = '0.75rem',
  opacity = 0.15,
  className = ''
}) => (
  <span
    className={`placeholder bg-secondary rounded d-block ${className}`}
    style={{ width, height, opacity }}
  />
);

const FieldSkeleton = () => (
  <div className="mb-3">
    <Bar width="40%" height="0.85rem" opacity={0.22} className="mb-2" />
    <Bar height="2.7rem" opacity={0.12} />
  </div>
);

const SectionSkeleton = ({ fieldCount, withFullWidthField = false }) => (
  <div className="border rounded p-3 mb-3">
    <div className="d-flex align-items-center gap-2 mb-4">
      <span
        className="placeholder bg-secondary rounded flex-shrink-0"
        style={{ width: '2.25rem', height: '2.25rem', opacity: 0.25 }}
      />
      <div className="flex-grow-1">
        <Bar width="10rem" height="1rem" opacity={0.25} className="mb-1" />
        <Bar width="16rem" opacity={0.12} />
      </div>
    </div>
    <div className="row">
      {Array.from({ length: fieldCount }, (_, index) => (
        <div className="col-md-6 col-xl-3" key={index}>
          <FieldSkeleton />
        </div>
      ))}
      {withFullWidthField && (
        <div className="col-12">
          <FieldSkeleton />
        </div>
      )}
    </div>
  </div>
);

const AssetGroupUpdateSkeleton = () => (
  <div className="placeholder-glow" aria-busy="true" aria-label="Loading">
    <SectionSkeleton fieldCount={5} withFullWidthField />
    <SectionSkeleton fieldCount={8} />
    <div className="d-flex justify-content-center gap-3 mt-4">
      <span
        className="placeholder bg-secondary rounded"
        style={{ width: '5.5rem', height: '2.5rem', opacity: 0.2 }}
      />
      <span
        className="placeholder bg-secondary rounded"
        style={{ width: '5.5rem', height: '2.5rem', opacity: 0.2 }}
      />
    </div>
  </div>
);

export default AssetGroupUpdateSkeleton;
