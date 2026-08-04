import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import Loading from '@accounting/components/common/Loading';
import { FORM_TEXTS } from '@accounting/utils/formText';
import { useState } from 'react';
import { Button, Tab, Tabs } from 'react-bootstrap';

const toFieldProps = ({ col, ...field }) => field;

const sectionFieldNames = (section) =>
  section?.fields?.map((field) => field?.name) ?? [];

const sectionHasError = (section, errors) =>
  sectionFieldNames(section).some((name) => !!errors?.[name]);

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
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const lastIndex = (sections?.length ?? 1) - 1;
  const isLastTab = activeIndex >= lastIndex;

  /**
   * Every tab from `activeIndex` up to (but excluding) `targetIndex` must pass
   * validation before the user can land on `targetIndex`. Moving backwards is
   * always allowed — the fields behind you were already validated to get here.
   */
  const canReach = async (targetIndex) => {
    if (targetIndex <= activeIndex) return true;

    for (let index = activeIndex; index < targetIndex; index += 1) {
      const isValid = await trigger(sectionFieldNames(sections?.[index]));

      if (!isValid) {
        // Park the user on the first tab that actually failed.
        setActiveIndex(index);
        return false;
      }
    }

    return true;
  };

  const goTo = async (targetIndex) => {
    if (await canReach(targetIndex)) setActiveIndex(targetIndex);
  };

  const handleSelect = (eventKey) => goTo(Number(eventKey));

  const handleReset = () => {
    setActiveIndex(0);
    onReset();
  };

  /**
   * Nothing may submit the form from a non-final tab — not the buttons, and not
   * an implicit submit (Enter inside a text field).
   */
  const handleFormSubmit = (event) => {
    if (!isLastTab) {
      event.preventDefault();
      return;
    }

    onSubmit(event);
  };

  return (
    <CommonModal
      show={true}
      size="lg"
      onClose={onClose}
      title={`${isUpdating ? 'Update' : 'Add'} Employee`}
      showCloseButton>
      <form onSubmit={handleFormSubmit}>
        {isDetailsLoading ? (
          <Loading />
        ) : (
          <Tabs
            id="employee-form-tabs"
            activeKey={activeIndex}
            onSelect={handleSelect}
            className="mb-3"
            style={{ fontWeight: 'bold', fontSize: '15px' }}>
            {sections?.map((section, index) => (
              <Tab
                key={section?.id}
                eventKey={index}
                title={
                  <span
                    className={
                      sectionHasError(section, errors) ? 'text-danger' : ''
                    }>
                    {section?.title}
                  </span>
                }>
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
              </Tab>
            ))}
          </Tabs>
        )}

        <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
          <Button
            type="reset"
            size="sm"
            variant="outline-danger"
            onClick={handleReset}
            disabled={isSubmitting || isDetailsLoading || !isDirty}>
            {FORM_TEXTS.CLEAR}
          </Button>

          {activeIndex > 0 && (
            <Button
              type="button"
              size="sm"
              variant="outline-secondary"
              onClick={() => goTo(activeIndex - 1)}
              disabled={isSubmitting || isDetailsLoading}>
              {FORM_TEXTS.PREVIOUS}
            </Button>
          )}

          {/*
            The distinct `key`s are load-bearing: without them React reuses the
            same <button> DOM node across the Next -> Submit swap and only
            mutates its `type`. Because `goTo` is async, that mutation lands in
            a microtask that runs BEFORE the browser evaluates the click's
            activation behaviour — so the very click that advanced to the last
            tab would then be honoured as a submit. Separate keys force a real
            unmount/mount, leaving the clicked node a type="button" throughout.
          */}
          {isLastTab ? (
            <Button
              key="employee-form-submit"
              type="submit"
              size="sm"
              variant="success"
              disabled={isSubmitting || isDetailsLoading || !isDirty}>
              {isUpdating ? FORM_TEXTS.UPDATE : FORM_TEXTS.SUBMIT}
            </Button>
          ) : (
            <Button
              key="employee-form-next"
              type="button"
              size="sm"
              variant="success"
              onClick={() => goTo(activeIndex + 1)}
              disabled={isSubmitting || isDetailsLoading}>
              {FORM_TEXTS.NEXT}
            </Button>
          )}
        </div>
      </form>
    </CommonModal>
  );
};

export default EmployeeFormModal;
