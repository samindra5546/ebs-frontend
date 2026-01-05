import PropTypes from 'prop-types';
import React from 'react';
import { Modal } from 'react-bootstrap';
import FormInputLabel from '../../../common/components/FormComponents/FormInputLabel';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import TextInputController from '../../../common/components/FormComponents/TextInputController';
import CustomLoading from '../../../flight/components/SharedLayouts/CustomLoading';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const GatewayChannelModal = ({
  show,
  handleClose,
  handleFormReset,
  updateLoading,
  refetch,
  handleSubmit,
  onSubmit,
  control,
  filterFromInputs,
  dataLoading
}) => {
  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop="static"
      keyboard={false}
      centered
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title>Gateway Channel Update</Modal.Title>
      </Modal.Header>
      <Modal.Body className="py-3">
        {dataLoading ? (
          <CustomLoading fullscreen={false} />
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
                onUpdateReset={() => refetch()}
                isUpdating={true}
                isLoading={updateLoading}
              />
            </form>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
};

GatewayChannelModal.propTypes = {
  show: PropTypes.bool,
  handleClose: PropTypes.func,
  handleFormReset: PropTypes.func,
  updateLoading: PropTypes.bool,
  refetch: PropTypes.func,
  handleSubmit: PropTypes.func,
  onSubmit: PropTypes.func,
  control: PropTypes.object,
  filterFromInputs: PropTypes.array,
  dataLoading: PropTypes.bool
};

export default GatewayChannelModal;
