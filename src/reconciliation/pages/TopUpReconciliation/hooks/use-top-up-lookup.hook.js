// --- third-party packages ---
import { useMemo } from 'react';

// --- @reconciliation module ---
import useGET from '@reconciliation/hooks/use-get.hook';

// --- local ---
import { ENUM_QUERY_OPTIONS } from '../utils/topUpRun';

const useTopUpLookup = (
  endpoint,
  condition = true,
  toOption = (item) => item
) => {
  const { data, isFetching } = useGET(
    endpoint,
    null,
    condition,
    ENUM_QUERY_OPTIONS
  );

  const options = useMemo(
    () =>
      (Array.isArray(data?.data) ? data.data : [])
        .filter(Boolean)
        .map(toOption),
    [data, toOption]
  );

  return { options, loading: isFetching };
};

export default useTopUpLookup;
