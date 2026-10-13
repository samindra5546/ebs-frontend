// --- third-party packages ---
import React from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import Loading from '@accounting/components/common/Loading';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';

// --- local ---
import useSecurityCreate from '../../hooks/useSecurityCreate';
import useSecurityUpdate from '../../hooks/useSecurityUpdate';

const menuSchema = yup.object({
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
});

const EMPTY_FORM = {
  name: '',
  frontendRoute: '',
  menuOrder: '',
  isLeaf: true
};

/**
 * Add a menu (under `node`, or at the top of the submodule when `node` is
 * null) or edit `node`. Deleting is a confirmation on the tree itself.
 */
const MenuActionModal = ({
  mode,
  node = null,
  subModuleId = null,
  onSaved = () => null,
  handleClose = () => null
}) => {
  const isEdit = mode === 'edit';

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(menuSchema),
    defaultValues: EMPTY_FORM
  });

  const { data: editMenuNode, isFetching: editMenuLoading } = useQuery(
    [`/api/Menu/Get/${node?.id}`],
    {
      enabled: isEdit && !!node?.id,
      onSuccess: (data) => reset(data?.data),
      onError: (error) => {
        errorMessageHandler(error);
        handleClose();
      }
    }
  );

  // Every node that can act as a parent, labelled with its full path.
  const {
    data: { data: parentPathOptions = [] } = {},
    isLoading: parentPathLoading
  } = useQuery(['/api/Menu/DropdownForMenuParentsWithPath'], {
    enabled: isEdit
  });

  const onSuccess = () => {
    onSaved();
    handleClose();
  };

  const { mutate: addMenuMutation, isLoading: addMenuLoading } =
    useSecurityCreate({ endpoint: '/api/Menu/Add', onSuccess });

  const { mutate: updateMenuMutation, isLoading: updateMenuLoading } =
    useSecurityUpdate({ endpoint: '/api/Menu/Update', onSuccess });

  const isSaving = addMenuLoading || updateMenuLoading;
  const submitLabel = isEdit ? 'Update Menu' : 'Add Menu';
  const busyLabel = isEdit ? 'Updating Menu...' : 'Adding Menu...';

  const handleFormSubmit = (data) => {
    if (!isEdit) {
      addMenuMutation({
        ...data,
        subModuleId,
        parentId: node?.id ?? null
      });
      return;
    }

    const selectedParent = parentPathOptions?.find(
      (option) => option?.id === data?.parentId
    );
    // A root entry (e.g. "Accounting/Configuration") is a synthetic
    // placeholder for the submodule itself, not a real menu row - its id
    // can't be sent as parentId or the backend rejects it as invalid.
    // Picking one means "no parent, place directly under this submodule".
    const parentId = selectedParent?.isRoot ? null : data?.parentId;
    updateMenuMutation({
      ...editMenuNode?.data,
      ...data,
      id: editMenuNode?.data?.id,
      parentId,
      // GET /api/Menu/Get/{id} doesn't return submoduleId at all - fall back
      // to the submodule this tree is currently scoped to, since that's
      // where the node actually lives unless the dropdown just moved it.
      submoduleId: selectedParent?.submoduleId ?? subModuleId
    });
  };

  const handleReset = () => reset(isEdit ? editMenuNode?.data : EMPTY_FORM);

  // A menu that already has children has to stay a group.
  const canChangeLeaf = !(isEdit && !!node?.children?.length);

  let title = 'Add Menu';
  if (isEdit) title = `Edit Menu - ${node?.name ?? ''}`;
  else if (node?.name) title = `Add Menu under ${node.name}`;

  return (
    <CommonModal
      show
      onClose={isSaving ? undefined : handleClose}
      title={title}
      showCloseButton={!isSaving}
      size={isEdit ? 'lg' : 'md'}
      testId="menu-modal">
      {isEdit && editMenuLoading ? (
        <Loading />
      ) : (
        <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
          <CommonInputFields
            name="name"
            label="Menu Name"
            type="text"
            placeholder="Enter menu name"
            required
            floatingLabel
            control={control}
            errors={errors}
          />
          <div className="row">
            <div className="col-md-8">
              <CommonInputFields
                name="frontendRoute"
                label="Frontend Route"
                type="text"
                placeholder="e.g. voucher-list"
                required
                floatingLabel
                control={control}
                errors={errors}
              />
            </div>
            <div className="col-md-4">
              <CommonInputFields
                name="menuOrder"
                label="Menu Order"
                type="number"
                placeholder="e.g. 1"
                required
                floatingLabel
                control={control}
                errors={errors}
              />
            </div>
          </div>

          {isEdit && (
            <CommonInputFields
              name="parentId"
              label="Move To"
              type="searchableDropdown"
              placeholder="Select parent"
              options={parentPathOptions ?? []}
              labelKey="path"
              isLoading={parentPathLoading}
              optionMaxWidth="600px"
              floatingLabel
              control={control}
              errors={errors}
            />
          )}

          {canChangeLeaf && (
            <CommonInputFields
              name="isLeaf"
              type="checkbox"
              text="Is leaf (opens a page; uncheck for a group of menus)"
              control={control}
              errors={errors}
            />
          )}

          <div className="d-flex justify-content-end gap-2 mt-3">
            <Button
              type="button"
              variant="outline-secondary"
              disabled={isSaving}
              onClick={handleReset}>
              Reset
            </Button>
            <Button
              type="submit"
              variant="success"
              disabled={isSaving}
              data-testid="menu-modal-submit">
              {isSaving ? busyLabel : submitLabel}
            </Button>
          </div>
        </form>
      )}
    </CommonModal>
  );
};

export default MenuActionModal;
