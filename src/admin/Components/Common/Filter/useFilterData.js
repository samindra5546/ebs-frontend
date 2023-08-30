import { useQuery } from "@tanstack/react-query";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import { BASE_URL } from "../../../../helper/API";
import axios from "axios";
import { getAccessToken } from "../../../../helper/localStorage";

export const FileClient = axios.create({
	baseURL: BASE_URL,
	headers: {
		Authorization: `Bearer ${getAccessToken()}`,
	},
	timeout: 3000,
	responseType: "blob",
});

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
	const response = useQuery([url]);
	const { data: mainData } = response.data || {};
	return { ...response, mainData };
};

export const useDownloadFilterData = async (
	topic,
	pageNumber,
	pageSize,
	terms,
	selectedDownload,
	getTerm
) => {
	let link = document.createElement("a");

	let apiEndpoint = urlConstructor(
		topic,
		"Export",
		pageNumber,
		pageSize,
		terms,
		getTerm
	);
	apiEndpoint += `&Type=${selectedDownload}`;

	const { data } = await FileClient.get(apiEndpoint);
	link.href = URL.createObjectURL(data);

	let fileName = "";
	terms?.forEach(term => {
		const termValue = getTerm(term);
		if (termValue?.length) fileName += `-${term}=${termValue}`;
	});
	link.download =
		topic + fileName + "." + (selectedDownload === "excel" ? "xls" : "csv");
	(selectedDownload === "excel" || selectedDownload === "csv") && link.click();
};
