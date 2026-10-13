// --- third-party packages ---
import React, { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Button, Form } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

// --- other modules ---
import CommonInputFields, {
  Label
} from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import Loading from '@accounting/components/common/Loading';
import { notifyError } from '@accounting/utils/customToast';
import { ErrorResponseHandler } from '@accounting/utils/error-handler';

// --- local ---
import useSecurityCreate from '../../hooks/useSecurityCreate';
import useSecurityUpdate from '../../hooks/useSecurityUpdate';
import ApiRouteEditor from './ApiRouteEditor';
import { joinRoutes, parseSavedRoutes } from './apiRoutes';

// No length cap on the routes: the old 500-character limit on the joined
// string was a frontend-only restriction (removed 2026-10-13, user decision).
const menuActionSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required('Name is required')
    .max(200, 'Name should be less than 200 characters'),
  apiRoutes: yup
    .array()
    .of(yup.string())
    .required('Add at least one API route')
    .min(1, 'Add at least one API route')
});

const EMPTY_FORM = { name: '', apiRoutes: [] };

const MenuActionAddUpdateModal = ({
  show,
  handleClose,
  refetch,
  menuId,
  menuActionId,
  // The menu's other actions, so a route they already grant can be flagged.
  otherActions = []
}) => {
  const isUpdating = Boolean(menuActionId);

  const [savedDuplicateCount, setSavedDuplicateCount] = useState(0);
  // Remounts the route editor on Reset, dropping its draft/feedback/undo.
  const [editorKey, setEditorKey] = useState(0);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(menuActionSchema),
    defaultValues: EMPTY_FORM
  });

  const loadSaved = (menuAction = {}) => {
    const { routes, duplicateCount } = parseSavedRoutes(menuAction?.apiRoute);
    setSavedDuplicateCount(duplicateCount);
    reset({
      name: menuAction?.name ?? '',
      componentCode: menuAction?.componentCode,
      apiRoutes: routes
    });
  };

  const {
    data: { data: menuActionForUpdate = {} } = {},
    isLoading: isLoadingMenuAction
  } = useQuery([`/api/MenuAction/Get/${menuActionId}`], {
    enabled: isUpdating,
    onSuccess: ({ data }) => loadSaved(data),
    onError: (error) => notifyError(ErrorResponseHandler(error))
  });

  const onSaved = () => {
    refetch();
    handleClose();
  };

  const { mutate: menuActionAdd, isLoading: menuActionAddLoading } =
    useSecurityCreate({ endpoint: '/api/MenuAction/Add', onSuccess: onSaved });

  const { mutate: menuActionUpdate, isLoading: menuActionUpdateLoading } =
    useSecurityUpdate({
      endpoint: '/api/MenuAction/Update',
      onSuccess: onSaved
    });

  const isSaving = menuActionAddLoading || menuActionUpdateLoading;
  const submitLabel = isUpdating ? 'Update' : 'Save';
  const busyLabel = isUpdating ? 'Updating...' : 'Saving...';

  const handleReset = () => {
    if (isUpdating) loadSaved(menuActionForUpdate);
    else reset(EMPTY_FORM);
    setEditorKey((key) => key + 1);
  };

  // Same body as before the route editor: `apiRoute` is still one
  // comma-separated string - the list is a form-side concern only.
  const handleFormSubmit = ({ name, componentCode, apiRoutes }) => {
    const payload = {
      name,
      apiRoute: joinRoutes(apiRoutes),
      componentCode,
      menuId
    };

    if (isUpdating) {
      menuActionUpdate({ ...payload, id: menuActionForUpdate?.id });
    } else {
      menuActionAdd(payload);
    }
  };

  const duplicateNotice =
    isUpdating && savedDuplicateCount > 0
      ? `${savedDuplicateCount} repeated ${
          savedDuplicateCount === 1 ? 'route was' : 'routes were'
        } removed from the saved list. Click Update to save the cleaned list.`
      : null;

  return (
    <CommonModal
      show={show}
      onClose={isSaving ? undefined : handleClose}
      title={`Menu Action ${isUpdating ? 'Update' : 'Add'}`}
      showCloseButton={!isSaving}
      size="lg"
      testId="menu-action-modal">
      {isUpdating && isLoadingMenuAction ? (
        <Loading />
      ) : (
        <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
          <div className="row">
            <div className="col-md-7">
              <CommonInputFields
                name="name"
                label="Name"
                type="text"
                placeholder="e.g. View"
                required
                floatingLabel
                disabled={isSaving}
                control={control}
                errors={errors}
              />
            </div>
            <div className="col-md-5">
              <CommonInputFields
                name="componentCode"
                label="Component Code"
                type="text"
                placeholder="e.g. 0001"
                floatingLabel
                disabled={isSaving}
                control={control}
                errors={errors}
              />
            </div>
          </div>

          <Label label="API Routes" required className="" />
          <Controller
            name="apiRoutes"
            control={control}
            render={({ field, fieldState }) => (
              <ApiRouteEditor
                key={editorKey}
                value={field.value}
                onChange={field.onChange}
                inputRef={field.ref}
                otherActions={otherActions}
                notice={duplicateNotice}
                invalid={!!fieldState.error}
                disabled={isSaving}
              />
            )}
          />
          {errors?.apiRoutes?.message && (
            <Form.Text
              className="text-danger"
              data-testid="field-apiRoutes-error">
              {errors.apiRoutes.message}
            </Form.Text>
          )}

          <div className="d-flex justify-content-between gap-2 mt-4">
            <Button
              type="button"
              variant="outline-secondary"
              disabled={isSaving}
              onClick={handleReset}>
              Reset
            </Button>
            <div className="d-flex gap-2">
              <Button
                type="button"
                variant="outline-secondary"
                disabled={isSaving}
                onClick={handleClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="success"
                disabled={isSaving}
                data-testid="menu-action-submit">
                {isSaving ? busyLabel : submitLabel}
              </Button>
            </div>
          </div>
        </form>
      )}
    </CommonModal>
  );
};

export default MenuActionAddUpdateModal;
