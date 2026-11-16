// --- third-party packages ---
import React, { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { MdDelete, MdDeleteSweep, MdRefresh } from 'react-icons/md';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useDelete from '@accounting/hooks/use-delete';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

/**
 * Cache Master (/cache-master) - lists the backend's cache keys and removes
 * them. Three ways to remove, two endpoints:
 *
 * - a row's delete      -> Cache/RemoveByKey?key=<full key>&isPrefix=false
 * - "Remove matching"   -> Cache/RemoveByKey?key=<typed text>&isPrefix=true
 * - "Remove All"        -> Cache/RemoveAll
 *
 * The user never sets isPrefix: the button they press decides it.
 *
 * The prefix box also filters the list with the same startsWith rule, so the
 * rows on screen are the keys "Remove matching" will take. That preview
 * assumes the backend's prefix match is a plain case-sensitive startsWith.
 */

const PREFIX_FIELD = 'keyPrefix';

const pluralKeys = (count) => `${count} ${count === 1 ? 'key' : 'keys'}`;

// DataTable's auto-fill scales every column by the same ratio but then clamps
// each to its maxSize (default 400), so with the default cap the spare width
// all lands in SL. The key column lifts its own cap to take it instead.
const columns = [
  {
    header: 'SL',
    accessorKey: 'slNo',
    size: 50,
    cell: ({ row }) => row.index + 1,
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false,
    meta: { hideInToggler: true }
  },
  {
    header: 'Key',
    accessorKey: 'key',
    size: 700,
    maxSize: 4000
  }
];

const CacheMaster = () => {
  const { CONFIG_TITLE_TXT, CACHE_MENU, CACHE_LIST } = BREADCRUMB_TEXT.audit;
  const { hasViewPermission, hasDeletePermission } = useAccessPermission();

  // noCache: someone else may have cleared or rebuilt keys since the last
  // visit, so the list is always re-read.
  const { data, isLoading, isFetching, isError, error, refetch } = useGET(
    API.CACHE_KEYS,
    null,
    hasViewPermission,
    true
  );

  const keys = useMemo(() => data?.data?.keys ?? [], [data]);
  const totalKeys = data?.data?.totalKeys ?? keys.length;

  const {
    control,
    watch,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm({ defaultValues: { [PREFIX_FIELD]: '' } });

  // Pasted text often carries stray spaces; a key never starts or ends with one.
  const prefix = (watch(PREFIX_FIELD) ?? '').trim();

  const matchingKeys = useMemo(
    () => (prefix ? keys.filter((key) => key.startsWith(prefix)) : keys),
    [keys, prefix]
  );
  const rows = useMemo(
    () => matchingKeys.map((key) => ({ key })),
    [matchingKeys]
  );

  const reloadKeys = () => refetch();
  const { mutate: removeByKey, isLoading: isRemovingByKey } = useDelete(
    API.CACHE_REMOVE_BY_KEY,
    reloadKeys
  );
  const { mutate: removeAll, isLoading: isRemovingAll } = useDelete(
    API.CACHE_REMOVE_ALL,
    reloadKeys
  );
  const isBusy = isRemovingByKey || isRemovingAll;

  // The backend's message when it sends one, else ours.
  const toastRemoved = (response, fallback) =>
    notifySuccess(response?.data?.message || fallback);

  const handleRemoveKey = ({ key }) => {
    if (!key || isBusy) return;
    deleteConfirmation({
      text: `"${key}" will be removed from the cache.`
    }).then(({ isConfirmed }) => {
      if (!isConfirmed) return;
      removeByKey(
        { params: { key, isPrefix: false } },
        {
          onSuccess: (response) =>
            toastRemoved(response, `Removed "${key}" from the cache`)
        }
      );
    });
  };

  const canRemoveByPrefix =
    hasDeletePermission && !isBusy && !!prefix && matchingKeys.length > 0;

  const handleRemoveByPrefix = () => {
    if (!canRemoveByPrefix) return;
    const key = prefix;
    const count = matchingKeys.length;
    deleteConfirmation({
      text: `${pluralKeys(count)} starting with "${key}" will be removed from the cache.`
    }).then(({ isConfirmed }) => {
      if (!isConfirmed) return;
      removeByKey(
        { params: { key, isPrefix: true } },
        {
          onSuccess: (response) => {
            toastRemoved(response, `Removed keys starting with "${key}"`);
            reset();
          }
        }
      );
    });
  };

  const handleRemoveAll = () => {
    if (isBusy) return;
    deleteConfirmation({
      text: `Every cache key (${pluralKeys(totalKeys)}) will be removed.`
    }).then(({ isConfirmed }) => {
      if (!isConfirmed) return;
      // `{}` = no id and no query: a bare DELETE Cache/RemoveAll.
      removeAll(
        {},
        {
          onSuccess: (response) => {
            toastRemoved(response, 'Removed every cache key');
            reset();
          }
        }
      );
    });
  };

  // DataTable renders an action only when its `isShow(row)` allows it; it does
  // not hide by componentCode, so the permission check lives here.
  const actionIcons = [
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleRemoveKey,
      bgColor: 'btn-danger',
      tooltip: 'Remove',
      testId: 'remove',
      isShow: () => hasDeletePermission
    }
  ];

  let prefixHint =
    'Type or paste a key, or the start of one. Every key that starts with it is removed together.';
  if (prefix) {
    prefixHint =
      matchingKeys.length > 0
        ? `${matchingKeys.length} of ${pluralKeys(keys.length)} start with "${prefix}". The list below is what will be removed.`
        : `No key starts with "${prefix}".`;
  }

  return (
    <>
      <AccPageTitle motherMenu={CONFIG_TITLE_TXT} activeMenu={CACHE_MENU} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* Same markup as CommonCardHeader, which has no slot for these
                two buttons. */}
            <div className="odoo-card-header" data-testid="card-header">
              <h4 className="odoo-card-title" data-testid="card-header-title">
                {CACHE_LIST}
              </h4>

              <div className="odoo-card-header-actions">
                {hasViewPermission && data && (
                  <span
                    className="odoo-badge odoo-badge--muted"
                    data-testid="cache-key-count">
                    {pluralKeys(totalKeys)}
                  </span>
                )}

                <button
                  type="button"
                  className="btn btn-secondary odoo-btn"
                  data-testid="cache-refresh"
                  disabled={!hasViewPermission || isFetching}
                  onClick={reloadKeys}>
                  <MdRefresh size={18} aria-hidden="true" />
                  <span>Refresh</span>
                </button>

                <button
                  type="button"
                  className="btn btn-danger odoo-btn"
                  data-testid="cache-remove-all"
                  disabled={
                    !hasViewPermission ||
                    !hasDeletePermission ||
                    isBusy ||
                    keys.length === 0
                  }
                  onClick={handleRemoveAll}>
                  <MdDeleteSweep size={18} aria-hidden="true" />
                  <span>Remove All</span>
                </button>
              </div>
            </div>

            <div className="card-body">
              {hasViewPermission ? (
                <>
                  <form
                    className="mb-3"
                    data-testid="cache-prefix-form"
                    onSubmit={handleSubmit(handleRemoveByPrefix)}>
                    <div className="row g-2 align-items-start">
                      <div className="col-md-8 col-lg-6">
                        <CommonInputFields
                          type="text"
                          name={PREFIX_FIELD}
                          label="Remove keys starting with"
                          placeholder="e.g. system-configuration"
                          control={control}
                          errors={errors}
                          helpingText={prefixHint}
                          noBottomMargin
                        />
                      </div>
                      <div className="col-auto">
                        <button
                          type="submit"
                          className="btn btn-danger odoo-btn"
                          data-testid="cache-remove-prefix"
                          disabled={!canRemoveByPrefix}>
                          <MdDeleteSweep size={18} aria-hidden="true" />
                          <span>
                            Remove matching
                            {prefix ? ` (${matchingKeys.length})` : ''}
                          </span>
                        </button>
                      </div>
                    </div>
                  </form>

                  {isError && (
                    <div
                      className="mb-2 small text-danger"
                      data-testid="cache-load-error">
                      {error?.message || 'Could not load the cache keys.'}
                    </div>
                  )}

                  {/* The prefix box is the only filter: DataTable's own search
                      would be a second box with different (contains) rules. */}
                  <DataTable
                    columns={columns}
                    data={rows}
                    actionIcons={actionIcons}
                    isActionSticky={true}
                    isLoading={isLoading}
                    isHeaderSticky={true}
                    showTableTools={false}
                    canPaginate={false}
                    testId="cache-key-list"
                  />
                </>
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CacheMaster;
