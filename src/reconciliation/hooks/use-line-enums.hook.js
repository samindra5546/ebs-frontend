// --- third-party packages ---
import { useMemo } from 'react';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import {
  toEnumNameMap,
  toEnumOptions
} from '@reconciliation/Utils/enumOptions';

/**
 * Lookup tables for the ints a reconciliation LINE carries.
 *
 * A line reports `lineType`, `ticketStatus`, `matchType`, `missingType` and
 * `portalEventType` as bare numbers with no accompanying name, so every one of
 * them renders as a meaningless digit without these. Five endpoints, but they
 * are tiny fixed lookups - cached here for the session (`staleTime: Infinity`)
 * so they are fetched once no matter how often the bucket tabs re-render.
 *
 * `enabled` gates all five together: they are only worth fetching once there
 * is a run whose lines might be shown.
 */

/** Lookups never change within a session, so never refetch them. */
const ENUM_QUERY_OPTIONS = { staleTime: Infinity, cacheTime: Infinity };

const useLineEnums = (enabled = true) => {
  const { data: lineTypes } = useGET(
    API.ENUM_LINE_TYPES,
    null,
    enabled,
    ENUM_QUERY_OPTIONS
  );
  const { data: ticketStatuses } = useGET(
    API.ENUM_TICKET_STATUSES,
    null,
    enabled,
    ENUM_QUERY_OPTIONS
  );
  const { data: matchTypes } = useGET(
    API.ENUM_MATCH_TYPES,
    null,
    enabled,
    ENUM_QUERY_OPTIONS
  );
  const { data: missingTypes } = useGET(
    API.ENUM_MISSING_TYPES,
    null,
    enabled,
    ENUM_QUERY_OPTIONS
  );
  const { data: portalEventTypes } = useGET(
    API.ENUM_PORTAL_EVENT_TYPES,
    null,
    enabled,
    ENUM_QUERY_OPTIONS
  );

  return useMemo(
    () => ({
      lineTypeNames: toEnumNameMap(toEnumOptions(lineTypes)),
      ticketStatusNames: toEnumNameMap(toEnumOptions(ticketStatuses)),
      matchTypeNames: toEnumNameMap(toEnumOptions(matchTypes)),
      missingTypeNames: toEnumNameMap(toEnumOptions(missingTypes)),
      portalEventTypeNames: toEnumNameMap(toEnumOptions(portalEventTypes))
    }),
    [lineTypes, ticketStatuses, matchTypes, missingTypes, portalEventTypes]
  );
};

export default useLineEnums;
