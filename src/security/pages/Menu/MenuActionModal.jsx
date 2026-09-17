// --- third-party packages ---
import React, { useMemo } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Modal } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

// --- other modules ---
import ReactSelectInput from '@/common/components/CustomInputComponents/ReactSelectInput';
import { handleOnErrorValidationMessage } from '@/flight/helpers/validationMessageHandler';
import useSecurityCreate from '@/security/hooks/useSecurityCreate';
import useSecurityDelete from '@/security/hooks/useSecurityDelete';
import useSecurityUpdate from '@/security/hooks/useSecurityUpdate';

//Menu create schema
const menu_schema = yup
  .object()
  .shape({
    name: yup
      .string()
      .trim()
      .required('Menu name is required')
      .max(200, 'Menu name should be less than 200 characters'),
    menuOrder: yup.string().trim().required('Menu Order is required'),
    frontendRoute: yup
      .string()
      .trim()
      .required('Frontend Route is required')
      .max(200, 'Frontend Route should be less than 200 characters')
  })
  .required();

const menuFields = [
  {
    title: 'Menu Name',
    name: 'name'
  },
  {
    title: 'Frontend Route',
    name: 'frontendRoute'
  },
  {
    title: 'Menu Order',
    name: 'menuOrder',
    type: 'number'
  }
];

const MenuActionModal = ({
  menuAction = {},
  handleClose = () => null,
  subModuleId = null
}) => {
  const queryClient = useQueryClient();
  const nodeHistory = menuAction?.key?.split('-');
  // const nodeId = nodeHistory[nodeHistory.length - 1];
  const nodeId = nodeHistory?.slice(-5).join('-');

  // Menu submit form
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(menu_schema),
    defaultValues: {
      isLeaf: true
    }
  });

  // get menu query
  const { data: editMenuNode } = useQuery([`/api/Menu/Get/${nodeId}`], {
    cacheTime: 0,
    enabled: menuAction?.action === 'edit',
    onSuccess: (data) => {
      reset(data?.data);
    },
    onError: (response) => {
      handleOnErrorValidationMessage(response);
    }
  });

  // dropdown of every node that can act as a parent, with its full path breadcrumb
  const { data: { data: parentPathOptionsRaw = [] } = {}, isLoading: parentPathLoading } =
    useQuery(['/api/Menu/DropdownForMenuParentsWithPath'], {
      enabled: menuAction?.action === 'edit'
    });

  // ReactSelectInput's own selected-value display always reads the "name" key
  // regardless of a custom labelKey, so the path is mapped onto "name" here
  // instead of changing that shared component.
  const parentPathOptions = useMemo(
    () => parentPathOptionsRaw?.map((option) => ({ ...option, name: option?.path })),
    [parentPathOptionsRaw]
  );

  const handleMutationSuccess = () => {
    queryClient.refetchQueries([
      `/api/Menu/GetUserWiseMenu?subModuleId=${subModuleId}`
    ]);
    handleClose();
  };

  // add menu mutation
  const { mutate: addMenuMutation, isLoading: addMenuLoading } =
    useSecurityCreate({
      endpoint: '/api/Menu/Add',
      onSuccess: handleMutationSuccess
    });

  // update menu mutation
  const { mutate: updateMenuMutation, isLoading: updateMenuLoading } =
    useSecurityUpdate({
      endpoint: '/api/Menu/Update',
      onSuccess: handleMutationSuccess
    });

  // menu delete mutation
  const { mutate: deleteMenuMutation, isLoading: deleteMenuLoading } =
    useSecurityDelete({
      endpoint: '/api/Menu/Delete',
      onSuccess: handleMutationSuccess
    });

  const handleFormSubmit = (data) => {
    switch (menuAction?.action) {
      case 'add':
        data['subModuleId'] = subModuleId;
        if (nodeId) {
          data['parentId'] = nodeId === '0' ? null : nodeId;
        }
        addMenuMutation(data);
        break;

      case 'edit': {
        const selectedParent = parentPathOptions?.find(
          (option) => option?.id === data?.parentId
        );
        // A root entry (e.g. "Accounting/Configuration") is a synthetic
        // placeholder for the submodule itself, not a real menu row — its id
        // can't be sent as parentId or the backend rejects it as invalid.
        // Picking one means "no parent, place directly under this submodule".
        const parentId = selectedParent?.isRoot ? null : data?.parentId;
        updateMenuMutation({
          ...editMenuNode?.data,
          ...data,
          id: editMenuNode?.data?.id,
          parentId,
          // GET /api/Menu/Get/{id} doesn't return submoduleId at all — fall back
          // to the submodule this tree view is currently scoped to, since that's
          // where the node actually lives unless the dropdown just moved it.
          submoduleId: selectedParent?.submoduleId ?? subModuleId
        });
        break;
      }

      default:
        break;
    }
  };

  const renderForm = useMemo(() => {
    return (
      <div>
        {menuFields?.map((menu, index) => {
          return (
            <div className="form-group mb-3 row" key={index + 1}>
              <label
                className="col-lg-5 col-form-label"
                htmlFor={`val-${menu?.name}`}>
                {menu?.title}
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-7">
                <input
                  type={menu?.type || 'text'}
                  className="form-control"
                  id={`val-${menu?.name}`}
                  placeholder={`Enter ${menu?.title}`}
                  {...register(menu?.name)}
                />
                {errors && (
                  <p className="text-danger m-0">
                    {errors[menu.name]?.message}
                  </p>
                )}
              </div>
            </div>
          );
        })}
        {menuAction?.action === 'edit' && (
          <div className="form-group mb-3 row">
            <label className="col-lg-5 col-form-label" htmlFor="val-parentId">
              Move To
            </label>
            <div className="col-lg-7">
              <Controller
                name="parentId"
                control={control}
                render={({ field }) => (
                  <ReactSelectInput
                    id="val-parentId"
                    options={parentPathOptions}
                    isLoading={parentPathLoading}
                    showLabelForSlug
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
          </div>
        )}
        {!(editMenuNode?.data?.id && !!menuAction?.children?.length) && (
          <div className="form-group mb-3 row align-items-center">
            <label className="col-lg-5 col-form-label" htmlFor="val-isLeaf">
              Leaf Status <span className="text-danger">&nbsp;*</span>
            </label>
            <div className="col-lg-7">
              <div className="form-check form-switch">
                <input
                  id="val-isLeaf"
                  className="form-check-input"
                  role="switch"
                  type="checkbox"
                  {...register('isLeaf')}
                />
                <label htmlFor="isLeaf" className="form-check-label">
                  Is Leaf
                </label>
              </div>
            </div>
          </div>
        )}
        
      </div>
    );
  });

  const renderModalBody = useMemo(() => {
    switch (menuAction?.action) {
      case 'add':
        return (
          <form
            className="form-valide"
            onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="row">
              <div className="col-xl-12">
                {renderForm}
                <div className="form-group mb-3 row gap-2">
                  <div className="col-lg-7 ms-auto d-flex gap-1">
                    <button type="submit" className="btn btn-success">
                      {addMenuLoading ? 'Adding...' : 'Add Menu'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        reset();
                      }}
                      className="btn btn-danger">
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </form>
        );

      case 'edit':
        return (
          <form
            className="form-valide"
            onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="row">
              <div className="col-xl-12">
                {renderForm}
                <div className="form-group mb-3 row gap-2">
                  <div className="col-lg-8 ms-auto d-flex gap-1">
                    <button type="submit" className="btn btn-success">
                      {updateMenuLoading ? 'Editing Menu...' : 'Edit Menu'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        reset(editMenuNode?.data);
                      }}
                      className="btn btn-danger">
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </form>
        );

      case 'delete':
        return (
          <div>
            <p className="mb-0">
              Are you sure you want to delete{' '}
              <strong>{menuAction?.title} ?</strong>
            </p>
            <p className="text-danger fw-bold fs-5">
              This action cannot be undone!
            </p>
            <div className="d-flex gap-2 justify-content-end">
              <button
                className="btn btn-success"
                onClick={() => deleteMenuMutation(nodeId)}>
                {deleteMenuLoading ? 'Deleting Menu...' : 'Delete Menu'}
              </button>
              <button onClick={handleClose} className="btn btn-danger">
                Cancel
              </button>
            </div>
          </div>
        );

      default:
        return <></>;
    }
  });

  return (
    <Modal
      show={!!menuAction?.key}
      aria-labelledby="contained-modal-title-vcenter"
      size={menuAction?.action === 'edit' ? 'lg' : undefined}
      centered
      backdrop="static"
      onHide={handleClose}>
      <Modal.Header closeButton>
        <Modal.Title
          id="contained-modal-title-vcenter"
          className="text-capitalize">
          {menuAction?.action} Menu
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>{renderModalBody}</Modal.Body>
    </Modal>
  );
};

export default MenuActionModal;
