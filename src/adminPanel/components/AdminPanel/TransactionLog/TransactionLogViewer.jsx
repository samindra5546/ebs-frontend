import moment from 'moment';
import React from 'react';
import { Accordion, Alert } from 'react-bootstrap';
import { BiSolidCopy, BiSolidCopyAlt } from 'react-icons/bi';
import { JsonView } from 'react-json-view-lite';
import XMLViewer from 'react-xml-viewer';
import copyToClipboard from '../../../../flight/helpers/copyToClipboard';

const getBgColorClass = (logName) => {
  const logNameLower = logName?.toLowerCase();
  if (logNameLower?.includes('b2c')) {
    return 'b2c-background';
  } else if (logNameLower?.includes('admin')) {
    return 'admin-background';
  } else if (logNameLower?.includes('-supplier-')) {
    return 'supplier-background';
  } else {
    return 'other-background';
  }
};

const parseJsonData = (data) => {
  let parsedData;
  try {
    try {
      parsedData = JSON.parse(data);
    } catch (_) {
      parsedData = JSON.parse(decodeURI(data));
    }
  } catch (_) {
    parsedData = data;
  }

  return parsedData;
};

const renderLogView = (data, fileType) => {
  switch (fileType) {
    case 'json':
      try {
        return <JsonView data={data} />;
      } catch (_) {
        return data;
      }

    case 'xml':
      return <XMLViewer xml={data} collapsible />;

    default:
      return (
        <Alert variant="warning" key={data}>
          Unsupported log type
        </Alert>
      );
  }
};

const prepareLogData = ({ Data = '', FileType = '' }) => {
  if (FileType === 'json') {
    try {
      const parsedData = parseJsonData(Data);
      if (typeof parsedData['Data'] === 'string') {
        parsedData['Data'] = parseJsonData(parsedData['Data']);
      }
      return parsedData;
    } catch (_) {
      return Data;
    }
  } else {
    return Data;
  }
};

const prepareLogDataForCopy = (data) => {
  if (data?.FileType === 'json') {
    try {
      const parsedData = parseJsonData(data);
      if (typeof parsedData['Data'] === 'string') {
        parsedData['Data'] = parseJsonData(parsedData['Data']);
      }
      return parsedData;
    } catch (_) {
      return data;
    }
  } else {
    return data;
  }
};

const copyJsonOrXml = (parsedData, type, isFullXml = false) => {
  if (type === 'json' || (type === 'xml' && isFullXml)) {
    return copyToClipboard(JSON.stringify(parsedData));
  }
  return copyToClipboard(parsedData);
};

const TransactionLogViewer = ({
  logData = [],
  activeAccordionTabs,
  setActiveAccordionTabs
}) => {
  return (
    <div className="log-accordion-container">
      <Accordion
        activeKey={activeAccordionTabs}
        onSelect={setActiveAccordionTabs}
        alwaysOpen>
        {logData?.length ? (
          logData?.map((log, idx) => {
            const parsedData = prepareLogData(log);
            const parsedDataForCopy = prepareLogDataForCopy(log);
            return (
              <Accordion.Item
                eventKey={idx + 1}
                key={log.FileName}
                className={`log-accordion-item ${getBgColorClass(log?.FileName)}`}>
                <div className="d-flex align-items-center">
                  <Accordion.Header style={{ width: '95%' }}>
                    <p className="m-0">{log?.FileName + '.' + log?.FileType}</p>
                    <div className="d-flex">
                      {!!log?.TotalUploadTimeInMilliseconds && (
                        <p className="m-0 me-2">
                          (<strong>{log?.TotalUploadTimeInMilliseconds}</strong>
                          ){' - '}
                        </p>
                      )}
                      {!!log?.StatusCode && (
                        <p className="m-0 me-2">
                          Status Code: <strong>{log?.StatusCode}</strong> -
                        </p>
                      )}
                      <p className="m-0">
                        {!!log?.UploadTime &&
                          moment(log?.UploadTime.slice(0, 22)).format(
                            'DD MMM YYYY - hh:mm:ss A'
                          )}
                      </p>
                    </div>
                  </Accordion.Header>
                  <div className="ms-2 d-flex gap-2">
                    <button className="bg-transparent">
                      <BiSolidCopyAlt
                        title="Copy log"
                        className="fs-2 text-success"
                        onClick={() =>
                          copyJsonOrXml(parsedData, log?.FileType, false)
                        }
                      />
                    </button>
                    <button className="bg-transparent">
                      <BiSolidCopy
                        title="Copy full log"
                        className="fs-2 text-info"
                        onClick={() =>
                          log?.FileType === 'json'
                            ? copyJsonOrXml(
                                parsedDataForCopy,
                                log?.FileType,
                                false
                              )
                            : copyJsonOrXml(
                                parsedDataForCopy,
                                log?.FileType,
                                true
                              )
                        }
                      />
                    </button>
                  </div>
                </div>
                <Accordion.Body>
                  <div className="log-accordion-body">
                    {activeAccordionTabs.includes(idx + 1) && (
                      <>{renderLogView(parsedData, log?.FileType)}</>
                    )}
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
