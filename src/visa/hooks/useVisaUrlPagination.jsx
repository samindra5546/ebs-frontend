import { useSearchParams } from 'react-router-dom';
import { fromDateTime, toDateTime } from '../../utilities/dateFormatter';
import { useState } from 'react';

const useVisaUrlPagination = () => {
  const [queryParams, setQueryParams] = useSearchParams();
  const page = parseInt(queryParams.get('page')) || 1;
  const size = parseInt(queryParams.get('size')) || 10;
  const total = parseInt(queryParams.get('total') || 0);

  const searchParam = queryParams.get('search') || '';
  const fromDate = queryParams.get('FromDate')
    ? queryParams.get('FromDate')
    : fromDateTime;
  const toDate = queryParams.get('ToDate')
    ? queryParams.get('ToDate')
    : toDateTime;

  const setPage = (page) => {
    setQueryParams((params) => {
      params.set('page', page);
      return params;
    });
  };

  const rollbackPageByRecords = (records) => {
    if (!records) return;

    if (page > 1 && page * size - size >= records) {
      setPage(page - 1);
    }
  };

  const setSize = (size) => {
    setQueryParams((params) => {
      params.set('size', size);
      params.set('page', 1);
      return params;
    });
  };

  const setSearch = (search) => {
    setQueryParams((params) => {
      params.set('search', search);
      params.set('page', 1);
      return params;
    });
  };

  const setFromDate = (fromDate) => {
    setQueryParams((params) => {
      params.set('FromDate', fromDate);
      return params;
    });
  };

  const setToDate = (toDate) => {
    setQueryParams((params) => {
      params.set('ToDate', toDate);
      return params;
    });
  };

  /**
    {
      pageNumber: 0,
      pageSize: 10,
      totalPages: 0,
      totalElements: 0
    }
   */

  const setPagination = (data) => {
    if (!data) return;

    setQueryParams((params) => {
      if (data?.pageNumber) {
        params.set('page', data?.pageNumber);
      }
      if (data?.pageSize) {
        params.set('size', data?.pageSize);
      }
      if (data?.totalElements !== undefined) {
        params.set('total', data?.totalElements);
      }
      return params;
    });
  };

  return {
    page,
    size,
    searchParam,
    fromDate,
    toDate,
    total,
    setFromDate,
    setToDate,
    setPage,
    setSize,
    setSearch,
    setPagination,
    rollbackPageByRecords
  };
};

export default useVisaUrlPagination;
