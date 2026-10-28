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
const QUICK_ACCESS_ENDPOINT = '/api/QuickAccess/QuickAccessAddRemove';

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

/**
 * The user's Quick access pins, as saved on the server. They arrive with the
 * user info (`quickAccessMenus` on GetUserInfobyToken); every add/remove posts
 * one pin and then refetches that, so the list always shows what was saved.
 *
 * While a change is in flight the expected list is shown straight away
 * (`isSaving` true). Pin edits must stay disabled meanwhile: a just-added pin
 * has no `id` yet, and removing it would post a body without one - an add.
 *
 * @returns {{
 *   pins: { id, menuId, frontendRoute, displayOrder }[],
 *   isSaving: boolean,
 *   addPin: (page: { route: string, menuId: string | null }) => void,
 *   removePin: (pin: object) => void
 * }}
 */
const useQuickAccess = () => {
  const { userData, userRefetch } = useUserContext() ?? {};
  const [pendingPins, setPendingPins] = useState(null);

  const savedPins = useMemo(
    () =>
      (userData?.quickAccessMenus ?? [])
        .map(toPin)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [userData?.quickAccessMenus]
  );

  const { mutateAsync } = useMutation((body) =>
    securityAPI.post(QUICK_ACCESS_ENDPOINT, body)
  );

  const save = useCallback(
    async (body, nextPins) => {
      setPendingPins(nextPins);
      try {
        await mutateAsync(body);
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
      void save(toRequestBody(pin), [...savedPins, pin]);
    },
    [isSaving, savedPins, save]
  );

  const removePin = useCallback(
    (pin) => {
      if (isSaving) return;
      if (!pin?.id) {
        notifyError('This pin cannot be removed: its id is missing.');
        return;
      }
      void save(
        toRequestBody(pin),
        savedPins.filter((item) => item.id !== pin.id)
      );
    },
    [isSaving, savedPins, save]
  );

  return { pins: pendingPins ?? savedPins, isSaving, addPin, removePin };
};

export default useQuickAccess;
