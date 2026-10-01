// --- local ---
import useGET from './use-get.hook';

/**
 * GET enabled only once `id` is truthy - for a by-id fetch driven by a
 * selection. Thin wrapper over useGET so both share one error/`isFetching`
 * contract.
 */
const useLazyGet = (apiEndpoint, id, queryParams = null) =>
  useGET(apiEndpoint, queryParams, Boolean(id));

export default useLazyGet;
