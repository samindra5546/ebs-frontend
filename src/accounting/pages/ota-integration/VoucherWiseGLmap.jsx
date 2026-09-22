// --- third-party packages ---
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Table } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';
import useGET from '@accounting/hooks/use-get.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { ChartOfAccounts } from '@accounting/utils/constants';
import { notifySuccess, notifyWarning } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
import ExistingInvoicePreview from './ExistingInvoicePreview';
import { transactionDataTransform } from './voucherMapPreview';

const voucherWiseGLmapSchema = yup.object().shape({
  voucherTypeId: yup.string().trim().required('Select a voucher type'),

  /**
   * Every row must carry a Mapped GL.
   *
   * `string()`, never `number()` - a chartofAccountId is a GUID, and
   * `number()` would silently fail validation on a value the dropdown shows as
   * correct (see .claude/memory/api-payload-guards.md on the int-ID -> GUID
   * migration).
   *
   * No redundant `.nullable()`: verified against the installed yup 1.7.1 that
   * a null value reports THIS message rather than a "cannot be null" type
   * error, with or without it. The cleared control writes null, so that is the
   * case that matters.
   *
   * Note this validates EVERY row, not only edited ones - so a row that
   * arrives from the API already unmapped blocks the save until it is mapped.
   * That is the point of the screen, but it does mean one unmapped row gates
   * edits to the others.
   */
  rows: yup.array().of(
    yup.object().shape({
      chartofAccountId: yup.string().required('Mapped GL is required')
    })
  )
});

/**
 * Required marker for the New Map table header.
 *
 * The header is the only label these cells have - `CommonInputFields` is given
 * no `label` inside the table, so an asterisk on the input itself would have
 * nothing to attach to. (The sibling screen carries its own copy of this; it is
 * five lines of presentational markup with nothing to drift.)
 */
const RequiredMark = ({ title = 'Required' }) => (
  <span className="text-danger ms-1" title={title}>
    *
  </span>
);

/**
 * Rows come back carrying `voucherParticularName`, and the sibling screen
 * orders by it - same key here so the two previews list the same voucher in the
 * same order.
 */
const PARTICULAR_SORT_KEY = 'voucherParticularName';

/**
 * `accTypeId` arrives as an int; the table shows the name.
 *
 * DERIVED from `ChartOfAccounts` rather than hand-written as a second literal
 * map. `postingKeyTypesMap` is that second literal in this codebase and it
 * drifted - Employee was added to `postingKeyTypes` but not to the map, so
 * every `.get(6)` rendered blank. Inverting the source object cannot drift.
 */
const ACCOUNT_TYPE_NAME_BY_ID = Object.fromEntries(
  Object.entries(ChartOfAccounts).map(([name, id]) => [id, name])
);

/**
 * `accountNo - accName`, the label both GL lists render.
 *
 * Module scope because there are now TWO lists (all GLs, and recon-only GLs)
 * and a row can be offered either - they have to look identical.
 */
/** One pass, grouped by `accTypeId` - used for both GL lists. */
const bucketByAccType = (items = []) => {
  const groups = new Map();

  items.forEach((item) => {
    const key = item?.accTypeId ?? null;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  });

  return groups;
};

const withDisplayName = (item) => ({
  ...item,
  name:
    item?.accountNo && item?.accName
      ? `${item.accountNo} - ${item.accName}`
      : item?.accName || item?.accountNo || 'Unknown'
});

/**
 * Voucher Wise GL Map.
 *
 * The Voucher Type selector, the page title and the permission gate are lifted
 * from VoucherTypeParticularMapCreate so both ACC Integration map screens open
 * the same way - same card/row markup, same searchableDropdown wiring
 * (labelKey/valueKey/isClearable/optionMaxWidth), same UnauthorizedError
 * fallback.
 *
 * The preview is not a copy but the SAME component (ExistingInvoicePreview)
 * reading the SAME endpoint through the SAME transform - see
 * voucherMapPreview.js.
 *
 * New Map is this screen's own job: one row per map entry, with GL Text and
 * Account Type as read-only context and Mapped GL editable, saved back as a
 * bulk PUT.
 */
const VoucherWiseGLmap = () => {
  const { hasUpdatePermission } = useAccessPermission();

  const { INTEGRATION_TITLE_TXT, VOUCHER_WISE_GL_MAP } =
    BREADCRUMB_TEXT.otaIntegration;

  const [accordionPreview, setAccordionPreview] = useState(null);

  // What the API last returned, keyed by map-row id. The submit diffs against
  // this so an untouched row is never re-sent - `isDirty` can't serve here,
  // since `replace()` marks the whole array dirty on every load.
  const baselineRef = useRef({});

  const {
    control,
    setValue,
    watch,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(voucherWiseGLmapSchema),
    defaultValues: { voucherTypeId: '', rows: [] }
  });

  const { fields, replace } = useFieldArray({ control, name: 'rows' });

  const selectedVoucherTypeId = watch('voucherTypeId');

  const { data: voucherTypeDropdownList } = useGET(
    `${API.DROPDOWN_VOUCHER_TYPE}`
  );

  // Same label shape as VoucherTypeParticularMapCreate - "<name> - (<code>)".
  const VoucherTypeOptions =
    voucherTypeDropdownList?.data?.map((item) => ({
      id: item?.id,
      name: `${item?.name} - (${item?.code})`
    })) ?? [];

  // The voucher-type -> Chart of Account map for the picked type. Gated on the
  // selection, so nothing is fetched until one is made.
  const {
    data: voucherTypeGlMap,
    isLoading: isLoadingMap,
    refetch
  } = useGET(
    `${API.GET_OPERATION_TYPE_MAP}?voucherTypeId=${selectedVoucherTypeId}`,
    null,
    Boolean(selectedVoucherTypeId)
  );

  // Every GL, for the Mapped GL column. Fetched once, not per row.
  const { data: coaResp } = useGET(
    `${API.GlCode}?allowedTransaction=a&getAll=true&isPrivateGl=true`
  );

  const coaOptions = useMemo(
    () => coaResp?.data?.map(withDisplayName) ?? [],
    [coaResp]
  );

  /**
   * The GL list bucketed by `accTypeId`, so the Mapped GL column can offer a
   * row only the accounts matching its own Account Type.
   *
   * ONE pass over the list here, then an O(1) lookup per row - rather than a
   * `.filter()` inside each row, which is N passes over the same few thousand
   * accounts on every render. That is what makes the per-row constraint free
   * rather than the heavy thing it looks like.
   */
  const coaOptionsByAccType = useMemo(
    () => bucketByAccType(coaOptions),
    [coaOptions]
  );

  /**
   * A recon-only view of the SAME in-memory list - no second request.
   *
   * A map row with `isIdentifierRequired` resolves its account through a recon
   * GL, so only `isReconGL` accounts are valid there. Bucketed the same way, so
   * the per-row lookup stays O(1) whichever pool a row draws from.
   *
   * Strict `=== true`: the flag is a real boolean on these records, and a loose
   * check would let a missing one through as a recon GL.
   */
  const reconCoaOptions = useMemo(
    () => coaOptions.filter((item) => item?.isReconGL === true),
    [coaOptions]
  );

  const reconCoaOptionsByAccType = useMemo(
    () => bucketByAccType(reconCoaOptions),
    [reconCoaOptions]
  );

  const { dimensionFields } = useCompanyDimensions();

  // Recomputed when EITHER input lands: dimensionFields loads independently of
  // the map request, so baking the names in once inside a fetch callback would
  // race it and leave every dimension blank - the same trap InvoiceList/General
  // hit (see .claude/memory/voucher-report-display-fixes.md).
  const previewDetails = useMemo(
    () =>
      transactionDataTransform(
        voucherTypeGlMap?.data,
        dimensionFields,
        PARTICULAR_SORT_KEY
      ),
    [voucherTypeGlMap, dimensionFields]
  );

  // One editable row per map entry. Built off the same ordered list the preview
  // uses, so the table and the invoice above it read top-to-bottom alike.
  //
  // A recon row's mapped GL is also SANITISED here: the rule is strict - an
  // `isIdentifierRequired` row must resolve to a recon account of its own
  // Account Type - so a stored value that is not one is dropped rather than
  // carried in. Existing data has such rows (a recon row mapped to a non-recon
  // GL), and keeping the value would leave the screen able to re-submit it.
  // Cleared, the row renders unmapped and the `chartofAccountId` required rule
  // blocks the save until a valid recon GL is picked.
  //
  // Held back until the GL list has actually arrived: before that every lookup
  // misses and every recon row would be cleared, only to be restored on the
  // next pass. `previewDetails` still holds the original value either way, so
  // nothing is lost by waiting.
  const loadedRows = useMemo(
    () =>
      previewDetails.map((item) => {
        const needsRecon = item?.isIdentifierRequired === true;
        const accTypeId = item?.accTypeId ?? null;
        const mapped = item?.chartofAccountId ?? null;

        const isAllowed =
          !needsRecon ||
          !mapped ||
          !coaOptions.length ||
          (reconCoaOptionsByAccType.get(accTypeId) ?? []).some(
            (gl) => gl?.id === mapped
          );

        return {
          mapId: item?.id,
          glText: item?.glText ?? '',
          accTypeId,
          // Drives the Recon column AND narrows that row's Mapped GL list to
          // recon accounts. It is read-only context, never edited - and it
          // cannot reach the payload either, since onSubmit builds each entry
          // from named keys rather than spreading the row.
          isIdentifierRequired: needsRecon,
          chartofAccountId: isAllowed ? mapped : null
        };
      }),
    [previewDetails, coaOptions, reconCoaOptionsByAccType]
  );

  /**
   * Each row's allowed GLs, index-aligned to `loadedRows`.
   *
   *  - `isIdentifierRequired` on the row -> recon accounts of its own Account
   *    Type, and nothing else. STRICT: no out-of-set value is carried in, and
   *    none can be - `loadedRows` has already dropped any stored value that
   *    was not one of these, so the control and the form state agree.
   *  - no Account Type on the row -> no type constraint, offer the whole pool
   *    (recon-only or all, per the above). Those rows were mapped straight to
   *    an account without going through the glText/accType route, so there is
   *    nothing to constrain them to.
   *  - otherwise -> only that type's accounts, PLUS the row's currently mapped
   *    GL even when it is a different type. Existing data has such rows, and
   *    dropping it from the list would blank the control while the value was
   *    still in form state - the table would then be showing something
   *    different from what it would submit. This leniency is deliberately NOT
   *    extended to recon rows, whose rule is a hard one.
   *
   * Keyed on the LOADED value rather than the live one, so this is computed
   * once per load: the user can only ever pick from the allowed set, so the
   * loaded value is the only out-of-type one possible.
   */
  const rowOptions = useMemo(
    () =>
      loadedRows.map((row) => {
        const needsRecon = row?.isIdentifierRequired === true;
        const pool = needsRecon ? reconCoaOptions : coaOptions;
        const poolByAccType = needsRecon
          ? reconCoaOptionsByAccType
          : coaOptionsByAccType;

        if (!row?.accTypeId) return pool;

        const allowed = poolByAccType.get(row.accTypeId) ?? [];

        // Recon rows end here: only recon accounts of this type are offerable,
        // with no carry-in for whatever was stored.
        if (needsRecon) return allowed;

        const current = row?.chartofAccountId;
        if (!current || allowed.some((item) => item?.id === current))
          return allowed;

        // Resolved against the FULL list, not the pool: an existing non-recon
        // row may be mapped to an account of another type, and dropping it
        // would blank the control while the value was still in form state.
        const selected = coaOptions.find((item) => item?.id === current);
        return selected ? [selected, ...allowed] : allowed;
      }),
    [
      loadedRows,
      coaOptions,
      coaOptionsByAccType,
      reconCoaOptions,
      reconCoaOptionsByAccType
    ]
  );

  useEffect(() => {
    baselineRef.current = Object.fromEntries(
      loadedRows.map((row) => [row.mapId, row.chartofAccountId ?? null])
    );
    replace(loadedRows);
    // `replace` is stable but not referentially so across renders; depending on
    // it would re-run this on every render and wipe in-progress edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedRows]);

  /**
   * The preview stays COLLAPSED until the user opens it - picking a voucher
   * type does not expand it. Deliberately unlike the sibling screen, which
   * auto-opens on selection: there the preview is the point, here the New Map
   * table below it is, and an auto-expanding panel pushes that table off
   * screen on every selection.
   *
   * Only CLEARING the voucher type forces it shut, since there is nothing left
   * to preview. Switching from one type to another leaves it however the user
   * had it, so someone working through several types keeps their choice
   * instead of re-opening it each time.
   */
  useEffect(() => {
    if (!selectedVoucherTypeId) setAccordionPreview(null);
  }, [selectedVoucherTypeId]);

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  const { mutate: updateMap, isLoading: isSaving } = usePut(
    API.UPDATE_VOUCHER_TYPE_COA_MAP,
    onSuccess
  );

  /**
   * Only rows whose Mapped GL actually changed are sent - the endpoint takes an
   * array, and re-sending untouched rows would have the backend rewrite entries
   * the user never looked at.
   *
   * `accountCode` is the SELECTED GL's own code, not the row's previous one:
   * they differ (a row's accountCode is the GL code plus a suffix), so carrying
   * the old value forward would pair a new GL with a stale code.
   */
  const onSubmit = (formData) => {
    const changed = (formData?.rows ?? []).filter(
      (row) =>
        (row?.chartofAccountId ?? null) !== baselineRef.current[row?.mapId]
    );

    if (!changed.length) {
      notifyWarning('No changes to submit!');
      return;
    }

    updateMap(
      changed.map((row) => {
        const gl = coaOptions.find(
          (item) => item?.id === row?.chartofAccountId
        );

        return {
          id: row?.mapId,
          chartofAccountId: row?.chartofAccountId ?? null,
          accountCode: gl?.accountCode ?? null
        };
      })
    );
  };

  const fieldsOutsideTable = [
    {
      label: 'Voucher Type',
      name: 'voucherTypeId',
      options: VoucherTypeOptions
    }
  ];

  // `data` is the selected option object, or null on clear - the controller
  // stores the id either way.
  const handleChange = (data, field) => {
    setValue(field?.name, data?.id ?? null);
  };

  return (
    <>
      <AccPageTitle
        motherMenu={`${INTEGRATION_TITLE_TXT}`}
        activeMenu={VOUCHER_WISE_GL_MAP}
      />

      {hasUpdatePermission ? (
        <div className="card">
          <div className="card-body">
            <div className="row mx-2 d-flex align-items-center justify-content-end">
              {fieldsOutsideTable.map((field, index) => (
                <div className="col-xl-6" key={index}>
                  <CommonInputFields
                    name={field?.name}
                    label={field?.label}
                    options={field?.options}
                    onChangeHandler={(data) => handleChange(data, field)}
                    errors={errors}
                    control={control}
                    type={'searchableDropdown'}
                    labelKey={'name'}
                    valueKey={'id'}
                    floatingLabel={false}
                    required={true}
                    isClearable={true}
                    optionMaxWidth={'400px'}
                  />
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="row ps-2 pe-2">
                <h4 className="card-title">New Map</h4>
                {/* `responsive` alone, NOT wrapped in
                    `.table-scroll-wrapper` like the sibling screen. That
                    wrapper is `overflow-x: auto` too, so the two nested
                    together produced a scrollbar on a three-column table that
                    already fit; it also forces `white-space: nowrap` on every
                    cell, which long GL names do not want. */}
                <Table
                  className="primary-table-bordered table-bordered"
                  responsive>
                  {/* Hand-written <thead>, like the sibling screen's - a
                        column and its <th> have to be added or removed
                        together or every later cell shifts. */}
                  <thead className="thead-primary">
                    <tr className="bg-primary">
                      {/* Widths declared once on the header - the two
                            read-only columns take a fixed share and Mapped GL
                            keeps the rest, which is where the long account
                            names go. */}
                      <th style={{ width: '25%' }}>GL Text</th>
                      <th style={{ width: '20%' }}>Account Type</th>
                      <th style={{ width: '8%' }}>Recon</th>
                      <th>
                        Mapped GL
                        <RequiredMark />
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {fields.map((item, index) => (
                      <tr key={item.id}>
                        {/* Read-only context for the row, straight from the
                              response - not inputs, so they stay out of the
                              form and out of the payload. */}
                        <td>{item?.glText || '-'}</td>
                        <td>
                          {ACCOUNT_TYPE_NAME_BY_ID[item?.accTypeId] || '-'}
                        </td>
                        {/* Blank rather than a "No" pill: only the rows that
                              DO need a recon GL are worth calling out, and a
                              column of "No" would compete with them. */}
                        <td>
                          {item?.isIdentifierRequired ? (
                            <span className="badge badge-success">Yes</span>
                          ) : (
                            ''
                          )}
                        </td>
                        <td>
                          <CommonInputFields
                            name={`rows[${index}].chartofAccountId`}
                            nestedData
                            errors={errors}
                            control={control}
                            type={'searchableDropdown'}
                            options={rowOptions[index] ?? coaOptions}
                            labelKey={'name'}
                            valueKey={'id'}
                            placeholder={'Select GL'}
                            noBottomMargin
                            isClearable={true}
                            optionMaxWidth={'400px'}
                          />
                        </td>
                      </tr>
                    ))}

                    {!fields.length && (
                      <tr>
                        <td colSpan={4} className="text-center">
                          {selectedVoucherTypeId
                            ? 'No Information Found!'
                            : 'Select a voucher type to load its map.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </Table>

                <div className="d-flex align-items-center justify-content-end gap-3 my-3">
                  <Button
                    type="button"
                    variant="danger"
                    // `loadedRows`, not `fields` - `fields` already holds
                    // the user's edits, so replaying it resets nothing.
                    onClick={() => replace(loadedRows)}
                    disabled={isSaving || isLoadingMap || !fields.length}>
                    Reset
                  </Button>
                  <Button
                    type="submit"
                    variant="success"
                    disabled={isSaving || isLoadingMap || !fields.length}>
                    Save
                  </Button>
                </div>
              </div>
            </form>

            {/* Below the form on purpose: this preview is read-only context,
                so the New Map table and its Save button come first rather than
                being pushed down the page by it. Collapsed by default too -
                see the accordion effect above. */}
            <ExistingInvoicePreview
              details={previewDetails}
              activeKey={accordionPreview}
              onSelect={(key) => setAccordionPreview(key)}
              isLoading={isLoadingMap}
            />
          </div>
        </div>
      ) : (
        <UnauthorizedError />
      )}
    </>
  );
};

export default VoucherWiseGLmap;
