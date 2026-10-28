// --- third-party packages ---
import { useCallback, useMemo, useState } from 'react';
import { useMutation } from '@tanstack/react-query';

// --- other modules ---
import { notifyError } from '@accounting/utils/customToast';
import { useUserContext } from '@/context/UserProvider';
import securityAPI from '@/security/helpers/securityAPI';

// Per branch: the landing page counts only the pins the current branch's role
// can open, so pins hidden here (other branch, lost access) don't use a slot.
export const QUICK_ACCESS_LIMIT = 6;

// One endpoint for both directions: a body WITH the saved pin's `id` removes
// that pin, a body without one adds a new pin.
const ADD_REMOVE = {
  method: 'post',
  url: '/api/QuickAccess/QuickAccessAddRemove'
};
// Moves ONE saved pin to a new displayOrder; same body, `id` required.
const REORDER = { method: 'put', url: '/api/QuickAccess/QuickAccessReorder' };

const toPin = (item) => ({
  id: item?.id ?? null,
  menuId: item?.menuId ?? null,
  frontendRoute: item?.frontendRoute ?? null,
  displayOrder: Number(item?.displayOrder) || 0
});

// QuickAccessAddDto has additionalProperties: false, so send exactly its
// fields - and leave `id` out entirely on an add.
const toRequestBody = ({ id, menuId, frontendRoute, displayOrder }) => ({
  ...(id ? { id } : {}),
  menuId,
  frontendRoute,
  displayOrder
});

const byDisplayOrder = (a, b) => a.displayOrder - b.displayOrder;

// The display orders reordered pins take: the ones they already hold, handed
// out again in the new order, so pins hidden on this branch keep theirs. An
// add always goes last, so orders are unique - except after a reorder that
// failed midway (one call per pin, not atomic), which can leave two pins on
// one number. Forcing the slots strictly increasing heals that on the next
// reorder.
const toOrderSlots = (pins) =>
  pins
    .map((pin) => pin.displayOrder)
    .sort((a, b) => a - b)
    .reduce((slots, order) => {
      const previous = slots.length ? slots[slots.length - 1] : 0;
      return [...slots, Math.max(order, previous + 1)];
    }, []);

/**
 * The user's Quick access pins, as saved on the server. They arrive with the
 * user info (`quickAccessMenus` on GetUserInfobyToken); every add / remove /
 * reorder sends its request(s) and then refetches that, so the list always
 * shows what was saved.
 *
 * While a change is in flight the expected list is shown straight away
 * (`isSaving` true). Pin edits must stay disabled meanwhile: a just-added pin
 * has no `id` yet, and removing it would post a body without one - an add.
 *
 * @returns {{
 *   pins: { id, menuId, frontendRoute, displayOrder }[],
 *   isSaving: boolean,
 *   addPin: (page: { route: string, menuId: string | null }) => void,
 *   removePin: (pin: object) => void,
 *   reorderPins: (orderedPins: object[]) => void
 * }}
 */
const useQuickAccess = () => {
  const { userData, userRefetch } = useUserContext() ?? {};
  const [pendingPins, setPendingPins] = useState(null);

  const savedPins = useMemo(
    () => (userData?.quickAccessMenus ?? []).map(toPin).sort(byDisplayOrder),
    [userData?.quickAccessMenus]
  );

  const { mutateAsync } = useMutation(({ method, url, body }) =>
    securityAPI[method](url, body)
  );

  // Requests go one at a time, in order: a reorder is one call per moved pin,
  // and the backend should see them in sequence. The first failure stops it.
  const save = useCallback(
    async (requests, nextPins) => {
      setPendingPins(nextPins);
      try {
        for (const request of requests) {
          await mutateAsync(request);
        }
      } catch (error) {
        notifyError(
          error?.response?.data?.message || 'Quick access could not be updated.'
        );
      }
      // Either way: after a failure this shows what the server really holds.
      await userRefetch?.();
      setPendingPins(null);
    },
    [mutateAsync, userRefetch]
  );

  const isSaving = pendingPins !== null;

  const addPin = useCallback(
    (page) => {
      if (isSaving) return;
      if (!page?.menuId) {
        notifyError('This page cannot be pinned: its menu id is missing.');
        return;
      }
      // After every saved pin, including ones hidden on this branch.
      const pin = toPin({
        menuId: page.menuId,
        frontendRoute: page.route,
        displayOrder:
          Math.max(0, ...savedPins.map((item) => item.displayOrder)) + 1
      });
      void save(
        [{ ...ADD_REMOVE, body: toRequestBody(pin) }],
        [...savedPins, pin]
      );
    },
    [isSaving, savedPins, save]
  );

  const removePin = useCallback(
    (pin) => {
      if (isSaving) return;
      if (!pin?.id) {
        notifyError('This pin cannot be removed: it is missing.');
        return;
      }
      void save(
        [{ ...ADD_REMOVE, body: toRequestBody(pin) }],
        savedPins.filter((item) => item.id !== pin.id)
      );
    },
    [isSaving, savedPins, save]
  );

  // `orderedPins`: the pins shown on this branch, in their new order. Only the
  // ones whose displayOrder actually changes are sent.
  const reorderPins = useCallback(
    (orderedPins) => {
      if (isSaving || orderedPins.some((pin) => !pin?.id)) return;
      const slots = toOrderSlots(orderedPins);
      const moved = orderedPins
        .map((pin, index) => ({ ...pin, displayOrder: slots[index] }))
        .filter(
          (pin, index) => pin.displayOrder !== orderedPins[index].displayOrder
        );
      if (!moved.length) return;

      const movedById = new Map(moved.map((pin) => [pin.id, pin]));
      void save(
        moved.map((pin) => ({ ...REORDER, body: toRequestBody(pin) })),
        savedPins
          .map((pin) => movedById.get(pin.id) ?? pin)
          .sort(byDisplayOrder)
      );
    },
    [isSaving, savedPins, save]
  );

  return {
    pins: pendingPins ?? savedPins,
    isSaving,
    addPin,
    removePin,
    reorderPins
  };
};

export default useQuickAccess;
