import React from 'react';
import { Accordion } from 'react-bootstrap';
import { JsonView } from 'react-json-view-lite';
import TablePagination from '../../../../flight/components/Common/TableComponents/TablePagination';
import copyToClipboard from '../../../../flight/helpers/copyToClipboard';
import { prettyDateTime } from '../../../../utilities/dateFormatter';

const getParsedData = (jsonData) => {
  try {
    return JSON.parse(decodeURI(jsonData));
  } catch (_) {
    return {};
  }
};

const getBgColorClass = (logName) => {
  const logNameLower = logName?.toLowerCase();
  if (logNameLower?.includes('insert')) {
    return 'insert-background';
  } else if (logNameLower?.includes('update')) {
    return 'update-background';
  } else if (logNameLower?.includes('delete')) {
    return 'delete-background';
  } else {
    return '';
  }
};

const DatabaseAuditLogViewer = ({
  logData = {},
  activeAccordionTabs,
  setActiveAccordionTabs
}) => {
  return (
    <div className="log-accordion-container">
      <Accordion
        defaultActiveKey={['1']}
        activeKey={activeAccordionTabs}
        alwaysOpen>
        {logData?.data?.length ? (
          logData?.data?.map((log, idx) => {
            return (
              <Accordion.Item
                eventKey={idx + 1}
                key={log.id}
                className={`log-accordion-item ${getBgColorClass(log?.auditAction)}`}>
                <Accordion.Header
                  onClick={() =>
                    setActiveAccordionTabs((prev = []) =>
                      prev.includes(idx + 1)
                        ? prev.filter((el) => el !== idx + 1)
                        : prev.concat(idx + 1)
                    )
                  }>
                  <p className="m-0 fw-normal">
                    <span className="me-3">
                      Table: <strong>{log?.tableName}</strong>
                    </span>
                    <span className="me-3">
                      Primary Key: <strong>{log?.tablePrimarykey}</strong>
                    </span>
                    <span className="me-3">
                      Action: <strong>{log?.auditAction}</strong>
                    </span>
                    <span className="me-3">
                      Audit User: <strong>{log?.userName}</strong>
                    </span>
                  </p>
                  <p className="m-0">{prettyDateTime(log?.auditDate)}</p>
                </Accordion.Header>
                <Accordion.Body>
                  <div className="log-accordion-body">
                    <div className="log-copy-container">
                      <button
                        title="Click to copy"
                        onClick={() => copyToClipboard(log?.auditData)}
                        className="btn btn-primary">
                        <i className="fa-solid fa-copy me-2"></i> Copy Log
                      </button>
                    </div>
                    <JsonView data={getParsedData(log?.auditData)} />
                  </div>
                </Accordion.Body>
              </Accordion.Item>
            );
          })
        ) : (
          <div className="alert alert-warning" role="alert">
            <p className="m-0 fs-5">No logs found.</p>
          </div>
        )}
      </Accordion>

      <TablePagination
        totalPages={logData?.totalPages}
        totalRecords={logData?.totalRecords}
      />
    </div>
  );
};

export default DatabaseAuditLogViewer;
