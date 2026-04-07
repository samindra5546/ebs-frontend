import React, { useState } from 'react';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import { booleanOptions } from '../../utils/constants';
import CommonTooltip from '../../components/common/CommonTooltip';
import CommonTable from '../../components/common/CommonTable';
import CommonModal from '../../components/common/CommonModal';
import styles from '../../components/invoice/PreviewFiles.module.css';
import { JsonView } from 'react-json-view-lite';

const AuditStatus = () => {
  const { AUD_MENU, CONFIG_TITLE_TXT, AUD_LIST } = BREADCRUMB_TEXT.audit;

  const [isOpenModal, setIsOpenModal] = useState(false);
  const [transactionLogData, setTransactionLogData] = useState();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({
    isProcessed: true,
    postingStatus: true
  });
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const handleOpenModal = () => setIsOpenModal(true);
  const handleCloseModal = () => setIsOpenModal(false);

  const { data, refetch, isLoading } = useGET(
    `${API.GET_ALL_SCH_LOGS}`,
    searchValues
  );

  const searchFields = [
    {
      label: 'Voucher Number',
      name: 'documentNumber',
      type: 'text',
      placeholder: 'Enter number'
    },
    {
      label: 'Is Processed',
      name: 'isProcessed',
      type: 'checkbox',
      placeholder: 'Select Status'
    },
    {
      label: 'Posting Status',
      name: 'postingStatus',
      type: 'status',
      options: booleanOptions(true),
      placeholder: 'Select Status'
    }
  ];

  const headings = [
    { label: 'Voucher Number', key: 'documentNumber' },
    {
      label: 'Posting Status',
      className: 'text-center',
      key: 'isProcessed',
      render: (value) => (
        <div className="d-flex align-items-center">
          <i
            className={`fa fa-circle ${
              value ? 'text-success' : 'text-warning'
            } me-1`}
          />
          {value ? 'Processed' : 'Not Processed'}
        </div>
      )
    },
    {
      label: 'Status',
      className: 'text-center',
      key: 'postingStatus',
      render: (value) => {
        if (value === false) {
          return (
            <CommonTooltip text="Un-Posted" placement="top">
              ❌
            </CommonTooltip>
          );
        } else {
          return (
            <CommonTooltip text="Posted" placement="top">
              ✔️
            </CommonTooltip>
          );
        }
      }
    },
    {
      label: 'Request',
      key: 'requestPayload',
      render: (value) => (
        <div className="d-flex gap-2 align-items-center">
          <span>{value ? value?.slice(0, 30) + '...' : 'N/A'}</span>
          <JsonViewerForRequestAndResponseBody
            onClick={() => {
              handleOpenModal();
              setTransactionLogData(value);
            }}
          />
        </div>
      )
    },
    {
      label: 'Response',
      key: 'responsePayload',
      render: (value) => (
        <div className="d-flex gap-2 align-items-center">
          <span>{value ? value?.slice(0, 45) + '...' : 'N/A'}</span>
          <JsonViewerForRequestAndResponseBody
            onClick={() => {
              handleOpenModal();
              setTransactionLogData(value);
            }}
          />
        </div>
      )
    }
  ];

  function JsonViewerForRequestAndResponseBody({
    title = 'Click to View Log',
    onClick = () => {}
  }) {
    return (
      <button
        title={title}
        onClick={onClick}
        className="btn btn-success shadow btn-xs sharp me-1">
        <i className="fa-solid fa-eye"></i>
      </button>
    );
  }

  function getJsonToXMLValue(value) {
    try {
      return JSON.parse(decodeURI(value));
    } catch (_) {
      return {};
    }
  }

  return (
    <>
      <AccPageTitle motherMenu={CONFIG_TITLE_TXT} activeMenu={AUD_MENU} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={AUD_LIST}
              refetch={refetch}
              disabledAdd={true}
              //   handleAdd={handleAdd}
              //   disabledFilter={true}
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
                actionIcons={[]}
                isActionSticky
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ----- req response view ---- */}
      <CommonModal onClose={handleCloseModal} show={isOpenModal}>
        <div className={styles['modal-view']}>
          <button
            type="button"
            className={styles['close-btn']}
            onClick={handleCloseModal}>
            X
          </button>

          <div className="modal-body">
            <JsonView data={getJsonToXMLValue(transactionLogData)} />
          </div>
        </div>
      </CommonModal>
    </>
  );
};

export default AuditStatus;

