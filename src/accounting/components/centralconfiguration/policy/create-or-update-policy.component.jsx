import { useMemo } from 'react';
import { useForm } from 'react-hook-form';

import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row } from 'react-bootstrap';
import * as yup from 'yup';
import { API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useGET from '@accounting/hooks/use-get.hook';
import usePut from '@accounting/hooks/use-put.hook';
import { notifySuccess } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';

export const CreateOrUpdatePolicy = ({ closeBtn, editItem = {}, refetch }) => {
  const holidayDetailsSchema = yup.object().shape({
    policyRuleId: yup.string().required('Holiday Name is required'),
    branchId: yup.array().min(1, 'At Least A Branch is required')
  });

  const { data: { data: Branches = [] } = {} } = useGET(API.DropdownForBranch);
  const { data: { data: PolicyRules = [] } = {} } = useGET(API.policyDropdown);

  const presentlySelectedBranchIds = editItem?.branchId;

  const preSelectedBranches = useMemo(
    () =>
      Branches?.filter((b) => presentlySelectedBranchIds?.includes(b?.id))?.map(
        (b) => ({ label: b?.name, value: b?.id })
      ) ?? [],
    [Branches, presentlySelectedBranchIds]
  );

  const formValues = useMemo(
    () => ({
      policyRuleId: editItem?.policyRuleId ?? null,
      branchId: preSelectedBranches
    }),
    [editItem?.policyRuleId, preSelectedBranches]
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(holidayDetailsSchema),
    defaultValues: { policyRuleId: null, branchId: [] },
    values: formValues
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    closeBtn();
    reset();
  };

  const { mutate: PolicyUpdate, isLoading: updateInProgress } = usePut(
    API.UpdatePolicy,
    onSuccess
  );

  const onSubmit = (data) => {
    let payload = {
      branchId: data?.branchId?.map((i) => i.value),
      policyRuleId: data?.policyRuleId
    };

    // console.log(payload);
    PolicyUpdate(payload);
  };

  const { UPDATE } = FORM_TEXTS;

  const fields = [
    {
      label: 'Policy Rules Name',
      type: 'searchableDropdown',
      name: 'policyRuleId',
      options: PolicyRules
    },
    {
      label: 'Branch',
      type: 'searchableMultiselectDropdown',
      name: 'branchId',
      options: Branches?.map((c) => ({ label: c.name, value: c.id }))
    }
  ];

  return (
    <div className="card-body">
      <form
        className="form-valid"
        action="#"
        method="post"
        onSubmit={handleSubmit(onSubmit)}>
        <Row>
          {fields?.map((field, fKey) => (
            <Col key={fKey} lg={6}>
              <CommonInputFields
                label={field?.label}
                name={field?.name}
                type={field?.type}
                control={control}
                errors={errors}
                required={true}
                {...(field?.type === 'searchableDropdown' && {
                  isClearable: true
                })}
                options={field?.options}
              />
            </Col>
          ))}
        </Row>

        <div className="d-flex align-items-center justify-content-center mt-2 gap-3">
          {/* <Button type="button" variant="danger" onClick={fnClear}>
              {CLEAR}
            </Button> */}
          <Button type="submit" variant="success" disabled={updateInProgress}>
            {UPDATE}
          </Button>
        </div>
      </form>
    </div>
  );
};
