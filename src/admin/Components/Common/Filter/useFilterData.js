import { useQuery } from "@tanstack/react-query";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import { BASE_URL } from "../../../../helper/API";
import axios from "axios";
import { getAccessToken } from "../../../../helper/localStorage";
import FileSaver from "file-saver";

export const FileClient = axios.create({
	baseURL: BASE_URL,
	headers: {
		Authorization: `Bearer ${getAccessToken()}`,
	},
	timeout: 3000,
	responseType: "blob",
});

const urlConstructor = (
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
	let apiEndpoint = urlConstructor(
		topic,
		"Export",
		pageNumber,
		pageSize,
		terms,
		getTerm
	);
	apiEndpoint += `&Type=${selectedDownload}`;
	const response = await FileClient.get(apiEndpoint);

	let fileName = "";
	terms?.forEach(term => {
		const termValue = getTerm(term);
		if (termValue?.length) fileName += `-${term}=${termValue}`;
	});
	const fullFileName = topic + fileName + "." + selectedDownload;

	console.log("Full File Name");
	console.log(fullFileName);

	var file = new File([response?.data], fullFileName, {
		type: response.headers.get("Content-Type"),
	});
	FileSaver.saveAs(file);
};
