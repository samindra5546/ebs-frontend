import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import DatabaseAuditLogSearch from '../../../components/DatabaseAuditLogs/DatabaseAuditLogSearch';
import DatabaseAuditLogViewer from '../../../components/DatabaseAuditLogs/DatabaseAuditLogViewer';
import CustomLoading from '../../../components/SharedLayouts/CustomLoading';

const DatabaseAuditLogs = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeAccordionTabs, setActiveAccordionTabs] = useState([]);
  const { page, size } = useUrlPagination();

  const {
    data: { data: auditLogs = [] } = {},
    isLoading: isAuditLogsLoading,
    refetch: refetchAuditLogs
  } = useQuery(
    [`/api/AuditLog/GetAll?PageNumber=${page}&PageSize=${size}&${searchQuery}`],
    {
      enabled: Boolean(searchQuery),
      onSuccess: () => {
        setActiveAccordionTabs([]);
      }
    }
  );

  const handleSearchSubmit = (newSearchQuery) => {
    setSearchQuery(newSearchQuery);

    if (searchQuery === newSearchQuery) {
      refetchAuditLogs();
    }
    setActiveAccordionTabs([]);
  };

  return (
    <div className="transaction-log-container">
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Search Audit Log</h4>
        </div>
        <div className="card-body">
          <DatabaseAuditLogSearch
            handleSearchSubmit={handleSearchSubmit}
            isLoading={!!searchQuery && isAuditLogsLoading}
          />
        </div>
      </div>
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">
            Audit Logs{' '}
            {!!auditLogs?.data?.length && `(${auditLogs?.data?.length})`}
          </h4>

          {!!searchQuery && !!auditLogs?.data?.length && (
            <div className="d-flex justify-content-end gap-3">
              <button
                className="btn btn-primary"
                onClick={() => {
                  setActiveAccordionTabs(
                    auditLogs?.data?.map((_, idx) => idx + 1)
                  );
                }}>
                Expand All
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setActiveAccordionTabs([]);
                }}>
                Collapse All
              </button>
            </div>
          )}
        </div>
        <div className="card-body">
          {searchQuery ? (
            <div>
              {isAuditLogsLoading ? (
                <CustomLoading fullscreen={false} />
              ) : (
                <DatabaseAuditLogViewer
                  logData={auditLogs}
                  isLoading={isAuditLogsLoading}
                  setActiveAccordionTabs={setActiveAccordionTabs}
                  activeAccordionTabs={activeAccordionTabs}
                />
              )}
            </div>
          ) : (
            <div className="alert alert-info" role="alert">
              <p className="m-0 fs-5">
                Search with Unique Transaction ID and Log Type to view the Audit
                Log.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DatabaseAuditLogs;
