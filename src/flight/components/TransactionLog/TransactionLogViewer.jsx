import moment from 'moment';
import React from 'react';
import { Accordion, Alert } from 'react-bootstrap';
import { JsonView } from 'react-json-view-lite';
import XMLViewer from 'react-xml-viewer';
import copyToClipboard from '../../helpers/copyToClipboard';

const getBgColorClass = (logName) => {
  const logNameLower = logName?.toLowerCase();
  if (logNameLower?.includes('b2c')) {
    return 'b2c-background';
  } else if (logNameLower?.includes('admin')) {
    return 'admin-background';
  } else if (logNameLower?.includes('supplier')) {
    return 'supplier-background';
  } else {
    return 'other-background';
  }
};

const renderLogView = ({ data = '', logType = '' }) => {
  switch (logType) {
    case '.json':
      try {
        return <JsonView data={JSON.parse(decodeURI(data))} />;
      } catch (_) {
        return (
          <Alert variant="warning" key={data}>
            Invalid JSON data
          </Alert>
        );
      }

    case '.xml':
      return <XMLViewer xml={data} collapsible />;

    default:
      return (
        <Alert variant="warning" key={data}>
          Unsupported log type
        </Alert>
      );
  }
};

const TransactionLogViewer = ({
  logData = [],
  activeAccordionTabs,
  setActiveAccordionTabs
}) => {
  return (
    <div className="log-accordion-container">
      <Accordion
        defaultActiveKey={['1']}
        activeKey={activeAccordionTabs}
        alwaysOpen>
        {logData?.length ? (
          logData?.map((log, idx) => {
            return (
              <Accordion.Item
                eventKey={idx + 1}
                key={log.logName}
                className={`log-accordion-item ${getBgColorClass(log?.logName)}`}>
                <Accordion.Header
                  onClick={() =>
                    setActiveAccordionTabs((prev) =>
                      prev.includes(idx + 1)
                        ? prev.filter((el) => el !== idx + 1)
                        : prev.concat(idx + 1)
                    )
                  }>
                  <p className="m-0">{log?.logName + log?.logType}</p>
                  <p className="m-0">
                    {!!log?.logTime &&
                      moment(log?.logTime).format('DD MMM YYYY - hh:mm:ss A')}
                  </p>
                </Accordion.Header>
                <Accordion.Body>
                  <div className="log-accordion-body">
                    <div className="log-copy-container">
                      <button
                        title="Click to copy"
                        onClick={() => copyToClipboard(log?.data)}
                        className="btn btn-primary">
                        <i className="fa-solid fa-copy me-2"></i> Copy Log
                      </button>
                    </div>
                    {renderLogView(log)}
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
    </div>
  );
};

export default TransactionLogViewer;
