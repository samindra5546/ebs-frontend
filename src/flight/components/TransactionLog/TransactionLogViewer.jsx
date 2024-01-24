import React from 'react';
import { Accordion } from 'react-bootstrap';
import { JsonView } from 'react-json-view-lite';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import copyToClipboard from '../../helpers/copyToClipboard';

const getParsedData = (jsonData) => {
  try {
    return JSON.parse(decodeURI(jsonData));
  } catch (_) {
    return {};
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
                className="log-accordion-item">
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
                    {prettyDateTime('2023-09-06T12:04:47.9982963')}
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
                    <JsonView data={getParsedData(log?.data)} />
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
