import React, { useMemo } from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

import { useForm, useWatch } from 'react-hook-form';
import { FORM_TEXTS } from '../../utils/formText';
import { API } from '../../api/endpoints';
import { Table } from 'react-bootstrap';
import useGET from '../../hooks/use-get.hook';
import CommonInputFields from '../../components/common/CommonInputFields';
import TableLoaderSkeleton from '../../components/common/DataTable/TableHelpers';
import usePost from '../../hooks/use-post.hook';
import { notifySuccess } from '../../utils/customToast';

const GLcodeMappingV2 = () => {
  const { CONFIG_TITLE_TXT, MAPPING_TXT } = BREADCRUMB_TEXT.config;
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

  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
  };

  const { mutate, isLoading } = usePost(API.AddGlCodeMapping, onSuccess);

  const { data: { data: branches = [] } = {}, loading: loadingBranches } =
    useGET(
      `${API.GetBranchesForConsolidateAccount}?glId=${glId}`,
      null,
      !!glId
    );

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

  const maxLength = Math.max(mappedBranches.length, unmappedBranches.length);

  const onSubmit = (data) => {
    const { glCode, ...formData } = data;
    mutate(formData);
  };

  const handleAutoCompleteChange = (selectedOption) => {
    const id = selectedOption?.id ?? null;
    if (!id) return;
    setValue('consolidateGlId', id);
    setValue('branchIds', []);
  };

  const handleBranchToggle = (branchId) => {
    const current = selectedBranchIds || [];
    const updated = current.includes(branchId)
      ? current.filter((id) => id !== branchId)
      : [...current, branchId];
    setValue('branchIds', updated, { shouldDirty: true });
  };

  const fields = [
    {
      label: 'GL Code',
      name: 'glCode',
      type: 'autocomplete',
      placeholder: 'Enter GL Code',
      isRequired: true
    }
  ];

  return (
    <div>
      <AccPageTitle
        activeMenu={MAPPING_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={MAPPING_TXT}
      />

      <div className="card">
        <h4 className="card-title p-4">Add Branch Wise GL Mapping</h4>
        <div className="card-body">
          <div className="form-validation">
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
                          API.GetByGLCodeForGLMapping +
                          '?isActive=true&glCode=',
                        getSelectedValue: handleAutoCompleteChange,
                        dataLabel: 'accountNo',
                        dataValue: 'accountNo',
                        onPasteAutoFill: true,
                        inputDisable: false
                      })}
                      //   {...(item?.type === 'searchableDropdown' && {
                      //     options: availableBranches,
                      //     onChangeHandler: getSelectedValue,
                      //     isClearable: true
                      //   })}
                    />
                  </div>
                ))}
              </div>
              <Table
                responsive
                className="primary-table-bordered table-bordered">
                <thead className="thead-primary">
                  <tr>
                    <th>Mapped branch</th>
                    <th>Un-Mapped branch</th>
                  </tr>
                </thead>

                {loadingBranches ? (
                  <TableLoaderSkeleton rowCount={5} />
                ) : maxLength > 0 ? (
                  <tbody>
                    {Array.from({ length: maxLength }).map((_, index) => (
                      <tr key={index}>
                        <td>
                          {mappedBranches[index] && (
                            <label className="d-flex align-items-center gap-2 mb-0">
                              <input
                                type="checkbox"
                                className="form-check-input mt-0"
                                checked
                                disabled
                              />
                              {mappedBranches[index].name}
                            </label>
                          )}
                        </td>
                        <td>
                          {unmappedBranches[index] && (
                            <label className="d-flex align-items-center gap-2 mb-0">
                              <input
                                type="checkbox"
                                className="form-check-input mt-0"
                                checked={selectedBranchIds.includes(
                                  unmappedBranches[index].id
                                )}
                                onChange={() =>
                                  handleBranchToggle(unmappedBranches[index].id)
                                }
                              />
                              {unmappedBranches[index].name}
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

              <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                <button
                  type="reset"
                  className="btn btn-danger mt-2"
                  onClick={() => {
                    reset();
                  }}>
                  {CLEAR}
                </button>

                <button
                  type="submit"
                  className="btn btn-success mt-2"
                  disabled={!selectedBranchIds.length}>
                  {SAVE}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GLcodeMappingV2;

