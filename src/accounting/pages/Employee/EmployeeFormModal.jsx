import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import { allowOnlyPhoneNumber } from '@accounting/utils/commonFunc';
import { FORM_TEXTS } from '@accounting/utils/formText';
import React from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { MdClose } from 'react-icons/md';
import styles from '../chequeManagement/common.module.css';

/**
 * Turns one field config entry into the props `CommonInputFields` expects.
 *
 * `Customer.jsx` does this with a chain of `{...(field?.type === 'x' && {…})}`
 * spreads; a single pass-through keeps every field type working without the
 * per-type branching. Presentation-only keys (`isPhone`, `fullWidth`) are
 * stripped so they never reach a DOM node.
 */
const toFieldProps = ({ isPhone, fullWidth, ...field }) => ({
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
  <CommonModal show={true} size="xl">
    <div className="form-validation">
      <form className="form-valide" onSubmit={onSubmit}>
        <div className="d-flex justify-content-between">
          <h3 className="mb-3">{`${isUpdating ? 'Update' : 'Add'} Employee`}</h3>
          <div onClick={onClose} className={styles.hoverEffectPointer}>
            <MdClose size={20} />
          </div>
        </div>

        {isDetailsLoading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : (
          sections?.map((section) => (
            <fieldset
              key={section?.id}
              className="border rounded"
              style={{
                marginBottom: '2%',
                paddingLeft: '2%',
                paddingRight: '2%'
              }}>
              <legend className="float-none w-auto fs-4 fw-bold">
                {section?.title}
              </legend>

              <Row>
                {section?.fields?.map((field) => (
                  <Col
                    xs={12}
                    md={12}
                    lg={field?.fullWidth ? 12 : 6}
                    key={field?.name}>
                    <CommonInputFields
                      {...toFieldProps(field)}
                      control={control}
                      errors={errors}
                    />
                  </Col>
                ))}
              </Row>
            </fieldset>
          ))
        )}

        <div className="d-flex align-items-center justify-content-center mt-3 gap-3">
          <Button
            type="reset"
            variant="danger"
            onClick={onReset}
            disabled={isSubmitting || isDetailsLoading || !isDirty}>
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
    </div>
  </CommonModal>
);

export default EmployeeFormModal;
