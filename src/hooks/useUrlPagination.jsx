import { useSearchParams } from "react-router-dom";

const useUrlPagination = () => {
  const [queryParams, setQueryParams] = useSearchParams();
  const page = parseInt(queryParams.get("page")) || 1;
  const size = parseInt(queryParams.get("size")) || 10;
  const searchParam = queryParams.get("search") || "";

  const setPage = (page) => {
    setQueryParams((params) => {
      params.set("page", page);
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
      params.set("size", size);
      params.set("page", 1);
      return params;
    });
  };

  const setSearch = (search) => {
    setQueryParams((params) => {
      params.set("search", search);
      params.set("page", 1);
      return params;
    });
  };

  const setTerms = (terms) => {
    setQueryParams((params) => {
      Object.keys(terms).forEach((key) => {
        terms[key] ? params.set(key, terms[key]) : params.delete(key); // : to handle empty input cases
      });

      return params;
    });
  };

  const clearTerms = (terms) => {
    setQueryParams((params) => {
      Object.keys(terms).forEach((key) => {
        params.delete(key);
      });
    });
  };

  const getTerm = (key) => {
    return queryParams.get(key);
  };

  const getTermNames = () => {
    return Array.from(queryParams.keys());
  };

  return {
    page,
    size,
    searchParam,
    setPage,
    setSize,
    setSearch,
    setTerms,
    clearTerms,
    getTerm,
    getTermNames,
    rollbackPageByRecords,
  };
};

export default useUrlPagination;
