import { Modal } from 'react-bootstrap';
import { FadeLoader } from 'react-spinners';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';

export default function B2CUserHistoryDetailsModal({
  show,
  handleClose,
  isLoading = false,
  isActionLoading = false,
  handleSubmit = () => {},
  onSubmit,
  control,
  handleReset,
  refetch
}) {
  const filterFromInputs = () => {};

  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop="static"
      keyboard={false}
      centered
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title>B2C User History Details</Modal.Title>
      </Modal.Header>

      <Modal.Body className="py-3">
        {isLoading ? (
          <div className="container-fluid py-5 d-flex justify-content-center align-items-center ">
            <FadeLoader color="#9568ff" size={30} loading={true} />
          </div>
        ) : (
          <div className="form-validation">
            <form onSubmit={handleSubmit(onSubmit)}>
              <SimpleFormBuilder
                control={control}
                // formInputs={filterFromInputs}
              />

              <SimpleFormActions
                onFormReset={() => {
                  handleReset();
                  handleClose();
                }}
                onUpdateReset={handleReset}
                isUpdating={true}
                isLoading={isActionLoading}
              />
            </form>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
}
