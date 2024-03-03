import { useQuery } from '@tanstack/react-query';
// import useUrlPagination from "../../../hooks/useUrlPagination";
import axios from 'axios';
import FileSaver from 'file-saver';
import { FLIGHT_ADMIN_BASE_URL } from '../../../../constants/ServerEndpoints';
import { getAccessToken } from '../../../../utilities/localStorage';
import { handleOnErrorValidationMessage } from '../../../helpers/validationMessageHandler';

const urlConstructor = (
  topic,
  context,
  FromDate,
  ToDate,
  pageNumber,
  pageSize
  // terms,
  // getTerm,
) => {
  let url = `/api/Report/Get${
    topic + context
  }?FromDate=${FromDate}&ToDate=${ToDate}&PageNumber=${pageNumber}&PageSize=${pageSize}`;

  // terms?.forEach((term) => {
  //   if (term !== "page" && term !== "size") {
  //     const termValue = getTerm(term);
  //     if (termValue?.length) url += `&${term}=${termValue}`;
  //   }
  // });

  return url;
};

export const useGetAllFilterData = (
  topic,
  FromDate,
  ToDate,
  pageNumber,
  pageSize
  // terms,
) => {
  // const { getTerm } = useUrlPagination();
  const url = urlConstructor(
    topic,
    '',
    FromDate,
    ToDate,
    pageNumber,
    pageSize
    // terms,
    // getTerm,
  );
  const response = useQuery([url], {
    onError: handleOnErrorValidationMessage
  });
  const { data: mainData } = response.data || {};
  return { ...response, mainData };
};

export const useDownloadFilterData = async (
  topic,
  FromDate,
  ToDate,
  pageNumber,
  pageSize,
  // terms,
  selectedDownload
  // getTerm,
) => {
  let apiEndpoint = urlConstructor(
    topic,
    'Export',
    FromDate,
    ToDate,
    pageNumber,
    pageSize
    // terms,
    // getTerm,
  );

  apiEndpoint += `&Type=${selectedDownload}`;
  try {
    const response = await axios.get(apiEndpoint, {
      baseURL: FLIGHT_ADMIN_BASE_URL,
      headers: {
        Authorization: `Bearer ${getAccessToken()}`
      },
      timeout: 3000,
      responseType: 'blob'
    });

    let fileName = '';
    // terms?.forEach((term) => {
    //   const termValue = getTerm(term);
    //   if (termValue?.length) fileName += `-${term}=${termValue}`;
    // });
    const fullFileName =
      topic + fileName + '.' + (selectedDownload === 'CSV' ? 'csv' : 'xlsx');

    var file = new File([response?.data], fullFileName, {
      type: response.headers.get('Content-Type')
    });
    FileSaver.saveAs(file);
  } catch (error) {
    error.response.data.text().then((value) => {
      let e = JSON.parse(value);
      handleOnErrorValidationMessage({ response: { data: e } });
    });
  }
};
