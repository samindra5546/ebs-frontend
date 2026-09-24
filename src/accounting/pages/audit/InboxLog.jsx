import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { JsonView } from 'react-json-view-lite';
import { FaEye } from 'react-icons/fa';

// --- @accounting module ---
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import AccPageTitle from '../../components/common/AccPageTitle';
import useGET from '../../hooks/use-get.hook';
import useIsSearching from '../../hooks/useIsSearching';
import { formatDateWithTime12H } from '../../utilities/acc_dateFormatter';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

// --- other modules ---
import copyToClipboard from '../../../flight/helpers/copyToClipboard';

// --- local ---
import InboxLogTransactionDetails from './InboxLogTransactionDetails';

const InboxLog = () => {
  const { CONFIG_TITLE_TXT, INBOX_LOG_MENU, INBOX_LOG_LIST } =
    BREADCRUMB_TEXT.audit;

  const [selectedContent, setSelectedContent] = useState(null);
  const [modalTitle, setModalTitle] = useState('');
  const [isJsonContent, setIsJsonContent] = useState(true);

  const [selectedEventId, setSelectedEventId] = useState(null);
  const [showTransactionDetails, setShowTransactionDetails] = useState(false);

  const handleCloseTransactionDetails = () => {
    setShowTransactionDetails(false);
    setSelectedEventId(null);
  };

  const handleOpenContentModal = (value, title, isJson = true) => {
    setSelectedContent(value);
    setModalTitle(title);
    setIsJsonContent(isJson);
  };

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const isSearching = useIsSearching(searchValues);

  const { data, refetch, isLoading } = useGET(
    `${API.GET_ALL_INBOX_LOG}?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues
  );

  const searchFields = [
    {
      label: 'Search',
      name: 'search',
      type: 'text',
      placeholder: 'Enter search text'
    },
    {
      label: 'Client Id',
      name: 'clientId',
      type: 'text',
      placeholder: 'Enter client id'
    },
    {
      label: 'Event Id',
      name: 'eventId',
      type: 'text',
      placeholder: 'Enter event id'
    },
    {
      label: 'Source Type',
      name: 'sourceType',
      type: 'text',
      placeholder: 'Enter source type'
    },
    {
      label: 'Status',
      name: 'status',
      isSearchable: true,
      type: 'searchableDropdown',
      options: [
        { id: 'Processed', name: 'Processed' },
        { id: 'Unprocessed', name: 'Unprocessed' }
      ]
    },
    {
      label: 'Received From',
      name: 'receivedFromUtc',
      type: 'date'
    },
    {
      label: 'Received To',
      name: 'receivedToUtc',
      type: 'date'
    }
  ];

  const headings = [
    {
      label: 'Client Id',
      key: 'clientId'
    },
    {
      label: 'Event Id',
      key: 'eventId'
    },
    {
      label: 'Source Type',
      key: 'sourceType'
    },
    
    {
      label: 'Payload',
      key: 'payload',
      render: (value) =>
        value ? (
          <span
            role="button"
            tabIndex={0}
            className="text-decoration-underline"
            style={{ cursor: 'pointer' }}
            onClick={() => handleOpenContentModal(value, 'Payload')}
            onKeyDown={(e) =>
              e.key === 'Enter' && handleOpenContentModal(value, 'Payload')
            }>
            {value?.slice(0, 20) + '...'}
          </span>
        ) : (
          'N/A'
        )
    },
    {
      label: 'Received On',
      key: 'receivedOnUtc',
      render: (value) => formatDateWithTime12H(value)
    },
    {
      label: 'Occurred On',
      key: 'occurredOnUtc',
      render: (value) => formatDateWithTime12H(value)
    },
    {
      label: 'Message',
      key: 'message',
      render: (value) =>
        value ? (
          <span
            role="button"
            tabIndex={0}
            className="text-decoration-underline"
            style={{ cursor: 'pointer' }}
            onClick={() => handleOpenContentModal(value, 'Message', false)}
            onKeyDown={(e) =>
              e.key === 'Enter' &&
              handleOpenContentModal(value, 'Message', false)
            }>
            {truncateWords(value, 1)}
          </span>
        ) : (
          'N/A'
        )
    },
    {
      label: 'Status',
      className: 'text-center',
      key: 'status',
      render: (value) => (
        <div className="d-flex align-items-center justify-content-center">
          <i
            className={`fa fa-circle ${
              value === 'Processed' ? 'text-success' : 'text-warning'
            } me-1`}
          />
          {value}
        </div>
      )
    },
  ];

  const truncateWords = (value, wordCount) => {
    const words = value.split(/\s+/);
    return words.length > wordCount
      ? words.slice(0, wordCount).join(' ') + '...'
      : value;
  };

  const actionIcons = [
    {
      icon: <FaEye color="white" size={16} />,
      handler: (item) => {
        setSelectedEventId(item?.eventId);
        setShowTransactionDetails(true);
      },
      bgColor: 'btn-success',
      tooltip: 'View',
      isShow: () => true
    }
  ];

  const getParsedPayload = (value) => {
    if (!value) return {};
    try {
      return JSON.parse(value);
    } catch {
      return { raw: value };
    }
  };

  return (
    <>
      <AccPageTitle motherMenu={CONFIG_TITLE_TXT} activeMenu={INBOX_LOG_MENU} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={INBOX_LOG_LIST}
              refetch={refetch}
              disabledAdd={true}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
            />

            {searchLayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              <CommonTable
                headings={headings}
                data={data?.data}
                isLoading={isLoading}
                actionIcons={actionIcons}
                isActionSticky
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
                checkPermission={true}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ----- payload/message json viewer, same visualization as acc-transaction-logs ---- */}
      <Modal
        onHide={() => setSelectedContent(null)}
        backdrop="static"
        keyboard={false}
        centered
        show={!!selectedContent}
        size="xl">
        <Modal.Header closeButton>
          <div className="d-flex w-100 align-items-center justify-content-between me-2">
            <Modal.Title>{modalTitle}</Modal.Title>
            <button
              title="Click to copy"
              onClick={() => copyToClipboard(selectedContent)}
              className="btn btn-success shadow btn-xs d-flex align-items-center justify-content-center fs-14 gap-2 me-2">
              <i className="fa-solid fa-copy mr-1"></i>
              <span>Copy</span>
            </button>
          </div>
        </Modal.Header>

        <Modal.Body>
          {isJsonContent ? (
            <JsonView data={getParsedPayload(selectedContent)} />
          ) : (
            <p className="m-0">{selectedContent}</p>
          )}
        </Modal.Body>
      </Modal>

      {showTransactionDetails && (
        <InboxLogTransactionDetails
          show={showTransactionDetails}
          handleClose={handleCloseTransactionDetails}
          eventId={selectedEventId}
        />
      )}
    </>
  );
};

export default InboxLog;
