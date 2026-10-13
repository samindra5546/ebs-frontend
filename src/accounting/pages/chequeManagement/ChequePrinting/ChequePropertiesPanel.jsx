// --- third-party packages ---
import { useEffect, useRef, useState } from 'react';
import { Form } from 'react-bootstrap';

// --- local ---
import {
  CHEQUE_ELEMENTS,
  CHEQUE_SIZE_LIMITS,
  ELEMENT_PROPERTIES,
  FONT_OPTIONS,
  PAPER_OPTIONS
} from './chequeTemplate';
import styles from './chequePrinting.module.css';

/**
 * Number input that lets the user clear it and type freely.
 *
 * Committing on every keystroke while also displaying the committed value would
 * snap an emptied field straight back to its old number. So it shows its own
 * draft while focused, commits whenever the draft parses, and falls back to the
 * committed (already clamped) value on blur.
 */
const NumberField = ({
  id,
  label,
  unit,
  value,
  step,
  min,
  max,
  hint,
  onCommit
}) => {
  const [draft, setDraft] = useState(String(value));
  const focusedRef = useRef(false);

  useEffect(() => {
    if (!focusedRef.current) setDraft(String(value));
  }, [value]);

  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div className={hint ? styles.propWide : undefined}>
      <Form.Label htmlFor={id} className={styles.propLabel}>
        {label}
        {unit && <span className={styles.propUnit}> ({unit})</span>}
      </Form.Label>
      <Form.Control
        id={id}
        type="number"
        size="sm"
        inputMode="decimal"
        value={draft}
        step={step}
        min={min}
        max={max}
        aria-describedby={hintId}
        onFocus={() => {
          focusedRef.current = true;
        }}
        onBlur={() => {
          focusedRef.current = false;
          setDraft(String(value));
        }}
        // A focused number input steps its value on the mouse wheel, so
        // scrolling the panel would silently move a field.
        onWheel={(event) => event.currentTarget.blur()}
        onChange={(event) => {
          setDraft(event.target.value);
          const parsed = parseFloat(event.target.value);
          if (Number.isFinite(parsed)) onCommit(parsed);
        }}
      />
      {hint && (
        <div id={hintId} className={styles.propHint}>
          {hint}
        </div>
      )}
    </div>
  );
};

const PropertyControl = ({ elementId, property, value, onChange }) => {
  const id = `cheque-prop-${elementId}-${property.key}`;

  if (property.type === 'boolean') {
    return (
      <Form.Check
        type="switch"
        id={id}
        className={`${styles.propWide} mb-0`}
        label={property.label}
        checked={!!value}
        onChange={(event) => onChange({ [property.key]: event.target.checked })}
      />
    );
  }

  if (property.type === 'text') {
    return (
      <div>
        <Form.Label htmlFor={id} className={styles.propLabel}>
          {property.label}
        </Form.Label>
        <Form.Control
          id={id}
          size="sm"
          value={value ?? ''}
          maxLength={property.maxLength}
          onChange={(event) => onChange({ [property.key]: event.target.value })}
        />
      </div>
    );
  }

  return (
    <NumberField
      id={id}
      label={property.label}
      unit={property.unit}
      value={value}
      step={property.step}
      min={property.min ?? 0}
      max={property.max}
      hint={property.hint}
      onCommit={(next) => onChange({ [property.key]: next })}
    />
  );
};

const ChequePropertiesPanel = ({
  template,
  selectedId,
  onSelect,
  onElementChange,
  onSettingsChange
}) => {
  const element = selectedId ? template.elements[selectedId] : null;

  return (
    <aside className={styles.panel} aria-label="Layout properties">
      <section className={styles.panelSection}>
        <h5 className={styles.panelTitle}>Field</h5>
        <Form.Select
          size="sm"
          value={selectedId ?? ''}
          onChange={(event) => onSelect(event.target.value || null)}
          aria-label="Field to edit"
          data-testid="cheque-field-picker">
          <option value="">Select a field…</option>
          {CHEQUE_ELEMENTS.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </Form.Select>

        {element ? (
          <div className={styles.propGrid}>
            {ELEMENT_PROPERTIES[selectedId].map((property) => (
              <PropertyControl
                // Keyed per field so a half-typed draft never carries over to
                // the next field selected.
                key={`${selectedId}-${property.key}`}
                elementId={selectedId}
                property={property}
                value={element[property.key]}
                onChange={(patch) => onElementChange(selectedId, patch)}
              />
            ))}
          </div>
        ) : (
          <p className={`${styles.hint} mb-0 mt-2`}>
            Click a field on the cheque, or pick one here, to adjust its
            position and type.
          </p>
        )}
      </section>

      <section className={styles.panelSection}>
        <h5 className={styles.panelTitle}>Cheque leaf &amp; printer</h5>
        <div className={styles.propGrid}>
          <NumberField
            id="cheque-size-width"
            label="Leaf width"
            unit="mm"
            value={template.size.width}
            step={0.5}
            min={CHEQUE_SIZE_LIMITS.width.min}
            max={CHEQUE_SIZE_LIMITS.width.max}
            onCommit={(width) => onSettingsChange({ size: { width } })}
          />
          <NumberField
            id="cheque-size-height"
            label="Leaf height"
            unit="mm"
            value={template.size.height}
            step={0.5}
            min={CHEQUE_SIZE_LIMITS.height.min}
            max={CHEQUE_SIZE_LIMITS.height.max}
            onCommit={(height) => onSettingsChange({ size: { height } })}
          />

          <div className={styles.propWide}>
            <Form.Label htmlFor="cheque-paper" className={styles.propLabel}>
              Paper
            </Form.Label>
            <Form.Select
              id="cheque-paper"
              size="sm"
              value={template.print.paper}
              onChange={(event) =>
                onSettingsChange({ print: { paper: event.target.value } })
              }>
              {PAPER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.value === 'cheque'
                    ? `${option.label} (${template.size.width} × ${template.size.height} mm)`
                    : option.label}
                </option>
              ))}
            </Form.Select>
          </div>

          <NumberField
            id="cheque-offset-x"
            label="Print offset ↔"
            unit="mm"
            value={template.print.offsetX}
            step={0.5}
            min={-50}
            max={50}
            onCommit={(offsetX) => onSettingsChange({ print: { offsetX } })}
          />
          <NumberField
            id="cheque-offset-y"
            label="Print offset ↕"
            unit="mm"
            value={template.print.offsetY}
            step={0.5}
            min={-50}
            max={50}
            onCommit={(offsetY) => onSettingsChange({ print: { offsetY } })}
          />

          <div className={styles.propWide}>
            <Form.Label htmlFor="cheque-font" className={styles.propLabel}>
              Font
            </Form.Label>
            <Form.Select
              id="cheque-font"
              size="sm"
              value={template.fontFamily}
              onChange={(event) =>
                onSettingsChange({ fontFamily: event.target.value })
              }>
              {FONT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Form.Select>
          </div>
        </div>
        <p className={`${styles.hint} mb-0 mt-2`}>
          Print offsets shift every field at print time - use them when the
          printer feeds the leaf a few millimetres off. Positive moves right /
          down. On A4, the offset is where the leaf&apos;s top-left corner sits
          on the sheet.
        </p>
      </section>
    </aside>
  );
};

export default ChequePropertiesPanel;
