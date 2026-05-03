import React, { useCallback, useMemo } from 'react';
import TableLoaderSkeleton from '../../common/DataTable/TableHelpers';
import { Button, Table } from 'react-bootstrap';
import CommonInputFields from '../../common/CommonInputFields';
import { useForm, useWatch } from 'react-hook-form';
import { notifySuccess } from '../../../utils/customToast';
import useGET from '../../../hooks/use-get.hook';
import usePost from '../../../hooks/use-post.hook';
import { API } from '../../../api/endpoints';
import { FORM_TEXTS } from '../../../utils/formText';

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
    // reset();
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

  const maxLength = Math.max(mappedGLs.length, unmappedGLs.length);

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

      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th>Mapped GLs</th>
            <th>Un-Mapped GLs</th>
          </tr>
        </thead>

        {loadingBranches && !!branchId ? (
          <TableLoaderSkeleton rowCount={5} />
        ) : maxLength > 0 ? (
          <tbody>
            {/* Select All row */}
            {unmappedGLs.length > 0 && (
              <tr>
                <td></td>
                <td>
                  <label className="d-flex align-items-center gap-2 mb-0">
                    <input
                      type="checkbox"
                      className="form-check-input mt-0"
                      checked={areAllSelected}
                      onChange={handleSelectAll}
                    />
                    Select All ({selectedGLIds?.length || 0}/
                    {unmappedGLs.length})
                  </label>
                </td>
              </tr>
            )}
            {Array.from({ length: maxLength }).map((_, index) => (
              <tr key={index}>
                <td>
                  {mappedGLs[index] && (
                    <label className="d-flex align-items-center gap-2 mb-0">
                      <input
                        type="checkbox"
                        className="form-check-input mt-0"
                        checked
                        disabled
                      />
                      {mappedGLs[index].name}
                    </label>
                  )}
                </td>
                <td>
                  {unmappedGLs[index] && (
                    <label className="d-flex align-items-center gap-2 mb-0">
                      <input
                        type="checkbox"
                        className="form-check-input mt-0"
                        checked={selectedGLIds.includes(unmappedGLs[index].id)}
                        onChange={() => handleGLToggle(unmappedGLs[index].id)}
                      />
                      {unmappedGLs[index].name}
                    </label>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        ) : (
          <tbody>
            <tr>
              <td colSpan="2" className="text-center text-danger">
                No data found.
              </td>
            </tr>
          </tbody>
        )}
      </Table>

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
          disabled={!selectedGLIds.length}>
          {SAVE}
        </Button>
      </div>
    </form>
  );
};

export default BranchWiseGLMap;

