import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import React, { useState } from 'react';
import TransactionLogSearchForm from '../../../components/TransactionLog/TransactionLogSearchForm';
import TransactionLogViewer from '../../../components/TransactionLog/TransactionLogViewer';

const TransactionLogs = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading } = useQuery(
    ['transactionLogs'],
    async () => {
      const { data } = await axios(
        `http://18.138.20.165:6900/api/log?${searchQuery}`
      );
      return data;
    },
    {
      enabled: Boolean(searchQuery)
    }
  );

  return (
    <div className="transaction-log-container">
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Search Transaction Log</h4>
        </div>
        <div className="card-body">
          <TransactionLogSearchForm
            setSearchQuery={setSearchQuery}
            isLoading={!!searchQuery && isLoading}
          />
        </div>
      </div>
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Transaction Logs</h4>
        </div>
        <div className="card-body">
          {searchQuery ? (
            <TransactionLogViewer logData={data} isLoading={isLoading} />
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
