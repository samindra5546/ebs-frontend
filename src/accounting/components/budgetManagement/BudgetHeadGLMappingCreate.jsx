import React, { Fragment } from 'react';
import { Button } from 'react-bootstrap';
import { useForm, useFieldArray } from 'react-hook-form';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import { MdRemoveCircle, MdDelete, MdAddCircle } from 'react-icons/md';
import * as Yup from 'yup';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import CommonInputFields from '../common/CommonInputFields';
import { API } from '../../api/endpoints';
import { notifySuccess } from '../../utils/customToast';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import AccPageTitle from '../common/AccPageTitle';

const schema = Yup.object().shape({
  rows: Yup.array().of(
    Yup.object().shape({
      budgetHeadId: Yup.mixed().test(
        'budget-head-required-for-new-row',
        'Budget Head is required',
        function (value) {
          const { isExisting } = this.parent; // top-level row property
          if (isExisting) return true; // existing row → skip requirement
          return !!value; // new row → required
        }
      ),
      mappings: Yup.array().of(
        Yup.object().shape({
          id: Yup.mixed().nullable(true),
          chartOfAccountId: Yup.mixed().test(
            'coa-required-for-new',
            'Chart of Account is required',
            function (value) {
              const { id } = this.parent; // this mapping's id
              if (id) return true; // existing mapping → OK even if missing
              return !!value; // new mapping → COA required
            }
          ),
          remark: Yup.string().nullable(true)
        })
      )
    })
  ),
  deletedItems: Yup.array().nullable(true)
});

const { BUDGET_HEAD_TXT, BUDGET_HEAD_GL_MAPPINGS } = BREADCRUMB_TEXT.config;

export default function BudgetGLMappingForm() {
  const navigate = useNavigate();
  const { budgetHeadId } = useParams();
  const location = useLocation();
  const callbackRoute = location.state?.route;
  const drillId = location.state?.drillId;
  const editMode = !!budgetHeadId;

  // ----- Data fetching -----
  // editData expected shape: { budgetHeadId: number, glList: [{ id, chartOfAccountId, remarks }, ...] }
  const {
    data: { data: editData = {} } = {},
    isSuccess,
    refetch: refetchGL
  } = useGET(
    `${API.BUDGET_GL_MAPPINGS_BY_BUDGET_HEAD}`,
    { budgetHeadId },
    !!budgetHeadId
  );

  const { data: { data: budgetHeadResp = [] } = {} } = useGET(
    `${API.BUDGET_HEAD_DROPDOWN}?isActive=true`
  );
  const { data: coaResp } = useGET(
    `${API.GlCode}?allowedTransaction=A&getAll=true&isActive=true`
  );

  const budgetHeadOptions =
    budgetHeadResp?.map((b) => {
      const code = b?.code?.trim();
      return {
        id: b?.id,
        name: code ? `${code}-${b.name}` : b.name
      };
    }) ?? [];

  const coaOptions =
    coaResp?.data?.map((c) => ({
      id: c?.id,
      name:
        c?.accountNo && c?.accName
          ? `${c.accountNo} - ${c.accName}`
          : c?.accName || c?.accountNo || 'Unknown',
      ...c
    })) ?? [];

  // ----- Post/submit -----
  const onSuccess = (message) => {
    notifySuccess(message);
    if (budgetHeadId) refetchGL();
    navigate('/budget-head-gl-mappings');
    // After create/update you may want to redirect — you asked earlier to navigate on success.
    // We'll navigate to listing after mutate success below (post hook handles that if desired).
  };

  const handleBack = () => {
    // Always return to list with drillId as query param
    if (!drillId && callbackRoute) navigate(callbackRoute);
    else
      navigate(
        drillId ? `/budget-head-list?drillId=${drillId}` : `/budget-head-list`
      );
  };

  const { mutate, isLoading: saveInProgress } = usePost(
    API.ADD_BUDGET_GL_MAPPING,
    onSuccess
  );

  // ----- Form setup -----
  const defaultValues = {
    rows: [
      {
        budgetHeadId: '',
        isExisting: false,
        mappings: [
          {
            id: undefined,
            chartOfAccountId: '',
            remark: '',
            isExisting: false
          }
        ]
      }
    ],
    deletedItems: []
  };

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isDirty },
    watch,
    formState
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues,
    mode: 'onChange'
  });

  const deletedItems = watch('deletedItems');

  // Important: single useFieldArray for rows (includes replace)
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'rows'
  });

  // Watch rows and deletedItems
  const rows = watch('rows');

  const hasNewMapping = rows?.some(
    (row) => row.mappings?.some((m) => !m.id) // NEW mapping
  );

  const hasDeletedOldMapping = deletedItems?.length > 0; // At least one old mapping removed

  const canSubmit = hasNewMapping || hasDeletedOldMapping;

  // When server returns editData (on mount), ensure form is populated correctly.
  const didInitRef = React.useRef(false);

  React.useEffect(() => {
    if (!editMode) return;
    if (!editData?.budgetHeadId) return;
    if (didInitRef.current) return;

    didInitRef.current = true;

    reset({
      rows: [
        {
          budgetHeadId: editData.budgetHeadId,
          isExisting: true,
          mappings:
            editData.glList?.length > 0
              ? editData.glList.map((m) => ({
                  id: m.id,
                  chartOfAccountId: m.chartOfAccountId,
                  // keep the labels the API already sent - the COA dropdown
                  // does not necessarily contain every mapped GL, so the
                  // options lookup alone cannot render these rows
                  chartOfAccountName: m.chartOfAccountName ?? '',
                  chartOfAccountNo: m.chartOfAccountNo ?? '',
                  remark: (m.remark ?? m.remarks ?? '') || '',
                  isExisting: true
                }))
              : [
                  {
                    id: undefined,
                    chartOfAccountId: '',
                    remark: '',
                    isExisting: false
                  }
                ]
        }
      ],
      deletedItems: []
    });
  }, [editMode, editData, reset]);

  // ------------- Handlers -------------

  // Add a new budget head row (create mode)
  const addRow = () => {
    append({
      budgetHeadId: '',
      mappings: [
        { id: undefined, chartOfAccountId: '', remark: '', isExisting: false }
      ]
    });
  };

  const removeRow = (rowIndex) => {
    // If row had existing mappings and an id? In your design edit mode has only one row (budgetHead), but allow removal in create mode
    remove(rowIndex);
  };

  // Add mapping to a row (works in both create and edit mode).
  // Newly added mapping must be editable, so set isExisting: false and id undefined.
  const addMapping = (rowIndex) => {
    const currentRows = [...(rows || [])];

    // Ensure row exists
    if (!currentRows[rowIndex]) {
      currentRows[rowIndex] = {
        budgetHeadId: '',
        mappings: []
      };
    }

    const mappingToPush = {
      id: undefined,
      chartOfAccountId: '',
      remark: '',
      isExisting: false
    };

    // push new mapping
    currentRows[rowIndex].mappings = currentRows[rowIndex].mappings
      ? [...currentRows[rowIndex].mappings, mappingToPush]
      : [mappingToPush];

    setValue('rows', currentRows, { shouldValidate: false, shouldDirty: true });
  };

  // Remove mapping at indices. If mapping has id (existing), add to deletedItems with old remark.
  const removeMapping = (rowIndex, mapIndex) => {
    const currentRows = [...(rows || [])];
    const item = currentRows?.[rowIndex]?.mappings?.[mapIndex];

    if (!item) return;

    // If existing mapping (has id), push to deletedItems with original remark
    if (item?.id) {
      const prevDeleted = watch('deletedItems') || [];
      const deletedEntry = {
        id: item.id,
        budgetHeadId:
          currentRows[rowIndex].budgetHeadId || budgetHeadId || null,
        chartOfAccountId: item.chartOfAccountId,
        remarks: (item.remark ?? item.remarks ?? '') || ''
      };
      setValue('deletedItems', [...prevDeleted, deletedEntry], {
        shouldDirty: true
      });
    }

    // Remove the mapping from the row
    currentRows[rowIndex].mappings.splice(mapIndex, 1);

    // If row becomes empty, ensure one empty mapping exists (so UI shows a row)
    if (currentRows[rowIndex].mappings.length === 0) {
      currentRows[rowIndex].mappings.push({
        id: undefined,
        chartOfAccountId: '',
        remark: '',
        isExisting: false
      });
    }

    setValue('rows', currentRows, { shouldValidate: true, shouldDirty: true });
  };

  // Build final payload for backend
  const submit = (data) => {
    // addedItems: new mappings without id and with a chartOfAccountId
    const addedItems = (data.rows || []).flatMap((row) =>
      (row.mappings || [])
        .filter((m) => !m?.id && m?.chartOfAccountId) // new mapping with selected coa
        .map((m) => ({
          budgetHeadId: row?.budgetHeadId || budgetHeadId || null,
          chartOfAccountId: m?.chartOfAccountId,
          remarks: (m.remark ?? m.remarks ?? '') || ''
        }))
    );

    // deletedItems: collected earlier
    const deleted = (data.deletedItems || []).map((d) => ({
      id: d.id,
      budgetHeadId: d.budgetHeadId,
      chartOfAccountId: d.chartOfAccountId,
      remarks: d.remarks || d.remark || ''
    }));

    const finalPayload = {
      addedItems,
      deletedItems: deleted
    };
    mutate(finalPayload);
  };

  // ------------- Render -------------
  return (
    <Fragment>
      <AccPageTitle
        activeMenu={
          budgetHeadId
            ? `${BUDGET_HEAD_GL_MAPPINGS} Update`
            : `${BUDGET_HEAD_GL_MAPPINGS} Create`
        }
        motherMenu={BUDGET_HEAD_TXT}
        pageContent={BUDGET_HEAD_TXT}
        isBack={!!callbackRoute}
        isBackCallback={handleBack}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-4">
            <form onSubmit={handleSubmit(submit)}>
              <div className="table-responsive">
                <table className="table table-bordered">
                  <thead>
                    <tr className="bg-primary text-white">
                      <th style={{ width: '20%' }}>Budget Head</th>
                      <th style={{ width: '30%' }}>Chart Of Account</th>
                      <th style={{ width: '28%' }}>Remarks</th>
                      <th style={{ width: '2%' }}>Actions</th>

                      {/* GLOBAL ADD BUDGET HEAD ROW */}
                      <th style={{ width: '5%' }}>
                        {!budgetHeadId && (
                          <button
                            type="button"
                            onClick={addRow}
                            className="btn btn-success btn-sm">
                            + Row
                          </button>
                        )}
                      </th>
                    </tr>
                  </thead>

                  {/* --- flatten nested RHF errors so CommonInputFields can read them --- */}

                  <tbody>
                    {fields.map((rowField, rowIndex) => {
                      const rowData = rows?.[rowIndex] || { mappings: [] };
                      const rowIsExisting = !!rowData?.isExisting;

                      return (
                        <React.Fragment key={rowField.id ?? rowIndex}>
                          {(rowData.mappings || []).map((map, mapIndex) => {
                            const mapIsExisting =
                              !!map?.id || !!map?.isExisting;

                            return (
                              <tr key={`${rowIndex}-${mapIndex}`}>
                                {/* Budget Head (only for first mapping row) */}
                                {mapIndex === 0 && (
                                  <td
                                    rowSpan={rowData.mappings.length}
                                    style={{ verticalAlign: 'middle' }}>
                                    {mapIsExisting ? (
                                      <span>
                                        {budgetHeadOptions.find(
                                          (b) => b.id === rowData.budgetHeadId
                                        )?.name || '--'}
                                      </span>
                                    ) : (
                                      <CommonInputFields
                                        type="searchableDropdown"
                                        options={budgetHeadOptions}
                                        name={`rows.${rowIndex}.budgetHeadId`}
                                        control={control}
                                        errors={errors}
                                        nestedData={true} // ✅ FIX
                                        noBottomMargin
                                        optionMaxWidth="400px"
                                      />
                                    )}
                                  </td>
                                )}

                                {/* Chart Of Account */}
                                <td>
                                  {mapIsExisting ? (
                                    <span>
                                      {[
                                        map?.chartOfAccountNo,
                                        map?.chartOfAccountName
                                      ]
                                        .filter(Boolean)
                                        .join(' - ') ||
                                        coaOptions.find(
                                          (c) => c.id === map.chartOfAccountId
                                        )?.name ||
                                        '--'}
                                    </span>
                                  ) : (
                                    <CommonInputFields
                                      type="searchableDropdown"
                                      options={coaOptions}
                                      name={`rows.${rowIndex}.mappings.${mapIndex}.chartOfAccountId`}
                                      control={control}
                                      errors={errors}
                                      nestedData={true} // ✅ FIX
                                      noBottomMargin
                                      optionMaxWidth="400px"
                                    />
                                  )}
                                </td>

                                {/* Remarks */}
                                <td>
                                  {mapIsExisting ? (
                                    <span>{map.remark || ''}</span>
                                  ) : (
                                    <CommonInputFields
                                      type="text"
                                      name={`rows.${rowIndex}.mappings.${mapIndex}.remark`}
                                      control={control}
                                      errors={errors}
                                      nestedData={true} // ✅ FIX
                                      placeholder="Enter remarks"
                                      noBottomMargin
                                    />
                                  )}
                                </td>

                                {/* Remove mapping */}
                                <td className="text-center">
                                  <Button
                                    onClick={() =>
                                      removeMapping(rowIndex, mapIndex)
                                    }
                                    style={{ padding: 0 }}
                                    variant="none">
                                    <MdRemoveCircle
                                      style={{ fontSize: '25px', color: 'red' }}
                                    />
                                  </Button>
                                </td>

                                {/* Add mapping / remove row */}
                                {mapIndex === 0 && (
                                  <td
                                    rowSpan={rowData.mappings.length}
                                    className="align-middle text-center">
                                    {/* Add mapping */}
                                    <Button
                                      onClick={() => addMapping(rowIndex)}
                                      style={{ padding: 0 }}
                                      variant="none">
                                      <MdAddCircle
                                        style={{
                                          fontSize: '25px',
                                          color: 'green'
                                        }}
                                      />
                                    </Button>

                                    {/* Remove entire row (only in create mode) */}
                                    {!budgetHeadId && (
                                      <Button
                                        type="button"
                                        className="btn btn-danger btn-sm ms-2"
                                        style={{
                                          padding: '0 2px',
                                          backgroundColor: 'white'
                                        }}
                                        onClick={() => removeRow(rowIndex)}>
                                        <MdDelete
                                          style={{
                                            fontSize: '25px',
                                            color: 'red'
                                          }}
                                        />
                                      </Button>
                                    )}
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="w-100 d-flex justify-content-center">
                <Button
                  type="submit"
                  disabled={!canSubmit || saveInProgress}
                  title={
                    !canSubmit
                      ? 'Add or delete at least one mapping before submitting'
                      : ''
                  }>
                  Submit
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Fragment>
  );
}
