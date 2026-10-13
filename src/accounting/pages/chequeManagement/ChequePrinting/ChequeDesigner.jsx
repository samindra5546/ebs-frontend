// --- third-party packages ---
import { useEffect, useRef, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { MdClose, MdImage, MdZoomIn, MdZoomOut } from 'react-icons/md';

// --- local ---
import ChequeFieldContent from './ChequeFieldContent';
import ChequeRuler from './ChequeRuler';
import { CHEQUE_ELEMENTS, MM_TO_PX, PT_TO_MM } from './chequeTemplate';
import styles from './chequePrinting.module.css';

const ZOOM_LEVELS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const SNAP_OPTIONS = [
  { value: 0, label: 'Off' },
  { value: 0.5, label: '0.5 mm' },
  { value: 1, label: '1 mm' }
];
const RULER_THICKNESS = 22;
const GRID_STEP_MM = 5;
const COARSE_NUDGE_MM = 5;
// With snapping off, arrow keys move by the finest step the layout keeps.
const FINE_NUDGE_MM = 0.1;

const NUDGE_DIRECTIONS = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1]
};

const roundTenth = (value) => Math.round(value * 10) / 10;

const formatMm = (value) => roundTenth(value).toFixed(1);

/**
 * The on-screen leaf: rulers, grid, an optional reference scan, and every
 * field, draggable with a pointer or nudged with the arrow keys.
 *
 * A drag is held as a local draft and committed once on release, so the page
 * (and its form) re-renders once per move instead of once per pointer event.
 *
 * Zoom, grid, snap and the reference image are viewing aids only - none of
 * them is part of the saved layout.
 */
const ChequeDesigner = ({
  template,
  texts,
  placeholders,
  selectedId,
  onSelect,
  onMoveElement
}) => {
  const [zoom, setZoom] = useState(1);
  const [showGrid, setShowGrid] = useState(true);
  const [snapStep, setSnapStep] = useState(0.5);
  const [reference, setReference] = useState(null);
  const [referenceOpacity, setReferenceOpacity] = useState(0.5);
  const [draft, setDraft] = useState(null);

  const dragRef = useRef(null);
  const draftRef = useRef(null);
  const referenceInputRef = useRef(null);

  const scale = MM_TO_PX * zoom;
  const { width, height } = template.size;

  const len = (mm) => `${mm * scale}px`;
  const fontLen = (pt) => `${pt * PT_TO_MM * scale}px`;

  // The reference scan is an object URL - release it when replaced or when
  // the page unmounts.
  useEffect(
    () => () => {
      if (reference?.url) URL.revokeObjectURL(reference.url);
    },
    [reference]
  );

  const place = (value, limit) => {
    const snapped = snapStep ? Math.round(value / snapStep) * snapStep : value;
    return roundTenth(Math.min(Math.max(snapped, 0), limit - 1));
  };

  const setDragDraft = (next) => {
    draftRef.current = next;
    setDraft(next);
  };

  const handlePointerDown = (id) => (event) => {
    if (event.button !== 0) return;
    // Stops text selection while dragging. It also cancels the focus a click
    // would normally give, so focus is moved explicitly.
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);

    const element = template.elements[id];
    dragRef.current = {
      id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: element.x,
      originY: element.y
    };
    onSelect(id);
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    setDragDraft({
      id: drag.id,
      x: place(drag.originX + (event.clientX - drag.startX) / scale, width),
      y: place(drag.originY + (event.clientY - drag.startY) / scale, height)
    });
  };

  const handlePointerUp = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;

    const committed = draftRef.current;
    setDragDraft(null);
    if (committed)
      onMoveElement(committed.id, { x: committed.x, y: committed.y });
  };

  const handlePointerCancel = (event) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragDraft(null);
  };

  const handleKeyDown = (id) => (event) => {
    const direction = NUDGE_DIRECTIONS[event.key];
    if (!direction) return;
    event.preventDefault();

    const step = event.shiftKey ? COARSE_NUDGE_MM : snapStep || FINE_NUDGE_MM;
    const element = template.elements[id];
    onMoveElement(id, {
      x: roundTenth(element.x + direction[0] * step),
      y: roundTenth(element.y + direction[1] * step)
    });
  };

  const handleSurfacePointerDown = (event) => {
    if (event.target === event.currentTarget) onSelect(null);
  };

  const changeZoom = (delta) => {
    const index = ZOOM_LEVELS.indexOf(zoom) + delta;
    if (index >= 0 && index < ZOOM_LEVELS.length) setZoom(ZOOM_LEVELS[index]);
  };

  const handleReferenceChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setReference({ url: URL.createObjectURL(file), name: file.name });
  };

  const positionOf = (id) => (draft?.id === id ? draft : template.elements[id]);
  const selectedPosition = selectedId ? positionOf(selectedId) : null;

  return (
    <div className={styles.designer}>
      <div className={styles.toolbar}>
        <div className={styles.toolGroup} role="group" aria-label="Zoom">
          <Button
            type="button"
            size="sm"
            variant="outline-secondary"
            onClick={() => changeZoom(-1)}
            disabled={zoom === ZOOM_LEVELS[0]}
            aria-label="Zoom out"
            title="Zoom out">
            <MdZoomOut size="1.15em" />
          </Button>
          <Form.Select
            size="sm"
            className={styles.zoomSelect}
            value={zoom}
            onChange={(event) => setZoom(Number(event.target.value))}
            aria-label="Zoom level">
            {ZOOM_LEVELS.map((level) => (
              <option key={level} value={level}>
                {Math.round(level * 100)}%
              </option>
            ))}
          </Form.Select>
          <Button
            type="button"
            size="sm"
            variant="outline-secondary"
            onClick={() => changeZoom(1)}
            disabled={zoom === ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
            aria-label="Zoom in"
            title="Zoom in">
            <MdZoomIn size="1.15em" />
          </Button>
        </div>

        <Form.Check
          type="switch"
          id="cheque-designer-grid"
          label="5 mm grid"
          checked={showGrid}
          onChange={(event) => setShowGrid(event.target.checked)}
          className="mb-0"
        />

        <div className={styles.toolGroup}>
          <Form.Label htmlFor="cheque-designer-snap" className="mb-0">
            Snap
          </Form.Label>
          <Form.Select
            id="cheque-designer-snap"
            size="sm"
            className={styles.snapSelect}
            value={snapStep}
            onChange={(event) => setSnapStep(Number(event.target.value))}>
            {SNAP_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Form.Select>
        </div>

        <div className={styles.toolGroup}>
          {reference ? (
            <>
              <span className={styles.referenceName} title={reference.name}>
                {reference.name}
              </span>
              <Form.Range
                className={styles.opacityRange}
                min={0.1}
                max={1}
                step={0.05}
                value={referenceOpacity}
                onChange={(event) =>
                  setReferenceOpacity(Number(event.target.value))
                }
                aria-label="Reference image opacity"
              />
              <Button
                type="button"
                size="sm"
                variant="outline-secondary"
                onClick={() => setReference(null)}
                aria-label="Remove reference image"
                title="Remove reference image">
                <MdClose size="1.15em" />
              </Button>
            </>
          ) : (
            <Button
              type="button"
              size="sm"
              variant="outline-secondary"
              className="d-inline-flex align-items-center gap-1"
              onClick={() => referenceInputRef.current?.click()}
              title="A scan of a blank leaf, cropped to its edges. Shown here only - never printed or saved.">
              <MdImage size="1.15em" /> Reference image
            </Button>
          )}
          <input
            ref={referenceInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleReferenceChange}
          />
        </div>
      </div>

      <div className={styles.viewport}>
        <div
          className={styles.stage}
          style={{
            gridTemplateColumns: `${RULER_THICKNESS}px ${width * scale}px`,
            gridTemplateRows: `${RULER_THICKNESS}px ${height * scale}px`
          }}>
          <div className={styles.rulerCorner} aria-hidden="true">
            mm
          </div>
          <ChequeRuler
            orientation="horizontal"
            lengthMm={width}
            scale={scale}
            thickness={RULER_THICKNESS}
            marker={selectedPosition?.x}
          />
          <ChequeRuler
            orientation="vertical"
            lengthMm={height}
            scale={scale}
            thickness={RULER_THICKNESS}
            marker={selectedPosition?.y}
          />

          <div
            className={`${styles.cheque} ${showGrid ? styles.chequeGrid : ''}`}
            style={
              showGrid
                ? {
                    backgroundSize: `${GRID_STEP_MM * scale}px ${GRID_STEP_MM * scale}px`
                  }
                : undefined
            }
            onPointerDown={handleSurfacePointerDown}
            data-testid="cheque-canvas">
            {reference && (
              <img
                src={reference.url}
                alt=""
                className={styles.referenceImage}
                style={{ opacity: referenceOpacity }}
                draggable={false}
              />
            )}

            {CHEQUE_ELEMENTS.map(({ id, label }) => {
              const element = template.elements[id];
              const position = positionOf(id);
              const isSelected = selectedId === id;
              const isDragging = draft?.id === id;
              const isPlaceholder = !texts[id];

              return (
                <div
                  key={id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={`${label}, ${formatMm(position.x)} mm from left, ${formatMm(position.y)} mm from top. Drag it, or use the arrow keys to move it.`}
                  className={[
                    styles.field,
                    isSelected ? styles.fieldSelected : '',
                    isDragging ? styles.fieldDragging : ''
                  ].join(' ')}
                  style={{ left: len(position.x), top: len(position.y) }}
                  onPointerDown={handlePointerDown(id)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerCancel}
                  onKeyDown={handleKeyDown(id)}
                  onFocus={() => onSelect(id)}
                  data-testid={`cheque-field-${id}`}>
                  {isSelected && (
                    <span className={styles.readout} aria-hidden="true">
                      {formatMm(position.x)} × {formatMm(position.y)} mm
                    </span>
                  )}
                  <ChequeFieldContent
                    id={id}
                    element={element}
                    text={texts[id] || placeholders[id]}
                    fontFamily={template.fontFamily}
                    len={len}
                    fontLen={fontLen}
                    muted={isPlaceholder}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p className={styles.hint}>
        Grey text is a placeholder and does not print. Drag a field, or select
        it and use the arrow keys (Shift moves {COARSE_NUDGE_MM} mm). At 100%
        the leaf is drawn at roughly its real size.
      </p>
    </div>
  );
};

export default ChequeDesigner;
