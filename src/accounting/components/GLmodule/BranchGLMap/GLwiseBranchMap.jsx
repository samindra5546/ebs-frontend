import React, { useCallback, useMemo } from 'react';
import { Button } from 'react-bootstrap';
import CommonInputFields from '../../common/CommonInputFields';
import { useForm, useWatch } from 'react-hook-form';
import { notifySuccess } from '../../../utils/customToast';
import useGET from '../../../hooks/use-get.hook';
import usePost from '../../../hooks/use-post.hook';
import { API } from '../../../api/endpoints';
import { FORM_TEXTS } from '../../../utils/formText';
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

  const fields = useMemo(
    () => [
      {
        label: 'GL Code',
        name: 'glCode',
        type: 'autocomplete',
        placeholder: 'Enter GL Code',
        isRequired: true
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
        header: 'Branch Name',
        accessorKey: 'name',
        size: 500,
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
        header: 'Branch Name',
        accessorKey: 'name',
        size: 500,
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

      <div className="row">
        <div className="col-md-6 mb-3">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Mapped Branches</h5>
            </div>
            <div className="card-body">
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
            </div>
          </div>
        </div>
        <div className="col-md-6 mb-3">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Unmapped Branches</h5>
            </div>
            <div className="card-body">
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
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex align-items-center justify-content-center mt-4 gap-3">
        <Button
          type="reset"
          variant="danger"
          onClick={() => {
            reset();
          }}>
          {CLEAR}
        </Button>

        <Button
          type="submit"
          variant="success"
          disabled={!selectedBranchIds.length}>
          {SAVE}
        </Button>
      </div>
    </form>
  );
}

export default GLwiseBranchMap;
