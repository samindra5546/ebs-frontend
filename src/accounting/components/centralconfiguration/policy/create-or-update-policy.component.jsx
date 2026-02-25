import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import Select from 'react-select';

import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import usePut from '../../../hooks/use-put.hook';
import { FORM_TEXTS } from '../../../utils/formText';
import CommonInputFields from '../../common/CommonInputFields';
import { Button, Col, Row } from 'react-bootstrap';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

export const CreateOrUpdatePolicy = ({ closeBtn, editItem = {}, refetch }) => {
  const holidayDetailsSchema = yup.object().shape({
    policyRuleId: yup.string().required('Holiday Name is required'),
    branchId: yup.array().min(1, 'At Least A Branch is required')
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(holidayDetailsSchema),
    defaultValues: {
      policyRuleId: editItem?.policyRuleId ?? null,
      branchId: [
        { label: editItem?.branchName, value: editItem?.branchId?.[0] }
      ]
    }
  });

  const { data: { data: Branches = [] } = {} } = useGET(
    API.BranchByCompany
    // + '?includeInactive=true&includeVirtual=true&includeConsolidate=true&includeHeadOffice=true'
  );
  const { data: { data: PolicyRules = [] } = {} } = useGET(API.policyDropdown);

  // policy create mutation
  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    closeBtn();
    reset();
  };

  const { mutate: PolicyUpdate } = usePut(API.UpdatePolicy, onSuccess);

  const onSubmit = (data) => {
    let payload = {
      branchId: data?.branchId?.map((i) => parseInt(i.value)),
      policyRuleId: parseInt(data?.policyRuleId)
    };

    console.log(payload);
    // PolicyUpdate(payload);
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
      <div className="form-validation">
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
            <Button type="submit" variant="success">
              {UPDATE}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

