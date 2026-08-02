import { useMemo } from 'react';
import { getActiveBranch } from '@/utilities/localStorage';
import { API } from '@accounting/api/endpoints';
import useGET from '@accounting/hooks/use-get.hook';
import { ActionTypeNames } from '@accounting/utils/constants';

const convertArrayToQueryString = (key, array) => {
  if (Array.isArray(array) && array.length > 0) {
    return `${encodeURIComponent(key)}=${array.join(',')}`;
  }
  return '';
};

const useUnpostedVouchers = () => {
  const activeBranch = getActiveBranch();

  const { data: voucherIdsData } = useGET(API.DOCUMENT_TYPES_DD, {
    typeId: null
  });

  const allVoucherIDs = useMemo(
    () =>
      convertArrayToQueryString(
        'voucherCategoryIds',
        voucherIdsData?.data?.map((item) => item?.id)
      ),
    [voucherIdsData?.data]
  );

  const baseURL = `${API.ModuleWiseTransactionReport}?branchIds=${activeBranch?.branchId}&currencyCode=${activeBranch?.currencyCode}`;
  const addParams = `&pageNumber=1&pageSize=1000&isPosted=false&ignoreYearClose=true&isChecker=false&status=${ActionTypeNames.Pending}`;

  const url =
    allVoucherIDs && activeBranch?.branchId
      ? `${baseURL}&${allVoucherIDs}${addParams}`
      : '';

  const { data, isFetching, isError, refetch } = useGET(url, null, !!url, true);

  const vouchers = data?.data?.data ?? [];
  const count = data?.data?.totalRecords ?? vouchers.length;

  return {
    vouchers,
    count,
    isLoading: isFetching,
    isError,
    refetch
  };
};

export default useUnpostedVouchers;

