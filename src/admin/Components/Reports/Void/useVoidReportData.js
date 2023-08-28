import { useQuery } from "@tanstack/react-query";
import useUrlPagination from "../../../../hooks/useUrlPagination";

const urlConstructor = (context, pageNumber, pageSize, terms) => {
  const { getTerm } = useUrlPagination();

  let url = `/api/VoidReport/${context}?PageNumber=${pageNumber}&PageSize=${pageSize}`;

  terms.forEach((term) => {
    if (term !== "page" && term !== "size") {
      const termValue = getTerm(term);
      if (termValue?.length) url += `&${term}=${termValue}`;
    }
  });

  return url;
};

export const useGetAllVoidReportData = (pageNumber, pageSize, terms = []) => {
  const url = urlConstructor("GetAll", pageNumber, pageSize, terms);
  return useQuery([url]);
};

export const useDownloadVoidReportData = (
  pageNumber,
  pageSize,
  terms = [],
  selectedDownload
) => {
  const url = urlConstructor("Download", pageNumber, pageSize, terms);
  return useQuery([url], { enabled: Boolean(Number(selectedDownload)) });
};
