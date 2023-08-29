import { useQuery } from "@tanstack/react-query";
import useUrlPagination from "../../../../hooks/useUrlPagination";

export const urlConstructor = (
	topic,
	context,
	pageNumber,
	pageSize,
	terms,
	getTerm
) => {
	let url = `/api/Report/Get${
		topic + context
	}?PageNumber=${pageNumber}&PageSize=${pageSize}`;

	terms?.forEach(term => {
		if (term !== "page" && term !== "size") {
			const termValue = getTerm(term);
			if (termValue?.length) url += `&${term}=${termValue}`;
		}
	});

	return url;
};

export const useGetAllFilterData = (topic, pageNumber, pageSize, terms) => {
	const { getTerm } = useUrlPagination();
	const url = urlConstructor(topic, "", pageNumber, pageSize, terms, getTerm);
	return useQuery([url]);
};

export const useDownloadFilterData = (
	topic,
	pageNumber,
	pageSize,
	terms,
	selectedDownload,
	getTerm
) => {
	let link = document.createElement("a");

	let url = urlConstructor(
		topic,
		"Export",
		pageNumber,
		pageSize,
		terms,
		getTerm
	);
	url += `&Type=${selectedDownload}`;
	link.href = url;

	let fileName = "";
	terms?.forEach(term => {
		const termValue = getTerm(term);
		if (termValue?.length) fileName += `-${term}=${termValue}`;
	});
	link.download = topic + fileName;
	(selectedDownload === "excel" || selectedDownload === "csv") && link.click();
};
