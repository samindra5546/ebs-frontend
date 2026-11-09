// --- third-party packages ---
import { useState } from 'react';
import { Button, Tab, Tabs } from 'react-bootstrap';

// --- @accounting module ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import Loading from '@accounting/components/common/Loading';
import { FORM_TEXTS } from '@accounting/utils/formText';

// Stepper design replaced by top fields + tabs (see below) - kept commented
// in case the step-by-step flow needs to come back.
// import FormStepper from '@/common/components/FormStepper/FormStepper';
// import SectionTitle from '@/common/components/SectionTitle';

const toFieldProps = ({ col, ...field }) => field;

// Was previously each field's own `col` (set in employeeConfig.js). Now
// forced to a strict 3-per-row grid regardless of that value, matching the
// Supplier/Customer redesign - e.g. Recon GL, a
// searchableMultiselectDropdown, is configured col-12 and would otherwise
// always take the full row width.
const fieldColClass = (field) =>
  field?.type === 'textarea' ? 'col-12' : 'col-12 col-md-4';

// Shared field-render block - was previously inlined once inside
// FormStepper's renderStep; extracted so both the always-visible top
// fields and the tab fields can reuse the exact same rendering logic.
const renderField = (field, control, errors) => (
  <div className={fieldColClass(field)} key={field?.name}>
    <CommonInputFields
      {...toFieldProps(field)}
      control={control}
      errors={errors}
      floatingLabel
      noBottomMargin
    />
  </div>
);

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
  onClose,
  style
}) => {
  // First section ("Employee Information") renders as the always-visible
  // top fields, the same way Supplier.jsx/Customer.jsx pull their first
  // step's fields to the top. The rest render as tabs.
  const [topSection, ...tabSections] = sections ?? [];
  const [activeTab, setActiveTab] = useState(tabSections?.[0]?.name);

  return (
    <CommonModal
      show={true}
      size="xl"
      onClose={onClose}
      title={`${isUpdating ? 'Update' : 'Add'} Employee`}
      showCloseButton
      style={style}>
      {isDetailsLoading ? (
        <Loading />
      ) : (
        <form onSubmit={onSubmit}>
          <div className="row g-3 mb-3">
            {topSection?.fields?.map((field) =>
              renderField(field, control, errors)
            )}
          </div>

          {tabSections?.length > 0 && (
            <Tabs
              activeKey={activeTab ?? tabSections?.[0]?.name}
              onSelect={(selectedTab) =>
                setActiveTab(selectedTab ?? tabSections?.[0]?.name)
              }
              className="mb-3">
              {tabSections.map((section) => (
                <Tab
                  key={section?.id}
                  eventKey={section?.name}
                  title={section?.title}>
                  <div className="row g-3">
                    {section?.fields?.map((field) =>
                      renderField(field, control, errors)
                    )}
                  </div>
                </Tab>
              ))}
            </Tabs>
          )}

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
};

export default EmployeeFormModal;
