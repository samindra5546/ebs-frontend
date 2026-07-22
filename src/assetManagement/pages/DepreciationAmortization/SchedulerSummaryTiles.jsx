import React from 'react';
import { API } from '../../api/endPoint';
import useGET from '../../hooks/use-get.hook';

const StatTile = ({ label, value, isLoading }) => (
  <div className="col-lg-3 col-md-6 mb-3">
    <div className="border rounded p-3 h-100">
      <div className="text-muted small mb-1">{label}</div>
      <div className="fs-4 fw-bold">
        {isLoading ? (
          <span className="placeholder-glow">
            <span className="placeholder col-6" />
          </span>
        ) : (
          (value ?? '—')
        )}
      </div>
    </div>
  </div>
);

const SchedulerSummaryTiles = ({ hasViewPermission }) => {
  const { data: summaryRes, isLoading: summaryLoading } = useGET(
    API.DEPRECIATION_SCHEDULER_SUMMARY,
    null,
    hasViewPermission
  );
  const summary = summaryRes?.data ?? {};

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Summary</h4>
      </div>
      <div className="card-body">
        <div className="row">
          <StatTile
            label="Active Assets"
            value={summary?.activeAssets}
            isLoading={summaryLoading}
          />
          <StatTile
            label="Last Run"
            value={summary?.lastRun}
            isLoading={summaryLoading}
          />
          <StatTile
            label="Last Depreciation"
            value={summary?.lastDepreciation}
            isLoading={summaryLoading}
          />
          <StatTile
            label="Next Scheduled"
            value={summary?.nextScheduled}
            isLoading={summaryLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default SchedulerSummaryTiles;
