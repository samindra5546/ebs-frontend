import FormStepper from '@/common/components/FormStepper/FormStepper';
import SectionTitle from '@/common/components/SectionTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import Loading from '@accounting/components/common/Loading';
import { FORM_TEXTS } from '@accounting/utils/formText';

const toFieldProps = ({ col, ...field }) => field;

const toSteps = (sections = []) =>
  sections.map((section) => ({
    ...section,
    fieldNames: (section?.fields ?? [])
      .map((field) => field?.name)
      .filter(Boolean)
  }));

const EmployeeFormModal = ({
  isUpdating,
  sections,
  control,
  errors,
  isDirty,
  isSubmitting,
  isDetailsLoading,
  trigger,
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
    <FormStepper
      steps={toSteps(sections)}
      trigger={trigger}
      onSubmit={onSubmit}
      onClear={onReset}
      clearDisabled={isSubmitting || isDetailsLoading || !isDirty}
      submitDisabled={isSubmitting || isDetailsLoading || !isDirty}
      submitLabel={isUpdating ? FORM_TEXTS.UPDATE : FORM_TEXTS.SUBMIT}
      clearLabel={FORM_TEXTS.CLEAR}
      renderStep={(step) =>
        isDetailsLoading ? (
          <Loading />
        ) : (
          <>
            <SectionTitle>{step?.title}</SectionTitle>

            <div className="row g-3">
              {step?.fields?.map((field) => (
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
          </>
        )
      }
    />
  </CommonModal>
);

export default EmployeeFormModal;
