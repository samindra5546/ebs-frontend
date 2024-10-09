import React, { useEffect, useState } from 'react';
import { Accordion, Modal } from 'react-bootstrap';
import ReactDiffViewer, { DiffMethod } from 'react-diff-viewer';
import { BiGitCompare } from 'react-icons/bi';
import { TbLayersDifference } from 'react-icons/tb';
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
  const initJsonCompare = {
    oldItem: null,
    newItem: null,
    selectedId: null
  };

  const [jsonToCompare, setJsonToCompare] = useState(initJsonCompare);
  const openDiffModal = !!jsonToCompare?.oldItem && !!jsonToCompare?.newItem;

  const clearJsonToCompare = () => setJsonToCompare(initJsonCompare);

  const addJsonToCompare = (newItem, auditId) => {
    const newData = getParsedData(newItem);

    setJsonToCompare((prevState) => ({
      oldItem:
        prevState.oldItem && prevState.oldItem.Id > newData.Id
          ? newData
          : prevState.oldItem || newData,
      newItem:
        prevState.oldItem && prevState.oldItem.Id <= newData.Id
          ? newData
          : prevState.newItem,
      selectedId: prevState.selectedId || auditId
    }));
  };

  useEffect(() => {
    clearJsonToCompare();
  }, [logData]);

  return (
    <div className="log-accordion-container">
      <Accordion
        defaultActiveKey={['1']}
        activeKey={activeAccordionTabs}
        alwaysOpen>
        {logData?.data?.length ? (
          logData?.data?.map((log, idx) => (
            <Accordion.Item
              eventKey={idx + 1}
              key={log.id}
              className={`log-accordion-item ${getBgColorClass(log?.auditAction)}`}>
              <AccordionHeader
                log={log}
                idx={idx}
                jsonToCompare={jsonToCompare}
                addJsonToCompare={addJsonToCompare}
                setActiveAccordionTabs={setActiveAccordionTabs}
              />
              <AccordionBody log={log} />
            </Accordion.Item>
          ))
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

      {openDiffModal && (
        <JsonViewModal
          open={openDiffModal}
          jsonToCompare={jsonToCompare}
          clearJsonToCompare={clearJsonToCompare}
        />
      )}
    </div>
  );
};

const handleAccordionClick = (idx, setActiveAccordionTabs) => {
  setActiveAccordionTabs((prev = []) => {
    const tabIndex = idx + 1;
    return prev.includes(tabIndex)
      ? prev.filter((el) => el !== tabIndex)
      : prev.concat(tabIndex);
  });
};

const AccordionHeader = ({
  log,
  idx,
  jsonToCompare,
  addJsonToCompare,
  setActiveAccordionTabs
}) => (
  <Accordion.Header
    onClick={() => handleAccordionClick(idx, setActiveAccordionTabs)}>
    <button
      disabled={jsonToCompare?.selectedId === log?.id}
      onClick={(event) => {
        event.stopPropagation();
        addJsonToCompare(log?.auditData, log?.id);
      }}
      className="btn btn-secondary me-3 px-3 py-1">
      {jsonToCompare?.oldItem ? <BiGitCompare /> : <TbLayersDifference />}
    </button>

    <div className="d-flex justify-content-between flex-grow-1">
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
    </div>
  </Accordion.Header>
)

const AccordionBody = ({ log }) => (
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
);

const JsonViewModal = ({
  open = false,
  jsonToCompare = {},
  clearJsonToCompare = () => {}
}) => {
  return (
    <Modal
      show={open}
      onHide={clearJsonToCompare}
      backdrop="static"
      keyboard={false}
      centered
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title>Audit log json comparison</Modal.Title>
      </Modal.Header>

      <Modal.Body className="py-3">
        <div className="overflow-y-auto">
          <ReactDiffViewer
            oldValue={JSON.stringify(jsonToCompare.oldItem, null, 2)}
            newValue={JSON.stringify(jsonToCompare.newItem, null, 2)}
            compareMethod={DiffMethod.WORDS_WITH_SPACE}
            splitView={true}
            renderContent={(content) => <pre>{content}</pre>}
          />
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default DatabaseAuditLogViewer;

