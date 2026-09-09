// External
import { useEffect, useMemo } from 'react';
import { Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

// Shared / accounting
import { getCurrentDate } from '@/utilities/dateFormatter';
import CommonInputFields from '@accounting/components/common/CommonInputFields';

// Requisition-internal
import { API } from '@requisition/api/endpoints';
import useGET from '@requisition/hooks/useGet';

/** Drop keys the user left blank so they never reach the query string. */
const trimEmptyValues = (obj) => {
  const cleaned = { ...obj };
  Object.keys(cleaned).forEach((key) => {
    if (cleaned[key] === '') delete cleaned[key];
  });
  return cleaned;
};

/** `{ id, name }` is what AccReactSelectInputController expects by default
 * (labelKey 'name', valueKey 'id'), so every source is mapped into that shape. */
const toOptions = (rows) =>
  rows?.map((item) => ({ id: item?.id, name: item?.name })) ?? [];

const toUserOptions = (rows) =>
  rows?.map((item) => ({
    id: item?.id,
    name: `${item?.name}<${item?.email}>`
  })) ?? [];

const RequisitionFilter = ({ setSearchValues, userApprovers = [] }) => {
  const { handleSubmit, setValue, reset, control, watch } = useForm();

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

  useEffect(() => {
    setValue('CreatedDateFrom', getCurrentDate());
    setValue('CreatedDateTo', getCurrentDate());
  }, []);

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
  const { data: requisitionDeptData } = useGET({
    apiEndpoint: API.DROPDOWN_FOR_DEP
  });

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
  const fields = useMemo(
    () => [
      {
        type: 'searchableDropdown',
        name: 'CreatedBy',
        label: 'Request By',
        isClearable: true,
        options: toUserOptions(userDropdownData?.data)
      },
      {
        type: 'searchableDropdown',
        name: 'ApprovedBy',
        label: 'Approved By',
        isClearable: true,
        options: toUserOptions(userApprovers?.data)
      },
      {
        type: 'text',
        name: 'Subject',
        label: 'Subject',
        placeholder: 'Subject Name'
      },
      {
        type: 'searchableDropdown',
        name: 'Department',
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
        options: toOptions(statusDropdownData?.data)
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
    ],
    [
      userDropdownData,
      userApprovers,
      requisitionDeptData,
      statusDropdownData,
      requisitionTypeDropdownData,
      requiredDateFrom,
      createdDateFrom
    ]
  );

  const onSubmit = (data) => setSearchValues(trimEmptyValues(data));

  const handleClear = () => {
    reset();
    setValue('CreatedDateFrom', getCurrentDate());
    setValue('CreatedDateTo', getCurrentDate());
  };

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
