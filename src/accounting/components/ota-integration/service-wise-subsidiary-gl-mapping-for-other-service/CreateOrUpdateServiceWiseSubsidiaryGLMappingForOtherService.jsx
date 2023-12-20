import React from 'react'
import { useForm } from 'react-hook-form';
import { Col } from 'react-bootstrap';
import { CustomFieldLayout } from '../../common/CommonInputFields';
import { Controller } from 'react-hook-form';
import { InputGroup } from 'react-bootstrap';
import { Form } from 'react-bootstrap';
import { allowOnlyIntegerNumber } from './../../../utils/commonFunc';

const CreateOrUpdateServiceWiseSubsidiaryGLMappingForOtherService = ({
  fieldList
}) => {

  const {
    register,
    reset,
    control,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm({
    defaultValue: {}
  });

  function onSubmit() {
    console.log('submitted...');
  }

  return (
    <div className="row">
      <div className="card-body">
        <div className="form-validation">
          <form
            className="form-valide"
            action="#"
            method="post"
            onSubmit={handleSubmit(onSubmit)}>
            <div className="row mx-0 px-0 d-flex align-items-center justify-content-center">
              <Col xs={12} sm={4}>
              </Col>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CreateOrUpdateServiceWiseSubsidiaryGLMappingForOtherService