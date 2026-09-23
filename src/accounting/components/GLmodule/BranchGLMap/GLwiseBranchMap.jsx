import { useCallback, useMemo } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import usePost from '../../../hooks/use-post.hook';
import { notifySuccess } from '../../../utils/customToast';
import { FORM_TEXTS } from '../../../utils/formText';
import CommonInputFields from '../../common/CommonInputFields';
import DataTable from '../../common/DataTable/DataTable';

function GLwiseBranchMap() {
  const { CLEAR, SAVE } = FORM_TEXTS;

  const {
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors }
  } = useForm({
    defaultValues: {
      consolidateGlId: null,
      branchIds: []
    }
  });

  const glId = useWatch({ control, name: 'consolidateGlId' });
  const selectedBranchIds = useWatch({ control, name: 'branchIds' });

  const {
    data: { data: branches = [] } = {},
    isLoading: loadingBranches,
    refetch
  } = useGET(
    `${API.GetBranchesForConsolidateAccount}?glId=${glId}`,
    null,
    !!glId
  );

  const onSuccess = (message) => {
    notifySuccess(message);
    setValue('branchIds', []);
    refetch();
  };

  const { mutate, isLoading } = usePost(API.AddGlCodeMapping, onSuccess);

  const { mappedBranches, unmappedBranches } = useMemo(() => {
    const mapped = [];
    const unmapped = [];

    branches?.forEach((acc) => {
      const formatted = {
        id: acc?.branchId,
        name: `${acc?.branchCode} - ${acc?.branchName}${acc?.accName ? ` || ${acc.accName} (${acc.accountNo})` : ''}`
      };

      if (acc?.isMapped) {
        mapped.push(formatted);
      } else {
        unmapped.push(formatted);
      }
    });

    return {
      mappedBranches: mapped,
      unmappedBranches: unmapped
    };
  }, [branches]);

  const areAllSelected =
    unmappedBranches.length > 0 &&
    unmappedBranches.every((branch) => selectedBranchIds?.includes(branch?.id));

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const allIds = unmappedBranches
        .map((branch) => branch?.id)
        .filter(Boolean);
      setValue('branchIds', allIds);
    } else {
      setValue('branchIds', []);
    }
  };

  const fields = useMemo(
    () => [
      {
        label: 'GL Code',
        name: 'glCode',
        type: 'autocomplete',
        placeholder: 'Enter GL Code',
        isRequired: true,
        showSearchSpinner: true
      }
    ],
    []
  );

  const onSubmit = (data) => {
    const { glCode, ...formData } = data;
    mutate(formData);
  };

  const handleAutoCompleteChange = useCallback(
    (selectedOption) => {
      const id = selectedOption?.id ?? null;
      if (!id) return;
      setValue('consolidateGlId', id);
      setValue('branchIds', []);
    },
    [setValue]
  );

  const handleBranchToggle = (branchId) => {
    const current = selectedBranchIds || [];
    const updated = current.includes(branchId)
      ? current.filter((id) => id !== branchId)
      : [...current, branchId];
    setValue('branchIds', updated);
  };

  const mappedColumns = useMemo(
    () => [
      {
        header: 'Mapped Branch Name',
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
        header: 'Un-Mapped Branch Name',
        accessorKey: 'name',
        size: 400,
        cell: ({ row }) => (
          <label className="d-flex align-items-center gap-2 mb-0">
            <input
              type="checkbox"
              className="form-check-input mt-0"
              checked={selectedBranchIds.includes(row.original.id)}
              onChange={() => handleBranchToggle(row.original.id)}
            />
            {row.original.name}
          </label>
        )
      }
    ],
    [selectedBranchIds]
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
              showSearchSpinner={item?.showSearchSpinner}
              {...(item?.type === 'autocomplete' && {
                placeholder: 'Enter GL Code',
                asyncOptionsUrl:
                  API.GetByGLCodeForGLMapping + '?isActive=true&glCode=',
                getSelectedValue: handleAutoCompleteChange,
                dataLabel: 'accountNo',
                dataValue: 'accountNo',
                onPasteAutoFill: true,
                inputDisable: false
              })}
            />
          </div>
        ))}
      </div>

      {glId && (
        <>
          <Row>
            <Col>
              <DataTable
                columns={mappedColumns}
                data={mappedBranches}
                isLoading={loadingBranches && !!glId}
                isTree={false}
                canPaginate={false}
                isRowVirtualized
                autoFillWidth
                allColMinSize={20}
                showColVisibilitySetting={false}
                showTableTools={false}
              />
            </Col>
            <Col>
              {unmappedBranches.length > 0 && (
                <div className="mb-3">
                  <Form.Check
                    type="checkbox"
                    id="select-all-branches"
                    label={`Select All (${selectedBranchIds?.length || 0}/${unmappedBranches.length})`}
                    checked={areAllSelected}
                    onChange={handleSelectAll}
                  />
                </div>
              )}
                
                
              <DataTable
                columns={unmappedColumns}
                data={unmappedBranches}
                isLoading={loadingBranches && !!glId}
                isTree={false}
                canPaginate={false}
                isRowVirtualized
                autoFillWidth
                allColMinSize={20}
                showColVisibilitySetting={false}
                showTableTools={false}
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
              disabled={!selectedBranchIds.length || isLoading}>
              {CLEAR}
            </Button>

            <Button
              type="submit"
              variant="success"
              disabled={!selectedBranchIds.length || isLoading}>
              {isLoading ? 'Saving...' : SAVE}
            </Button>
          </div>
        </>
      )}
    </form>
  );
}

export default GLwiseBranchMap;
