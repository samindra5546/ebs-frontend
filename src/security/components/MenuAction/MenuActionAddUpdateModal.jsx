import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { Modal } from 'react-bootstrap';
import * as yup from 'yup';
import FormInputLabel from '../../../common/components/FormComponents/FormInputLabel';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import TextAreaInputController from '../../../common/components/FormComponents/TextAreaInputController';
import TextInputController from '../../../common/components/FormComponents/TextInputController';
import useValidatedForm from '../../../common/hooks/useValidatedForm';
import CustomLoading from '../../../flight/components/SharedLayouts/CustomLoading';
import { handleOnErrorValidationMessage } from '../../../flight/helpers/validationMessageHandler';
import useSecurityCreate from '../../hooks/useSecurityCreate';
import useSecurityUpdate from '../../hooks/useSecurityUpdate';

const MenuActionAddUpdateModal = ({
  show,
  handleClose,
  refetch,
  menuId,
  menuActionId
}) => {
  const isUpdating = Boolean(menuActionId);

  const menuActionSchema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('This field is required')
        .max(200, 'Name should be less than 200 characters'),
      apiRoute: yup
        .string()
        .trim()
        .required('This field is required')
        .max(500, 'API routes should be less than 500 characters')
    })
    .required();

  const { control, handleSubmit, setValue, reset } =
    useValidatedForm(menuActionSchema);

  const formInputs = [
    {
      name: 'name',
      required: true
    },
    {
      name: 'apiRoute',
      required: true
    },
    {
      name: 'componentCode'
    }
  ];

  const setFormValues = (data) => {
    reset();

    formInputs.forEach(({ name }) => {
      setValue(name, data[name]);
    });
  };

  const {
    data: { data: menuActionForUpdate = {} } = {},
    isLoading: isLoadingMenuAction
  } = useQuery([`/api/MenuAction/Get/${menuActionId}`], {
    enabled: !!menuActionId,
    onSuccess: ({ data }) => {
      setFormValues(data);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  const { mutate: menuActionAdd, isLoading: menuActionAddLoading } =
    useSecurityCreate({
      endpoint: '/api/MenuAction/Add',
      onSuccess: () => {
        refetch();
        handleClose();
      }
    });

  const { mutate: menuActionUpdate, isLoading: menuActionUpdateLoading } =
    useSecurityUpdate({
      endpoint: '/api/MenuAction/Update',
      onSuccess: () => {
        refetch();
        handleClose();
      }
    });

  const onUpdateReset = () => {
    isUpdating ? reset(menuActionForUpdate) : reset();
  };

  const handleFormReset = () => (isUpdating ? handleClose() : reset());

  const handleFormSubmit = (data) => {
    data['menuId'] = menuId;

    if (isUpdating) {
      data['id'] = menuActionForUpdate?.id;
      menuActionUpdate(data);
    } else {
      menuActionAdd(data);
    }
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop="static"
      keyboard={false}
      centered
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title>Menu Action {isUpdating ? 'Update' : 'Add'}</Modal.Title>
      </Modal.Header>
      <Modal.Body className="py-3">
        {isUpdating && isLoadingMenuAction ? (
          <CustomLoading fullscreen={false} />
        ) : (
          <div className="form-validation">
            <form onSubmit={handleSubmit(handleFormSubmit)}>
              <div
                className={`form-group row row-cols-1 row-cols-md-1 row-cols-lg-2 `}>
                <div className="col form-group mb-3 row">
                  <div className="col-xl-4">
                    <FormInputLabel
                      label={'Name'}
                      inputName={'name'}
                      required={true}
                    />
                  </div>
                  <div className="col-xl-8">
                    <TextInputController control={control} name={'name'} />
                  </div>
                </div>
                <div className="col form-group mb-3 row">
                  <div className="col-xl-4">
                    <FormInputLabel
                      label={'Component Code'}
                      inputName={'componentCode'}
                    />
                  </div>
                  <div className="col-xl-8">
                    <TextInputController
                      control={control}
                      name={'componentCode'}
                    />
                  </div>
                </div>
              </div>

              <div className={`form-group row row-cols-1`}>
                <div className="col form-group mb-3 row">
                  <div className="col-xl-2">
                    <FormInputLabel
                      label={'Api Routes'}
                      inputName={'apiRoute'}
                      required
                    />
                  </div>
                  <div className="col-xl-10 ps-2 pe-5">
                    <TextAreaInputController
                      control={control}
                      name={'apiRoute'}
                      rowNumber={3}
                    />
                  </div>
                </div>
              </div>

              <SimpleFormActions
                onFormReset={handleFormReset}
                onUpdateReset={onUpdateReset}
                isUpdating={isUpdating}
                isLoading={menuActionAddLoading || menuActionUpdateLoading}
              />
            </form>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default MenuActionAddUpdateModal;

