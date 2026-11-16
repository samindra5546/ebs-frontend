// --- third-party packages ---
import { useEffect, useMemo, useRef } from 'react';
import { Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

// --- @requisition module ---
import { API } from '@requisition/api/endpoints';
import useGET from '@requisition/hooks/useGet';
import {
  isSameUser,
  REQUISITION_MODE,
  USER_FILTER_KEYS
} from '@requisition/utils/requisitionMode';
import { STATUS_CODE_REF } from '@requisition/utils/statusNameCode';

// --- other modules ---
import { getCurrentDate } from '@/utilities/dateFormatter';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useAccountingGET from '@accounting/hooks/use-get.hook';

/**
 * What Requisition Reports opens with, and what Clear goes back to
 * (2026-11-08, user decision): every APPROVED requisition created TODAY. The
 * Approver mode it opens in is the page's (RequisitionReports.jsx).
 * A function, so "today" is read when it is used, not when the module loaded.
 */
export const getReportFilterDefaults = () => ({
  Status: STATUS_CODE_REF.approved,
  CreatedDateFrom: getCurrentDate(),
  CreatedDateTo: getCurrentDate()
});

/** Drop keys the user left blank so they never reach the query string. */
const trimEmptyValues = (obj) => {
  const cleaned = { ...obj };
  Object.keys(cleaned).forEach((key) => {
    if (cleaned[key] === '' || cleaned[key] == null) delete cleaned[key];
  });
  return cleaned;
};

/** `{ id, name }` is what AccReactSelectInputController expects by default
 * (labelKey 'name', valueKey 'id'), so every source is mapped into that shape. */
const toOptions = (rows) =>
  rows?.map((item) => ({ id: item?.id, name: item?.name })) ?? [];

// Status ids as numbers: the default above is STATUS_CODE_REF's number, and
// the searchable dropdown matches its value with `===`.
const toStatusOptions = (rows) =>
  rows?.map((item) => ({
    id: /^\d+$/.test(String(item?.id)) ? Number(item.id) : item?.id,
    name: item?.name === 'SentBack' ? 'Sent Back' : item?.name
  })) ?? [];

const toUserOptions = (rows) =>
  rows?.map((item) => ({
    id: item?.id,
    name: `${item?.name}<${item?.email}>`
  })) ?? [];

/**
 * The Requisition Reports filter. `mode` decides which user field it offers -
 * the user's own side is never a field (see utils/requisitionMode.js):
 *   Maker    -> Approver     (`ApprovedBy`, everyone but the user)
 *   Approver -> Requested By (`CreatedBy`,  everyone but the user)
 */
const RequisitionFilter = ({
  setSearchValues,
  userApprovers = [],
  mode = REQUISITION_MODE.APPROVER,
  userId
}) => {
  const isApproverMode = mode === REQUISITION_MODE.APPROVER;

  const { handleSubmit, setValue, reset, control, watch } = useForm({
    defaultValues: getReportFilterDefaults()
  });

  /**
   * A stable empty object rather than `formState: { errors }`.
   *
   * This form has no resolver, so `errors` can never hold a real message - but
   * `CommonInputFields`' text inputs call `control.setError(name, null)` on
   * every keystroke, and RHF broadcasts that to every `formState.errors`
   * reader. Subscribing here would re-render all eleven fields per character.
   * If validation is ever added to this filter, swap this for the real
   * `formState` and scope it per field (see RequisitionFormField.jsx).
   */
  const errors = useMemo(() => ({}), []);

  // A mode switch flips what the user field means (Approver <-> Requested By),
  // so neither carries over. Not on mount - nothing to clear yet.
  const lastMode = useRef(mode);
  useEffect(() => {
    if (lastMode.current === mode) return;
    lastMode.current = mode;
    USER_FILTER_KEYS.forEach((key) => setValue(key, null));
  }, [mode, setValue]);

  // Dropdown sources
  const { data: userDropdownData } = useGET({
    apiEndpoint: API.GET_USER_DROPDOWN__URL
  });
  const { data: statusDropdownData } = useGET({
    apiEndpoint: API.GET_REQUISITION_STATUS_DROPDOWN__URL
  });
  const { data: requisitionTypeDropdownData } = useGET({
    apiEndpoint: API.GET_REQUISITION_TYPE_DROPDOWN__URL
  });
  // Departments live on the ACCOUNTING service since 2026-11-16 (the
  // requisition service no longer has a Department controller).
  const { data: requisitionDeptData } = useAccountingGET(
    ACCOUNTING_API.DEPARTMENT_INFO_DROPDOWN
  );

  const createdDateFrom = watch('CreatedDateFrom');
  const requiredDateFrom = watch('RequiredDateFrom');

  // A "to" date must never precede its "from" - drag it along when it would.
  useEffect(() => {
    if (new Date(createdDateFrom) > new Date(watch('CreatedDateTo'))) {
      setValue('CreatedDateTo', createdDateFrom);
    }
  }, [createdDateFrom]);

  useEffect(() => {
    if (new Date(requiredDateFrom) > new Date(watch('RequiredDateTo'))) {
      setValue('RequiredDateTo', requiredDateFrom);
    }
  }, [requiredDateFrom]);

  /**
   * One declarative list instead of eleven hand-written label/input blocks.
   * `CommonInputFields` supplies the label column, the input and the error slot,
   * so the markup below is a single Row/Col loop - the same shape the
   * accounting report filters use (TransactionReportFilter_Latest.jsx).
   */
  const fields = useMemo(() => {
    const otherUsers = (rows) =>
      toUserOptions(rows).filter((user) => !isSameUser(user?.id, userId));

    return [
      // The ONE user field the mode offers.
      isApproverMode
        ? {
            type: 'searchableDropdown',
            name: 'CreatedBy',
            label: 'Requested By',
            isClearable: true,
            options: otherUsers(userDropdownData?.data)
          }
        : {
            type: 'searchableDropdown',
            name: 'ApprovedBy',
            label: 'Approver',
            isClearable: true,
            options: otherUsers(userApprovers?.data)
          },
      {
        type: 'text',
        name: 'Subject',
        label: 'Subject',
        placeholder: 'Subject Name'
      },
      {
        type: 'searchableDropdown',
        // GetAll's parameter is DepartmentId; the old name `Department` was
        // not one GetAll declares, so this filter used to do nothing.
        name: 'DepartmentId',
        label: 'Department',
        isClearable: true,
        options: toOptions(requisitionDeptData?.data)
      },
      {
        type: 'text',
        name: 'RequisitionCode',
        label: 'Request ID',
        placeholder: 'Request ID'
      },
      {
        type: 'searchableDropdown',
        name: 'Status',
        label: 'Status',
        isClearable: true,
        options: toStatusOptions(statusDropdownData?.data)
      },
      {
        type: 'datePicker',
        name: 'RequiredDateFrom',
        label: 'Required From Date',
        dateOnly: true,
        canEdit: true
      },
      {
        type: 'datePicker',
        name: 'RequiredDateTo',
        label: 'Required To Date',
        dateOnly: true,
        canEdit: true,
        min: new Date(requiredDateFrom)
      },
      {
        type: 'datePicker',
        name: 'CreatedDateFrom',
        label: 'Created From Date',
        dateOnly: true,
        canEdit: true
      },
      {
        type: 'datePicker',
        name: 'CreatedDateTo',
        label: 'Created To Date',
        dateOnly: true,
        canEdit: true,
        min: new Date(createdDateFrom)
      },
      {
        type: 'searchableDropdown',
        name: 'RequisitionType',
        label: 'Requisition Type',
        isClearable: true,
        options: toOptions(requisitionTypeDropdownData?.data)
      }
    ];
  }, [
    isApproverMode,
    userId,
    userDropdownData,
    userApprovers,
    requisitionDeptData,
    statusDropdownData,
    requisitionTypeDropdownData,
    requiredDateFrom,
    createdDateFrom
  ]);

  const onSubmit = (data) => setSearchValues(trimEmptyValues(data));

  // Back to the landing defaults (approved, created today), like the page
  // opens - Clear always restored "today" here; Approved is the 2026-11-08 add.
  const handleClear = () => reset(getReportFilterDefaults());

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Row>
        {fields.map((field) => (
          // lg 6 / xl 4 / xxl 3 - the accounting report-filter standard.
          <Col key={field?.name} lg={6} xl={4} xxl={4}>
            <CommonInputFields control={control} errors={errors} {...field} />
          </Col>
        ))}
      </Row>

      <div className="d-flex align-items-center flex-wrap gap-2">
        <button type="submit" className="btn btn-success px-3">
          Search
        </button>
        <button
          type="button"
          className="btn btn-danger px-3"
          onClick={handleClear}>
          Clear
        </button>
      </div>
    </form>
  );
};

export default RequisitionFilter;
