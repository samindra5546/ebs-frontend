import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import TransactionLogSearchForm from '../../../adminPanel/components/AdminPanel/TransactionLog/TransactionLogSearchForm';
import TransactionLogViewer from '../../../adminPanel/components/AdminPanel/TransactionLog/TransactionLogViewer';
import CustomLoading from '../../components/SharedLayouts/CustomLoading';
import logServerAPI from '../../helpers/logServerAPI';

const TransactionLogs = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeAccordionTabs, setActiveAccordionTabs] = useState([]);

  const {
    data: transactionLogs = [],
    isLoading,
    isFetching,
    refetch: refetchTransactionLogs
  } = useQuery(
    ['transactionLogs', searchQuery],
    async () => {
      const { data = [] } = await logServerAPI(`/api/log?${searchQuery}`);
      return data;
    },
    {
      enabled: Boolean(searchQuery),
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      onSuccess: () => {
        setActiveAccordionTabs([]);
      }
    }
  );

  const handleSearchSubmit = (newSearchQuery) => {
    if (newSearchQuery === searchQuery) {
      refetchTransactionLogs();
    } else {
      setSearchQuery(newSearchQuery);
    }
  };

  return (
    <div className="transaction-log-container">
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Search Transaction Log</h4>
        </div>
        <div className="card-body">
          <TransactionLogSearchForm
            setSearchQuery={handleSearchSubmit}
            isLoading={!!searchQuery && isFetching}
          />
        </div>
      </div>
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">
            Transaction Logs{' '}
            {!!transactionLogs?.length && `(${transactionLogs?.length})`}
          </h4>

          {!!searchQuery && !!transactionLogs?.length && (
            <div className="d-flex justify-content-end gap-3">
              <button
                className="btn btn-primary"
                onClick={() => {
                  setActiveAccordionTabs(
                    transactionLogs?.map((_, idx) => idx + 1)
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
              {isLoading ? (
                <CustomLoading fullscreen={false} />
              ) : (
                <TransactionLogViewer
                  logData={transactionLogs}
                  setActiveAccordionTabs={setActiveAccordionTabs}
                  activeAccordionTabs={activeAccordionTabs}
                />
              )}
            </div>
          ) : (
            <div className="alert alert-info" role="alert">
              <p className="m-0 fs-5">
                Search with Unique Transaction ID and Log Type to view the
                transaction log.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TransactionLogs;
