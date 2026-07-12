import { useMemo } from 'react';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import { ActionTypeNames } from '../../utils/constants';
import { getActiveBranch } from '../../../utilities/localStorage';

const UNPOSTED_VOUCHER_STALE_MS = 30 * 60 * 1000;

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
  const addParams = `&pageNumber=1&pageSize=20&isPosted=false&ignoreYearClose=true&isChecker=false&status=${ActionTypeNames.Pending}`;

  const url = allVoucherIDs ? `${baseURL}&${allVoucherIDs}${addParams}` : '';

  const { data, isFetching, isError, refetch } = useGET(url, null, !!url, false, {
    staleTime: UNPOSTED_VOUCHER_STALE_MS,
    cacheTime: UNPOSTED_VOUCHER_STALE_MS
  });

  const vouchers = data?.data?.data ?? [];

  return {
    vouchers,
    count: vouchers.length,
    isLoading: isFetching,
    isError,
    refetch
  };
};

export default useUnpostedVouchers;
