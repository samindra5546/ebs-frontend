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
import { FaUndo } from 'react-icons/fa';
import usePost from '../../hooks/use-post.hook';
import { notifySuccess } from '../../utils/customToast';
import CommonInputFields from '../../components/common/CommonInputFields';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

const AuditStatus = () => {
  const { AUD_MENU, CONFIG_TITLE_TXT, AUD_LIST } = BREADCRUMB_TEXT.audit;

  const [isOpenModal, setIsOpenModal] = useState(false);
  const [isRetryModal, setIsRetryModal] = useState(false);
  const [transactionLogData, setTransactionLogData] = useState();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const handleOpenModal = () => setIsOpenModal(true);
  const handleCloseModal = () => {
    setIsOpenModal(false);
    setIsRetryModal(false);
  };

  const { data, refetch, isLoading } = useGET(
    `${API.GET_ALL_SCH_LOGS}?postingStatus=true`,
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
      label: 'Process Status',
      name: 'isProcessed',
      isSearchable: true,
      type: 'searchableDropdown',
      options: [
        { id: true, name: 'Processed' },
        { id: false, name: 'Not Processed' }
      ]
    }
  ];

  const headings = [
    {
      label: 'Voucher Number',
      key: 'documentNumber'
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
      className: 'w-25',
      render: (value) => (
        <div className="d-flex gap-2 align-items-center">
          <span>{value ? value?.slice(0, 50) + '...' : 'N/A'}</span>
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
      className: 'w-25',
      render: (value) => (
        <div className="d-flex gap-2 align-items-center">
          <span>{value ? value?.slice(0, 50) + '...' : 'N/A'}</span>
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
      label: 'Audit Status',
      className: 'text-center',
      key: 'isProcessed',
      render: (value) => (
        <div className="d-flex align-items-center justify-content-center">
          <i
            className={`fa fa-circle ${
              value ? 'text-success' : 'text-warning'
            } me-1`}
          />
          {value ? 'Processed' : 'Not Processed'}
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

  const getJsonToXMLValue = (value) => {
    if (!value) return {};

    try {
      return JSON.parse(decodeURI(value));
    } catch (e) {
      try {
        const matches = value.match(/\{.*\}/g);

        if (matches && matches.length > 0) {
          return matches.map((m) => {
            try {
              return JSON.parse(m);
            } catch {
              return m;
            }
          });
        }
        return { raw: value };
      } catch {
        return { raw: value };
      }
    }
  };
  const handleRetry = (data) => handleRetryTransaction(data);

  const { handleSubmit, control, setValue, watch } = useForm({});

  const actionIcons = [
    {
      icon: <FaUndo color="white" size={16} />,
      handler: handleRetry,
      bgColor: 'btn-warning',
      tooltip: 'Retry',
      isShow: (item) => !item?.isProcessed
    }
  ];

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    handleCloseModal();
    setTransactionLogData();
  };

  const { mutate } = usePost(API.ExecuteTransaction, onSuccess);

  const handleRetryTransaction = (data) => {
    setIsRetryModal(true);
    setValue('documentNumber', data?.documentNumber);
    setValue('accessToken', data?.accessToken);
  };

  const onSubmit = (data) => {
    const payload = {
      documentNumber: data?.documentNumber ?? null,
      accessToken: data?.accessToken ?? null
    };

    mutate(payload);
  };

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

      {/* ----- req response view ---- */}
      <CommonModal onClose={handleCloseModal} show={isOpenModal}>
        <div className={styles['modal-view']}>
          <button
            type="button"
            className={styles['close-btn']}
            onClick={handleCloseModal}>
            X
          </button>

          <JsonView data={getJsonToXMLValue(transactionLogData)} />
        </div>
      </CommonModal>

      {/* ----- retry form ---- */}
      <CommonModal onClose={handleCloseModal} show={isRetryModal}>
        <div className={styles['modal-view']}>
          <button
            type="button"
            className={styles['close-btn']}
            onClick={handleCloseModal}>
            X
          </button>
          <h4>
            Please Submit with valid <strong>accessToken</strong>
          </h4>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div>
              <CommonInputFields
                label={'Voucher Number'}
                name={'documentNumber'}
                required
                disabled
                type={'text'}
                control={control}
              />
              <CommonInputFields
                label={'Access Token'}
                name={'accessToken'}
                required
                type={'htmlTextarea'}
                control={control}
                rows={10}
              />

              <div className="d-flex justify-content-center">
                <Button
                  type="submit"
                  variant="success"
                  disabled={!watch('accessToken')}>
                  Retry
                </Button>
              </div>
            </div>
          </form>
        </div>
      </CommonModal>
    </>
  );
};

export default AuditStatus;

