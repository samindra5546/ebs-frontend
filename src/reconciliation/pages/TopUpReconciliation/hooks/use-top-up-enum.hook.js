// --- third-party packages ---
import { useMemo } from 'react';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';

// --- local ---
import { ENUM_QUERY_OPTIONS } from '../utils/topUpRun';

const useTopUpEnum = (name, condition = true) => {
  const { data } = useGET(
    `${API.TOPUP_ENUM}/${name}`,
    null,
    condition,
    ENUM_QUERY_OPTIONS
  );

  return useMemo(() => {
    const items = (Array.isArray(data?.data) ? data.data : []).filter(
      (item) => item?.value !== null && item?.value !== undefined
    );
    return {
      items,
      options: items.map((item) => ({ id: item.value, name: item.name })),
      names: new Map(items.map((item) => [String(item.value), item.name])),
      codes: new Map(items.map((item) => [String(item.value), item.code]))
    };
  }, [data]);
};

export default useTopUpEnum;
