// --- third-party packages ---
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useLazyGet from '@purchaseInventory/hooks/use-lazy-get.hook';
import usePost from '@purchaseInventory/hooks/use-post.hook';
import usePut from '@purchaseInventory/hooks/use-put.hook';

// --- other modules ---
import SectionTitle from '@/common/components/SectionTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';

// --- local ---
import uomManagementAddSchema from './uomManagementAddSchema';
import {
  EMPTY_VALUES,
  FIELD_COL,
  getUomInfoFields
} from './uomSetup.constants';

const UomFormModal = ({ show, mode, record, onClose, onSaved }) => {
  const isViewMode = mode === 'view';
  const isUpdating = mode === 'update' || mode === 'view';

  const { data: uomDetailRes } = useLazyGet(
    `${API.GET_UOM}/${record?.id}`,
    isUpdating ? record?.id : undefined
  );
  const uomDetail = uomDetailRes?.data ?? {};

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(uomManagementAddSchema),
    defaultValues: EMPTY_VALUES,
    values: isUpdating
      ? {
          name: uomDetail?.name ?? '',
          // `code` is not hydrated - there is no Code input to fill, the
          // backend owns that value.
          description: uomDetail?.description ?? ''
        }
      : EMPTY_VALUES
  });

  const onSuccess = (message) => {
    notifySuccess(
      message ||
        (mode === 'update'
          ? 'Unit of measurement updated successfully'
          : 'Unit of measurement created successfully')
    );
    onSaved?.();
  };

  const onError = (error) => {
    notifyError(
      error?.response?.data?.message ||
        (mode === 'update'
          ? 'Failed to update unit of measurement'
          : 'Failed to create unit of measurement')
    );
  };

  const { mutate: addUom, isLoading: addInProgress } = usePost(
    API.ADD_UOM,
    onSuccess,
    onError
  );

  const { mutate: updateUom, isLoading: updateInProgress } = usePut(
    API.UPDATE_UOM,
    onSuccess,
    false,
    { onError }
  );

  const inProgress = addInProgress || updateInProgress;

  const onSubmit = (formData) => {
    const payload = {
      name: formData.name?.trim(),
      // `code` is omitted entirely - the backend generates it.
      description: formData.description?.trim() ?? ''
    };

    if (mode === 'update') {
      updateUom({ id: record?.id, ...payload });
    } else {
      addUom(payload);
    }
  };

  const uomInfoFields = getUomInfoFields();

  const renderField = (field) => (
    <div className={FIELD_COL} key={field.name}>
      <CommonInputFields
        control={control}
        errors={errors}
        floatingLabel
        noBottomMargin
        {...field}
      />
    </div>
  );

  const modalTitle = isViewMode
    ? 'Unit of Measurement Details'
    : mode === 'update'
      ? 'Update Unit of Measurement'
      : 'Add New Unit of Measurement';

  return (
    <CommonModal
      show={show}
      onClose={onClose}
      size="lg"
      title={modalTitle}
      showCloseButton>
      <form onSubmit={handleSubmit(onSubmit)}>
        <fieldset disabled={isViewMode} className="border-0 p-0 m-0">
          <SectionTitle>Unit of Measurement Information</SectionTitle>
          <div className="row g-3 mb-3">
            {uomInfoFields.map(renderField)}

            <div className="col-12">
              <CommonInputFields
                control={control}
                errors={errors}
                floatingLabel
                noBottomMargin
                label="Description"
                name="description"
                type="textarea"
                placeholder="Enter Description"
                rows={2}
              />
            </div>
          </div>
        </fieldset>

        <div className="d-flex justify-content-end gap-3 pt-3 border-top">
          {isViewMode ? (
            <Button type="button" variant="outline-danger" onClick={onClose}>
              Close
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline-danger"
                onClick={onClose}
                disabled={inProgress}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="success"
                disabled={inProgress || !isDirty}>
                {mode === 'update' ? 'Update' : 'Save'}
              </Button>
            </>
          )}
        </div>
      </form>
    </CommonModal>
  );
};

export default UomFormModal;
