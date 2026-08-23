import { API } from '@accounting/api/endpoints';
import useGET from '@accounting/hooks/use-get.hook';
import { setAmountSeparator } from '@/utilities/localStorage';
import { useEffect } from 'react';

const useSyncAmountSeparator = (enabled = false) => {
  const { data } = useGET(API.GetAmountSeparator, {}, enabled);

  const separator = data?.data ?? null;

  useEffect(() => {
    if (separator?.code) setAmountSeparator(separator);
  }, [separator?.code, separator?.name]);
};

export default useSyncAmountSeparator;
