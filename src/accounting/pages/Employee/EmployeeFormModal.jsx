import SectionTitle from '@/common/components/SectionTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import Loading from '@accounting/components/common/Loading';
import { allowOnlyPhoneNumber } from '@accounting/utils/commonFunc';
import { FORM_TEXTS } from '@accounting/utils/formText';
import { Button } from 'react-bootstrap';

const toFieldProps = ({ col, isPhone, ...field }) => ({
  ...field,
  ...(isPhone && { onKeyPress: allowOnlyPhoneNumber })
});

const EmployeeFormModal = ({
  isUpdating,
  sections,
  control,
  errors,
  isDirty,
  isSubmitting,
  isDetailsLoading,
  onSubmit,
  onReset,
  onClose
}) => (
  <CommonModal
    show={true}
    size="lg"
    onClose={onClose}
    title={`${isUpdating ? 'Update' : 'Add'} Employee`}
    showCloseButton>
    <form onSubmit={onSubmit}>
      {isDetailsLoading ? (
        <Loading />
      ) : (
        sections?.map((section, index) => (
          <div key={section?.id} className={index > 0 ? 'mt-3' : ''}>
            <SectionTitle>{section?.title}</SectionTitle>

            <div className="row g-3">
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
          </div>
        ))
      )}

      <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
        <Button
          type="reset"
          size="sm"
          variant="outline-danger"
          onClick={onReset}
          disabled={isSubmitting || isDetailsLoading || !isDirty}>
          {FORM_TEXTS.CLEAR}
        </Button>

        <Button
          type="submit"
          size="sm"
          variant="success"
          disabled={isSubmitting || isDetailsLoading || !isDirty}>
          {isUpdating ? FORM_TEXTS.UPDATE : FORM_TEXTS.SUBMIT}
        </Button>
      </div>
    </form>
  </CommonModal>
);

export default EmployeeFormModal;
