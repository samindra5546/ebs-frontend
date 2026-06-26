import { Accordion, Col, Row } from 'react-bootstrap';
import CommonInputFields from '@/accounting/components/common/CommonInputFields';

/**
 * Template loader — collapsible dropdown that loads a saved template into the form.
 */
export default function TemplateSelect({
  section,
  control,
  errors,
  handleTemplateChange
}) {
  return (
    <Accordion>
      <Accordion.Item
        eventKey="0"
        style={{
          marginBottom: 0,
          paddingBottom: 0
        }}>
        <Accordion.Header style={{ lineHeight: '0.8' }}>
          <span className="fw-bold">Template Selection</span>
        </Accordion.Header>
        <Accordion.Body>
          <Row>
            {section?.fields?.map((field) => (
              <Col key={field?.name} xl={6} xxl={4}>
                <CommonInputFields
                  control={control}
                  type={field?.type}
                  name={field?.name}
                  label={field?.label}
                  placeholder={field?.placeholder}
                  disabled={field?.disabled}
                  required={field?.required}
                  floatingLabel={field?.floatingLabel}
                  noBottomMargin={true}
                  errors={errors}
                  {...(field?.type === 'searchableDropdown' && {
                    labelKey: field?.dataLabel,
                    valueKey: field?.dataValue,
                    options: field?.options,
                    onChangeHandler: (data) => handleTemplateChange(data)
                  })}
                />
              </Col>
            ))}
          </Row>
        </Accordion.Body>
      </Accordion.Item>
    </Accordion>
  );
}
