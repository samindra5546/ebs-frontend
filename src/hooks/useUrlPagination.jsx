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

  return {
    page,
    size,
    searchParam,
    setPage,
    setSize,
    setSearch,
  };
};

export default useUrlPagination;
