import { useLocation, useNavigate } from 'react-router-dom';

const useUrlPagination = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state || {};

  const page = Number.isInteger(state.page) && state.page > 0 ? state.page : 1;
  const size = Number.isInteger(state.size) && state.size > 0 ? state.size : 10;
  const searchParam = typeof state.searchParam === 'string' ? state.searchParam : '';

  const updateState = (partialState) => {
    navigate(location.pathname, {
      state: { ...state, ...partialState },
      replace: true
    });
  };

  const setPage = (value) => {
    if (Number.isInteger(value) && value > 0) {
      updateState({ page: value });
    }
  };

  const setSize = (value) => {
    if (Number.isInteger(value) && value > 0) {
      updateState({ size: value, page: 1 });
    }
  };

  const setSearch = (value) => {
    if (typeof value === 'string') {
      updateState({ searchParam: value, page: 1 });
    }
  };

  const rollbackPageByRecords = (recordCount) => {
    if (
      Number.isInteger(recordCount) &&
      recordCount >= 0 &&
      page > 1 &&
      (page - 1) * size >= recordCount
    ) {
      setPage(page - 1);
    }
  };

  return {
    page,
    size,
    searchParam,
    setPage,
    setSize,
    setSearch,
    rollbackPageByRecords
  };
};

export default useUrlPagination;
