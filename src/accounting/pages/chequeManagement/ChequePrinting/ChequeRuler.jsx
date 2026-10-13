// --- local ---
import styles from './chequePrinting.module.css';

const tickLengthFor = (mm, thickness) => {
  if (mm % 10 === 0) return thickness * 0.55;
  if (mm % 5 === 0) return thickness * 0.35;
  return thickness * 0.2;
};

/**
 * Millimetre ruler drawn along the top or left edge of the leaf. Ticks grow
 * from the edge that touches the cheque, so 0 lines up with its corner.
 *
 * `marker` (mm) highlights the selected field's left / top edge.
 */
const ChequeRuler = ({ orientation, lengthMm, scale, thickness, marker }) => {
  const horizontal = orientation === 'horizontal';
  const length = lengthMm * scale;
  // Below ~3 px per mm, 1 mm ticks merge into a grey smear.
  const minorStep = scale >= 3 ? 1 : 5;
  const labelStep = scale >= 2.5 ? 10 : 20;

  const ticks = [];
  for (let mm = 0; mm <= lengthMm; mm += minorStep) {
    // +0.5 lands a 1px line on a pixel instead of across two.
    const at = Math.round(mm * scale) + 0.5;
    const tick = tickLengthFor(mm, thickness);

    ticks.push(
      horizontal ? (
        <line key={mm} x1={at} x2={at} y1={thickness} y2={thickness - tick} />
      ) : (
        <line key={mm} y1={at} y2={at} x1={thickness} x2={thickness - tick} />
      )
    );

    if (mm > 0 && mm % labelStep === 0) {
      ticks.push(
        horizontal ? (
          <text key={`label-${mm}`} x={at + 2} y={thickness * 0.42}>
            {mm}
          </text>
        ) : (
          <text key={`label-${mm}`} x={2} y={at + 9}>
            {mm}
          </text>
        )
      );
    }
  }

  const markerAt = Number.isFinite(marker) ? marker * scale : null;

  return (
    <svg
      className={styles.ruler}
      width={horizontal ? length : thickness}
      height={horizontal ? thickness : length}
      aria-hidden="true"
      shapeRendering="crispEdges">
      <g className={styles.rulerTicks}>{ticks}</g>
      {markerAt !== null &&
        (horizontal ? (
          <line
            className={styles.rulerMarker}
            x1={markerAt}
            x2={markerAt}
            y1={0}
            y2={thickness}
          />
        ) : (
          <line
            className={styles.rulerMarker}
            y1={markerAt}
            y2={markerAt}
            x1={0}
            x2={thickness}
          />
        ))}
    </svg>
  );
};

export default ChequeRuler;
