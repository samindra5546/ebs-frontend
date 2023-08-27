import { useQuery } from "@tanstack/react-query";
import useUrlPagination from "../../../../hooks/useUrlPagination";

const urlConstructor = (topic, context, pageNumber, pageSize, terms) => {
  const { getTerm } = useUrlPagination();

  let url = `/api/${topic}/${context}?PageNumber=${pageNumber}&PageSize=${pageSize}`;

  terms.forEach((term) => {
    if (term !== "page" && term !== "size") {
      const termValue = getTerm(term);
      if (termValue?.length) url += `&${term}=${termValue}`;
    }
  });

  return url;
};

export const useGetAllFilterData = (topic, pageNumber, pageSize, terms = []) => {
  const url = urlConstructor(topic, "GetAll", pageNumber, pageSize, terms);
  return useQuery([url]);
};

export const useDownloadFilterData = (
  topic,
  pageNumber,
  pageSize,
  terms = [],
  selectedDownload
) => {
  const url = urlConstructor(topic, "Download", pageNumber, pageSize, terms);
  return useQuery([url], { enabled: Boolean(Number(selectedDownload)) });
};
