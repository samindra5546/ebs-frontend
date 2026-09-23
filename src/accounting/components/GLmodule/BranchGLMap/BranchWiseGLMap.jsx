import React, { useCallback, useMemo } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import CommonInputFields from '../../common/CommonInputFields';
import { useForm, useWatch } from 'react-hook-form';
import { notifySuccess } from '../../../utils/customToast';
import useGET from '../../../hooks/use-get.hook';
import usePost from '../../../hooks/use-post.hook';
import { API } from '../../../api/endpoints';
import { FORM_TEXTS } from '../../../utils/formText';
import DataTable from '../../common/DataTable/DataTable';

const BranchWiseGLMap = () => {
  const { CLEAR, SAVE } = FORM_TEXTS;

  const {
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors }
  } = useForm({
    defaultValues: {
      branchId: null,
      consolidateChartofAccIds: []
    }
  });

  const { data: { data: allBranches = [] } = {} } = useGET(
    `${API.DropdownForBranch}?includeInactive=false&includeConsolidate=false&includeHeadOffice=false`
  );

  const branchId = useWatch({ control, name: 'branchId' });
  const selectedGLIds = useWatch({
    control,
    name: 'consolidateChartofAccIds'
  });

  const {
    data: { data: mappedUnmappedGLs = [] } = {},
    isLoading: loadingBranches,
    refetch
  } = useGET(
    `${API.GetGLListForBranch}?branchId=${branchId}`,
    null,
    !!branchId
  );

  const onSuccess = (message) => {
    notifySuccess(message);
    setValue('consolidateChartofAccIds', []);
    refetch();
  };

  const { mutate, isLoading } = usePost(
    API.MultiGLCodeMappingByBranch,
    onSuccess
  );

  const { mappedGLs, unmappedGLs } = useMemo(() => {
    const mapped = [];
    const unmapped = [];

    mappedUnmappedGLs?.forEach((acc) => {
      const formatted = {
        id: acc?.consolidateChartofAccId,
        name: `${acc?.isMapped ? `${acc.accName} (${acc.accountNo})` : `${acc?.consolidateAccName} (${acc?.consolidateAccountNo})`}`
      };

      if (acc?.isMapped) {
        mapped.push(formatted);
      } else {
        unmapped.push(formatted);
      }
    });

    return {
      mappedGLs: mapped,
      unmappedGLs: unmapped
    };
  }, [mappedUnmappedGLs]);

  const areAllSelected =
    unmappedGLs.length > 0 &&
    unmappedGLs.every((gl) => selectedGLIds?.includes(gl?.id));

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const allIds = unmappedGLs.map((gl) => gl?.id).filter(Boolean);
      setValue('consolidateChartofAccIds', allIds);
    } else {
      setValue('consolidateChartofAccIds', []);
    }
  };

  const fields = useMemo(
    () => [
      {
        label: 'Branch',
        name: 'branchId',
        type: 'searchableDropdown',
        isRequired: true
      }
    ],
    []
  );

  const onSubmit = (data) => {
    mutate(data);
  };

  const getSelectedValue = useCallback(
    (selectedOption) => {
      const id = selectedOption?.id ?? null;
      if (!id) return;
      setValue('consolidateChartofAccIds', []);
    },
    [setValue]
  );

  const handleGLToggle = (coaID) => {
    const current = selectedGLIds || [];
    const updated = current.includes(coaID)
      ? current.filter((id) => id !== coaID)
      : [...current, coaID];
    setValue('consolidateChartofAccIds', updated);
  };

  const mappedColumns = useMemo(
    () => [
      {
        header: 'Mapped General Ledger & Code',
        accessorKey: 'name',
        size: 400,
        cell: ({ getValue }) => (
          <label className="d-flex align-items-center gap-2 mb-0">
            <input
              type="checkbox"
              className="form-check-input mt-0"
              checked
              disabled
            />
            {getValue()}
          </label>
        )
      }
    ],
    []
  );

  const unmappedColumns = useMemo(
    () => [
      {
        header: 'Un-Mapped General Ledger & Code',
        accessorKey: 'name',
        size: 400,
        cell: ({ row }) => (
          <label className="d-flex align-items-center gap-2 mb-0">
            <input
              type="checkbox"
              className="form-check-input mt-0"
              checked={selectedGLIds.includes(row.original.id)}
              onChange={() => handleGLToggle(row.original.id)}
            />
            {row.original.name}
          </label>
        )
      }
    ],
    [selectedGLIds]
  );

  return (
    <form
      className="form-valid"
      action="#"
      method="post"
      onSubmit={handleSubmit(onSubmit)}>
      <div className="row">
        {fields.map((item) => (
          <div className="col-xl-6" key={item?.name}>
            <CommonInputFields
              label={item?.label}
              name={item?.name}
              placeholder={item?.placeholder}
              required={item?.isRequired}
              disabled={item?.isDisabled}
              type={item?.type}
              control={control}
              errors={errors}
              {...(item?.type === 'searchableDropdown' && {
                options: allBranches,
                onChangeHandler: getSelectedValue,
                isClearable: true
              })}
            />
          </div>
        ))}
      </div>

      {branchId && (
        <>
          <Row>
            <Col>
              <DataTable
                columns={mappedColumns}
                data={mappedGLs}
                isLoading={loadingBranches && !!branchId}
                canPaginate={false}
                isRowVirtualized
                autoFillWidth={true}
                showColVisibilitySetting={false}
                showTableTools={false}
                isHeaderSticky
              />
            </Col>
            <Col>
              {unmappedGLs.length > 0 && (
                <div className="mb-3">
                  <Form.Check
                    type="checkbox"
                    id="select-all-gl"
                    label={`Select All (${selectedGLIds?.length || 0}/${unmappedGLs.length})`}
                    checked={areAllSelected}
                    onChange={handleSelectAll}
                  />
                </div>
              )}
              <DataTable
                columns={unmappedColumns}
                data={unmappedGLs}
                isLoading={loadingBranches && !!branchId}
                canPaginate={false}
                isRowVirtualized
                autoFillWidth={true}
                showColVisibilitySetting={false}
                showTableTools={false}
                isHeaderSticky
              />
            </Col>
          </Row>

          <div
            className="d-flex align-items-center justify-content-center mt-4 gap-3 py-2"
            style={{
              position: 'sticky',
              bottom: 0,
              background: 'var(--card-bg)',
              zIndex: 1
            }}>
            <Button
              type="reset"
              variant="danger"
              onClick={() => {
                reset();
              }}
              disabled={!selectedGLIds.length || isLoading}>
              {CLEAR}
            </Button>

            <Button
              type="submit"
              variant="success"
              disabled={!selectedGLIds.length || isLoading}>
              {SAVE}
            </Button>
          </div>
        </>
      )}
    </form>
  );
};

export default BranchWiseGLMap;

