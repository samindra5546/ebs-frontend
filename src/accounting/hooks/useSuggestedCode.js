// --- third-party packages ---
import { useCallback, useEffect, useRef } from 'react';

// --- @accounting module ---
import useGET from '@accounting/hooks/use-get.hook';

/**
 * Pre-fills a party's own code field (Customer / Supplier / Employee / Feeder)
 * with the next code the backend suggests, when an ADD form opens.
 *
 * The suggestion is only a default - the field stays editable and the user may
 * keep it or type their own. So it is written ONLY when the field is empty or
 * still holds the previous suggestion untouched; anything the user typed wins,
 * even if the response lands after they started typing.
 *
 * - `enabled` should be true for add mode only. An edit form keeps the record's
 *   own code and never calls the endpoint.
 * - `noCache`: every time the add form opens it asks again, because the next
 *   free code moves on as soon as one is saved. The previous response is shown
 *   until the fresh one lands, and is then replaced if the user has not touched
 *   it.
 * - On failure (endpoint not deployed yet, network) nothing is written and the
 *   field simply starts empty, as it did before this existed.
 * - Written without `shouldDirty`: the suggestion is part of the form's
 *   starting state, so it must not by itself enable the forms whose Clear /
 *   Submit wait for `isDirty`.
 *
 * Returns `applySuggestion`, for a Clear handler to put the suggestion back
 * after `reset()` - Clear returns the add form to how it opened.
 */
const useSuggestedCode = ({
  endpoint,
  responseKey,
  fieldName,
  enabled,
  getValues,
  setValue
}) => {
  const { data } = useGET(endpoint, null, enabled, true);
  const suggestedCode = data?.data?.[responseKey] ?? '';

  const lastSuggestedRef = useRef('');

  const writeSuggestion = useCallback(() => {
    lastSuggestedRef.current = suggestedCode;
    setValue(fieldName, suggestedCode);
  }, [fieldName, setValue, suggestedCode]);

  useEffect(() => {
    if (!enabled || !suggestedCode) return;

    const current = getValues(fieldName);
    if (current && current !== lastSuggestedRef.current) return;

    writeSuggestion();
  }, [enabled, suggestedCode, fieldName, getValues, writeSuggestion]);

  const applySuggestion = useCallback(() => {
    if (!enabled || !suggestedCode) return;
    writeSuggestion();
  }, [enabled, suggestedCode, writeSuggestion]);

  return { suggestedCode, applySuggestion };
};

export default useSuggestedCode;
