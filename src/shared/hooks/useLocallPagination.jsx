import { useState } from 'react';

const useLocalPagination = () => {
  const [localPagination, setLocalPagination] = useState({
    page: 1,
    size: 10,
    total: 0,
    search: ''
  });

  const setPage = (page) => {
    setLocalPagination((prevState) => ({
      ...prevState,
      page
    }));
  };

  const rollbackPageByRecords = (records) => {
    if (!records) return;

    if (
      localPagination.page > 1 &&
      localPagination.page * localPagination.size - localPagination.size >=
        records
    ) {
      setPage(localPagination.page - 1);
    }
  };

  const setSize = (size) => {
    setLocalPagination((prevState) => ({
      ...prevState,
      page: 1,
      size
    }));
  };

  const setSearch = (search) => {
    setLocalPagination((prevState) => ({
      ...prevState,
      page: 1,
      search
    }));
  };

  const setPagination = (data) => {
    if (!data) return;

    const _data = {};

    if (typeof data?.pageNumber === 'number') {
      _data.page = data.pageNumber;
    }

    if (typeof data?.pageSize === 'number') {
      _data.size = data.pageSize;
    }

    if (typeof data?.totalElements === 'number') {
      _data.total = data.totalElements;
    }

    setLocalPagination((prevState) => ({ ...prevState, ..._data }));
  };

  return {
    page: localPagination.page,
    size: localPagination.size,
    searchParam: localPagination.search,
    total: localPagination.total,
    setPage,
    setSize,
    setSearch,
    setPagination,
    rollbackPageByRecords
  };
};

export default useLocalPagination;

