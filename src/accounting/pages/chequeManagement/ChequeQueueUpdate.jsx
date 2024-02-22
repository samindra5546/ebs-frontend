import React, { useState } from 'react';
import { useForm } from 'react-hook-form';

const ChequeQueueUpdate = () => {
  const [editableItem, setEditableItem] = useState({});

  const {
    register: regForUpdate,
    handleSubmit: submitForUpdate,
    reset: resetForUpdate,
    control: updateFormControl,
    setValue: setValueForUpdate,
    // clearErrors,
    formState: { errors: regUpdateErrors }
  } = useForm({
    // resolver: yupResolver(chequeMgmtChequeAddSchema),

    values: {
      bankId: editableItem?.bankId,
      chequeType: editableItem?.chequeType,
      bankBranchId: editableItem?.bankBranchId,
      banKAccountId: editableItem?.banKAccountId,

      chequeNo: editableItem?.chequeNo,
      passDate: editableItem?.passDate,
      expireDate: editableItem?.expireDate,
      party: editableItem?.party
    }
  });

  const submitForm = (data) => {
    console.log(data);
  };

  return (
    <div>
      <form onSubmit={submitForUpdate(submitForm)}>
        <>
          <div className="form-group row">
            <div className="col-xl-6">
              <label className="col-lg-12 col-form-label" htmlFor="chequeNo">
                Cheque Number
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-12">
                <input
                  type="text"
                  className="form-control"
                  id="chequeNo"
                  name="chequeNo"
                  placeholder="Enter Party Name"
                  {...regForUpdate('chequeNo', {
                    required: 'Please enter cheque number'
                  })}
                />
                {regUpdateErrors && (
                  <p className="text-danger m-0">
                    {regUpdateErrors.chequeNo?.message}
                  </p>
                )}
              </div>
            </div>
            <div className="col-xl-6">
              <label className="col-lg-12 col-form-label" htmlFor="party">
                Party Name
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-12">
                <input
                  type="text"
                  className="form-control"
                  id="party"
                  name="party"
                  placeholder="Enter Party Name"
                  {...regForUpdate('party', {
                    required: 'Please enter party name.'
                  })}
                />
                {regUpdateErrors && (
                  <p className="text-danger m-0">
                    {regUpdateErrors.party?.message}
                  </p>
                )}
              </div>
            </div>
          </div>
          <div className="d-flex justify-content-end gap-3 mt-4">
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => resetForUpdate()}>
              Reset
            </button>

            <button type="submit" className="btn btn-primary">
              Save
            </button>
          </div>
        </>{' '}
      </form>
    </div>
  );
};

export default ChequeQueueUpdate;

