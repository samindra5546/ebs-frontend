// --- third-party packages ---
import { useQuery } from '@tanstack/react-query';

// --- other modules ---
import { ACCOUNTING_BASE_URL } from '@/constants/ServerEndpoints';
import { getFileUrl } from '@/utilities/fileUrlUtils';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';

// --- local ---
import useObjectUrl from './useObjectUrl';
import { userImageKey } from './userPictureConfig';

/**
 * An <img> src for a user's profile picture / cover photo record.
 *
 * The files sit in the private bucket, served by the accounting service's
 * protected `/api/File/Download` - the same route and the same authenticated
 * blob download as the company logo (useSyncPdfCompany). A bare <img src>
 * cannot send the Bearer token, so the bytes are pulled through
 * accountingAxiosInstance and shown from a blob: URL.
 *
 * Cached per file path: every upload gets a new path (a fresh GUID file
 * name), so a changed picture is a new key and is never served stale.
 * `responseType: 'blob'` is required - without it axios decodes the body as
 * text. Null while loading, when there is no picture, or when the download
 * fails, so every display falls back to its placeholder.
 *
 * `enabled: false` holds the download back (a long list fetches a row's
 * picture only once that row nears the screen). Defaults to true.
 */
const useUserImageSrc = (record, { enabled = true } = {}) => {
  const key = userImageKey(record);
  const { data: blob } = useQuery(
    ['user-picture', key],
    ({ signal }) =>
      accountingAxiosInstance
        .get(getFileUrl(ACCOUNTING_BASE_URL, key, false), {
          responseType: 'blob',
          signal
        })
        .then(({ data }) => data),
    {
      enabled: Boolean(key) && enabled,
      staleTime: Infinity,
      cacheTime: 10 * 60 * 1000,
      retry: false,
      refetchOnWindowFocus: false
    }
  );

  return useObjectUrl(key ? (blob ?? null) : null);
};

export default useUserImageSrc;
