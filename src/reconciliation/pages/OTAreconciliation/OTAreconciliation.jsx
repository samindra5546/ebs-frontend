// --- third-party packages ---
import { useMemo, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import usePost from '@reconciliation/hooks/use-post.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';
import { supplierChangeConfirmation } from '@reconciliation/Utils/confirmations';

// --- other modules ---
import MultiVoucherAttachment from '@accounting/components/GLmodule/Helpers365/MultiVoucherAttachment';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields, {
  Label
} from '@accounting/components/common/CommonInputFields';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import formatDate from '@accounting/utils/formatDate';
import { notifySuccess } from '@accounting/utils/customToast';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

/**
 * Statement files only: Excel, CSV and PDF.
 *
 * A NARROWING of the project-wide allowlist in
 * `constants/allowedFileTypes.js` - that one also permits png/jpeg, which a
 * GDS or BSP statement never is. Narrow freely here, never widen: the central
 * list is what keeps `.svg` (XML that can carry `<script>`) out of every
 * uploader in the app.
 *
 * `.csv` appears under both `application/vnd.ms-excel` and `text/csv` because
 * browsers disagree about which one they report for a CSV - Windows/Excel
 * installs commonly send the former. Dropzone matches on the reported MIME, so
 * listing only one silently rejects half of them.
 */
const STATEMENT_FILE_TYPES = {
  'application/pdf': ['.pdf'],
  'application/vnd.ms-excel': ['.xls', '.csv'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [
    '.xlsx'
  ],
  'text/csv': ['.csv']
};

/** Prompt wording for the above - the component's default mentions Image. */
const STATEMENT_FILE_TYPE_LABEL = 'PDF / Excel / CSV';

/**
 * Keeps each dropzone a modest band rather than a tall panel.
 *
 * MultiVoucherAttachment takes no `aspectRatioInfo` (unlike requisition's
 * CustomAttachment, which forces a square and is what made this fill the
 * card), so a height cap is all that is needed.
 */
const DROPZONE_STYLE = { minHeight: '5rem', maxHeight: '7rem' };

const REMARKS_MAX_LENGTH = 500;

/**
 * BSP is required only for a supplier whose `requiresBspFile` is true, and
 * that flag lives on the fetched supplier row rather than in form state - so
 * it reaches yup as RHF form CONTEXT.
 *
 * Two details that matter, both learned the hard way on the voucher date rule
 * (.claude/memory/voucher-date-defaults.md):
 *  - the context goes on `useForm({ context })`, NOT `yupResolver(schema,
 *    { context })`. @hookform/resolvers does
 *    `Object.assign({ abortEarly: false }, options, { context: <RHF context> })`,
 *    so a resolver-level context is overwritten and silently ignored.
 *  - RHF refreshes `control._options` on every render, so the flag stays
 *    current as the selection changes instead of being frozen at mount.
 *
 * The test fails OPEN when the context is absent, so a still-loading supplier
 * list can never demand a file the form has no reason to want.
 */
const otaReconciliationSchema = yup
  .object()
  .shape({
    supplierCode: yup.string().trim().required('Supplier is required'),
    // `mixed`, not `date` - AccDatePickerController hands back a Date object,
    // and `yup.date()` would additionally try to cast whatever else arrives.
    fromDate: yup.mixed().required('From Date is required'),
    toDate: yup.mixed().required('To Date is required'),
    remarks: yup
      .string()
      .trim()
      .max(REMARKS_MAX_LENGTH, `Maximum ${REMARKS_MAX_LENGTH} characters`),
    // MultiVoucherAttachment stores an ARRAY of wrapped attachments, so
    // "picked a file" is a length check, not a truthiness one.
    gdsFile: yup
      .array()
      .min(1, 'GDS file is required')
      .required('GDS file is required'),
    bspFile: yup
      .array()
      .test(
        'bsp-required-for-supplier',
        'BSP file is required',
        function (value) {
          if (!this.options?.context?.requiresBspFile) return true;
          return (value?.length ?? 0) > 0;
        }
      )
  })
  .test(
    'dateRange',
    '"From Date" is later than "To Date"',
    (values) =>
      !(values?.fromDate && values?.toDate) ||
      new Date(values.fromDate) <= new Date(values.toDate)
  );

const INITIAL_VALUES = {
  supplierCode: '',
  fromDate: null,
  toDate: null,
  remarks: '',
  // CustomAttachment/MultiVoucherAttachment store arrays, so these start as []
  // rather than null.
  gdsFile: [],
  bspFile: []
};

/** The raw File out of one attachment field. */
const firstFile = (attachments) => attachments?.[0]?.file ?? null;

/**
 * OTA Reconciliation - route `ota-reconciliation`.
 *
 * A reconciliation workspace, not a list screen: pick the supplier and period,
 * attach its statement files, submit. No filter panel, and no
 * `CommonCardHeader` (that is list-screen chrome - filter/add/export - none of
 * which applies). The results DataTable goes in the marked slot at the bottom
 * once its endpoint exists.
 */
const OTAreconciliation = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { TITLE_TEXT, OTA_RECONCILIATION_TITLE_TEXT } =
    BREADCRUMB_TEXT.otaReconciliation;

  const { data: suppliersResponse, isFetching: suppliersLoading } = useGET(
    API.SUPPORTED_SUPPLIERS,
    null,
    hasViewPermission
  );

  /**
   * `supplierCode` is both the value AND the label.
   *
   * The response ships `supplierId: null` and `supplierName: null` - the code
   * is the only field that actually carries data, so it is the identity. The
   * name is still preferred for the label when a row happens to have one, so
   * this keeps working unchanged if the backend starts populating it.
   */
  const supplierOptions = useMemo(
    () =>
      (suppliersResponse?.data ?? [])
        .filter((item) => item?.supplierCode)
        .map((item) => ({
          ...item,
          id: item?.supplierCode,
          name: item?.supplierName
            ? `${item.supplierName} (${item.supplierCode})`
            : item.supplierCode
        })),
    [suppliersResponse]
  );

  /**
   * The picked supplier code, mirrored in local state.
   *
   * It cannot come from `watch('supplierCode')`: `requiresBspFile` is derived
   * from it and has to be known BEFORE `useForm` so it can go in the resolver
   * context - and `watch` needs the control that `useForm` returns. So the
   * change handler settles both this and the form field together.
   */
  const [selectedSupplierCode, setSelectedSupplierCode] = useState('');

  const selectedSupplier = useMemo(
    () =>
      supplierOptions.find((item) => item?.id === selectedSupplierCode) ?? null,
    [supplierOptions, selectedSupplierCode]
  );

  const requiresBspFile = !!selectedSupplier?.requiresBspFile;

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(otaReconciliationSchema),
    defaultValues: INITIAL_VALUES,
    context: { requiresBspFile }
  });

  /**
   * The supplier the form is currently settled on.
   *
   * A ref, not state: it exists only so a declined confirmation can put the
   * dropdown back, and re-rendering on it would be pointless churn.
   */
  const settledSupplierRef = useRef('');

  const clearStatementFiles = () => {
    setValue('gdsFile', [], { shouldDirty: true });
    setValue('bspFile', [], { shouldDirty: true });
  };

  const onSuccess = (message) => {
    notifySuccess(message || 'Statement uploaded successfully');
    reset(INITIAL_VALUES);
    settledSupplierRef.current = '';
    setSelectedSupplierCode('');
  };

  const { mutate: uploadStatement, isLoading: uploading } = usePost(
    API.UPLOAD_STATEMENT,
    onSuccess,
    undefined,
    // multipart - the two files travel with the fields in one request.
    true
  );

  /**
   * Changing supplier discards both statement files, so it asks first - but
   * only when there is actually something to lose.
   *
   * Why they must be cleared at all: a statement belongs to the supplier it
   * was uploaded for, so carrying one across would submit the wrong file. It
   * also closes the specific hole in the conditional field - switching from a
   * `requiresBspFile` supplier to one without unmounts the BSP input while its
   * value stays in form state, an invisible file that would still go out with
   * the request.
   *
   * On decline the previous supplier is written back. The controller has
   * ALREADY committed the new value by this point
   * (AccReactSelectInputController calls RHF's own onChange before this
   * handler), so reverting means setting it again - there is nothing to
   * intercept.
   */
  const handleSupplierChange = (option) => {
    const nextCode = option?.id ?? null;
    const previousCode = settledSupplierRef.current;

    const hasPickedFiles =
      (getValues('gdsFile')?.length ?? 0) > 0 ||
      (getValues('bspFile')?.length ?? 0) > 0;

    const settle = (code) => {
      settledSupplierRef.current = code;
      setSelectedSupplierCode(code ?? '');
    };

    if (!hasPickedFiles) {
      settle(nextCode);
      return;
    }

    supplierChangeConfirmation().then((result) => {
      if (result?.isConfirmed) {
        clearStatementFiles();
        settle(nextCode);
        return;
      }

      setValue('supplierCode', previousCode, { shouldDirty: true });
    });
  };

  /**
   * One multipart request: the fields plus the file(s).
   *
   * BSP is appended only when the supplier requires it - the field is
   * unmounted otherwise, and sending an empty part would have the backend
   * process a file that was never chosen.
   *
   * ⚠ The part names below are assumed from the form's own field names; they
   * have not been confirmed against `StatementUpload/upload`.
   */
  const onSubmit = (formData) => {
    const payload = new FormData();

    payload.append('supplierCode', formData?.supplierCode ?? '');
    payload.append('fromDate', formatDate(formData?.fromDate) ?? '');
    payload.append('toDate', formatDate(formData?.toDate) ?? '');
    payload.append('remarks', formData?.remarks?.trim() ?? '');

    const gds = firstFile(formData?.gdsFile);
    if (gds) payload.append('gdsFile', gds);

    if (requiresBspFile) {
      const bsp = firstFile(formData?.bspFile);
      if (bsp) payload.append('bspFile', bsp);
    }

    uploadStatement(payload);
  };

  if (!hasViewPermission) {
    return (
      <>
        <AccPageTitle
          motherMenu={TITLE_TEXT}
          activeMenu={OTA_RECONCILIATION_TITLE_TEXT}
        />
        <UnauthorizedError />
      </>
    );
  }

  return (
    <>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={OTA_RECONCILIATION_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              <form onSubmit={handleSubmit(onSubmit)}>
                {/* One row, and each field sized to what it holds rather
                    than to an even split: a date needs far less room than a
                    supplier name, and Remarks takes the slack instead of
                    spanning the card on a line of its own. Gutters are g-2
                    (0.5rem) with `noBottomMargin` on every field, so vertical
                    spacing comes from one place instead of a margin and a
                    gutter stacking up. */}
                <div className="row g-2">
                  <div className="col-12 col-md-6 col-xl-3">
                    <CommonInputFields
                      name="supplierCode"
                      label="Supplier"
                      type="searchableDropdown"
                      options={supplierOptions}
                      labelKey="name"
                      valueKey="id"
                      onChangeHandler={handleSupplierChange}
                      isLoading={suppliersLoading}
                      isClearable={true}
                      optionMaxWidth="400px"
                      required={true}
                      floatingLabel
                      noBottomMargin
                      errors={errors}
                      control={control}
                    />
                  </div>

                  <div className="col-6 col-md-3 col-xl-2">
                    <CommonInputFields
                      name="fromDate"
                      label="From Date"
                      type="datePicker"
                      canEdit
                      required={true}
                      floatingLabel
                      noBottomMargin
                      errors={errors}
                      control={control}
                    />
                  </div>

                  <div className="col-6 col-md-3 col-xl-2">
                    <CommonInputFields
                      name="toDate"
                      label="To Date"
                      type="datePicker"
                      canEdit
                      // Cannot precede From Date - the schema also checks the
                      // pair, since this only constrains the calendar and a
                      // typed date bypasses it.
                      min={getValues('fromDate') ?? undefined}
                      required={true}
                      floatingLabel
                      noBottomMargin
                      errors={errors}
                      control={control}
                    />
                  </div>

                  <div className="col-12 col-xl-5">
                    <CommonInputFields
                      name="remarks"
                      label="Remarks"
                      type="textarea"
                      // One row: it lines up with the inputs beside it and
                      // still scrolls for a longer note.
                      rows={1}
                      maxLength={REMARKS_MAX_LENGTH}
                      placeholder="Enter remarks"
                      floatingLabel
                      noBottomMargin
                      errors={errors}
                      control={control}
                    />
                  </div>
                </div>

                {/* The from/to comparison is a schema-level .test(), so its
                    message lands on the ROOT path rather than on either date
                    field - it has to be rendered explicitly or it never
                    appears. */}
                {errors?.['']?.message && (
                  <p className="text-danger m-0 mt-2 text-center">
                    {errors?.['']?.message}
                  </p>
                )}

                {/* Uploads appear only once a supplier is picked - until then
                    there is nothing to say which statement format applies.
                    Each sits in its own half-width column so the pair reads as
                    two fields rather than one panel filling the card. */}
                {selectedSupplier && (
                  <div className="row mt-2 g-2">
                    <div className="col-12 col-md-6 col-xl-4">
                      <Label label="Upload GDS File" required={true} />
                      <MultiVoucherAttachment
                        control={control}
                        name="gdsFile"
                        fileType={STATEMENT_FILE_TYPES}
                        // One statement per field, enforced two ways:
                        // `isMultipleFileUploadAllowed` stops multi-select in
                        // the dialog, `maxFiles` caps what the field can hold -
                        // without it two separate drops still accumulate two
                        // files, since onDrop appends.
                        isMultipleFileUploadAllowed={false}
                        maxFiles={1}
                        fileTypeLabel={STATEMENT_FILE_TYPE_LABEL}
                        customStyle={DROPZONE_STYLE}
                      />
                      {errors?.gdsFile?.message && (
                        <small className="text-danger">
                          {errors.gdsFile.message}
                        </small>
                      )}
                    </div>

                    {/* BSP is per-supplier, straight off `requiresBspFile`. */}
                    {requiresBspFile && (
                      <div className="col-12 col-md-6 col-xl-4">
                        <Label label="Upload BSP File" required={true} />
                        <MultiVoucherAttachment
                          control={control}
                          name="bspFile"
                          fileType={STATEMENT_FILE_TYPES}
                          isMultipleFileUploadAllowed={false}
                          maxFiles={1}
                          fileTypeLabel={STATEMENT_FILE_TYPE_LABEL}
                          customStyle={DROPZONE_STYLE}
                        />
                        {errors?.bspFile?.message && (
                          <small className="text-danger">
                            {errors.bspFile.message}
                          </small>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="d-flex justify-content-end gap-3 mt-3">
                  <Button
                    type="button"
                    variant="danger"
                    disabled={uploading}
                    onClick={() => {
                      reset(INITIAL_VALUES);
                      settledSupplierRef.current = '';
                      setSelectedSupplierCode('');
                    }}>
                    Clear
                  </Button>
                  <Button
                    type="submit"
                    variant="success"
                    disabled={uploading || !hasAddPermission}>
                    {uploading ? 'Uploading...' : 'Upload'}
                  </Button>
                </div>
              </form>

              {/* Reconciliation results DataTable goes here - see the module's
                  api/endPoint.js once the endpoint is known. */}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OTAreconciliation;
