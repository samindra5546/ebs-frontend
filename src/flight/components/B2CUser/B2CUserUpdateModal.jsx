import React from 'react';
import { Modal } from 'react-bootstrap';
import { FadeLoader } from 'react-spinners';
import TextInputController from '../../../common/components/FormComponents/TextInputController';
import FormInputLabel from '../../../common/components/FormComponents/FormInputLabel';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';

export default function B2CUserUpdateModal({
  show,
  handleClose,
  handleFormReset,
  updateLoading,
  refetch,
  handleSubmit,
  onSubmit,
  control,
  filterFromInputs = [],
  dataLoading
}) {
  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop="static"
      keyboard={false}
      centered
      size="xl"
      style={{isolation: 'isolate', zIndex: 1111}}
      >
      <Modal.Header closeButton>
        <Modal.Title>B2C User Update</Modal.Title>
      </Modal.Header>

      <Modal.Body className="py-3">
        {dataLoading ? (
          <div className="container-fluid py-5 d-flex justify-content-center align-items-center ">
            <FadeLoader color="#9568ff" size={30} loading={true} />
          </div>
        ) : (
          <div className="form-validation">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div
                className={`form-group row row-cols-1 row-cols-md-1 row-cols-lg-2 `}>
                {filterFromInputs?.map(
                  ({
                    name = '',
                    label = '',
                    required = false,
                    controller: InputController = TextInputController,
                    inputProps = {}
                  }) => {
                    return (
                      <div className="col form-group mb-3 row" key={name}>
                        <div className="col-xl-4">
                          <FormInputLabel
                            label={label || convertToTitleCase(name)}
                            inputName={name}
                            required={required}
                          />
                        </div>
                        <div className="col-xl-8">
                          <InputController
                            control={control}
                            name={name}
                            {...inputProps}
                          />
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
              <SimpleFormActions
                onFormReset={() => {
                  handleFormReset();
                  handleClose();
                }}
                onUpdateReset={handleFormReset}
                isUpdating={true}
                isLoading={updateLoading}
              />
            </form>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
}
