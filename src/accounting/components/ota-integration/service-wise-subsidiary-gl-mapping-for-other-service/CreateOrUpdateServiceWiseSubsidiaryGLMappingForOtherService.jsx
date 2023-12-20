import React from 'react'
import { useForm } from 'react-hook-form';

const CreateOrUpdateServiceWiseSubsidiaryGLMappingForOtherService = () => {

  const {
    register,
    reset,
    control,
    handleSubmit,
    formState: {error}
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
            <div className="row px-5 d-flex align-items-center justify-content-center">

              {/* fields */}
              
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CreateOrUpdateServiceWiseSubsidiaryGLMappingForOtherService