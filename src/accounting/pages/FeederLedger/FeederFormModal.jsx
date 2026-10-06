// --- third-party packages ---
import { Button } from 'react-bootstrap';

// --- @accounting module ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import Loading from '@accounting/components/common/Loading';
import { FORM_TEXTS } from '@accounting/utils/formText';

/** `col` is layout config for this file, not a prop the input understands. */
const toFieldProps = ({ col, ...field }) => field;

/**
 * Add / Update Feeder.
 *
 * Single flat section - unlike `EmployeeFormModal`, which splits its fields
 * across tabs, a feeder only carries a code, a name and its recon GL mapping,
 * so tabs would be pure overhead.
 */
const FeederFormModal = ({
  isUpdating,
  sections,
  control,
  errors,
  isDirty,
  isSubmitting,
  isDetailsLoading,
  onSubmit,
  onReset,
  onClose,
  style
}) => (
  <CommonModal
    show={true}
    size="lg"
    onClose={onClose}
    title={`${isUpdating ? 'Update' : 'Add'} Feeder`}
    showCloseButton
    style={style}>
    {isDetailsLoading ? (
      <Loading />
    ) : (
      <form onSubmit={onSubmit}>
        {sections?.map((section) => (
          <div className="row g-3 mb-3" key={section?.id}>
            {section?.fields?.map((field) => (
              <div className={field?.col ?? 'col-12'} key={field?.name}>
                <CommonInputFields
                  {...toFieldProps(field)}
                  control={control}
                  errors={errors}
                  floatingLabel
                  noBottomMargin
                />
              </div>
            ))}
          </div>
        ))}

        <div className="d-flex justify-content-end gap-3 mt-3">
          <Button
            type="button"
            variant="danger"
            disabled={isSubmitting || isDetailsLoading || !isDirty}
            onClick={() => onReset()}>
            {FORM_TEXTS.CLEAR}
          </Button>
          <Button
            type="submit"
            variant="success"
            disabled={isSubmitting || isDetailsLoading || !isDirty}>
            {isUpdating ? FORM_TEXTS.UPDATE : FORM_TEXTS.SUBMIT}
          </Button>
        </div>
      </form>
    )}
  </CommonModal>
);

export default FeederFormModal;
