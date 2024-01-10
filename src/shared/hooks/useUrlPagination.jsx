import { useSearchParams } from 'react-router-dom';

const useUrlPagination = () => {
  const [queryParams, setQueryParams] = useSearchParams();
  const page = parseInt(queryParams.get('page')) || 1;
  const size = parseInt(queryParams.get('size')) || 10;
  const total = parseInt(queryParams.get('total') || 0);
  const searchParam = queryParams.get('search') || '';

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
    total,
    setPage,
    setSize,
    setSearch,
    setPagination,
    rollbackPageByRecords
  };
};

export default useUrlPagination;
