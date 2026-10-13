// --- local ---
import { fontStackFor } from './chequeTemplate';

const INK = '#000000';
const PLACEHOLDER_INK = '#8a8f98';

// The leaf's eight date boxes, D D M M Y Y Y Y. MM and YYYY open a new group,
// which is where the optional extra gap goes.
const DATE_SLOTS = ['d1', 'd2', 'm1', 'm2', 'y1', 'y2', 'y3', 'y4'];
const GROUP_STARTS = new Set(['m1', 'y1']);

/**
 * The text of one cheque element, styled entirely inline.
 *
 * Shared by the designer and the print sheet so the two cannot render a field
 * differently. The print sheet is printed from an iframe that copies no app
 * styles, which is why nothing here may rely on a class name.
 *
 * `len(mm)` / `fontLen(pt)` turn physical units into the caller's CSS lengths:
 * scaled px in the designer, literal mm / pt on paper.
 */
const ChequeFieldContent = ({
  id,
  element,
  text,
  fontFamily,
  len,
  fontLen,
  muted = false
}) => {
  const base = {
    display: 'block',
    fontFamily: fontStackFor(fontFamily),
    fontSize: fontLen(element.fontSize),
    fontWeight: element.bold ? 700 : 400,
    lineHeight: 1,
    color: muted ? PLACEHOLDER_INK : INK,
    whiteSpace: 'nowrap'
  };

  if (id === 'date') {
    // One fixed-width box per digit rather than letter-spacing: glyphs differ
    // in width, so letter-spacing would drift off the printed boxes.
    return (
      <span style={{ ...base, display: 'flex' }}>
        {DATE_SLOTS.map((slot, index) => (
          <span
            key={slot}
            style={{
              flex: 'none',
              width: len(element.digitPitch),
              marginLeft: GROUP_STARTS.has(slot) ? len(element.groupGap) : 0,
              textAlign: 'center'
            }}>
            {text[index] ?? ''}
          </span>
        ))}
      </span>
    );
  }

  if (id === 'amountInWords') {
    // The first line starts after the leaf's printed "The Sum of Taka"; any
    // wrapped line starts back at the element's left edge.
    return (
      <span
        style={{
          ...base,
          width: len(element.width),
          whiteSpace: 'normal',
          overflowWrap: 'anywhere',
          lineHeight: len(element.lineHeight),
          textIndent: len(element.firstLineIndent)
        }}>
        {text}
      </span>
    );
  }

  if (id === 'acPayee') {
    return (
      <span
        style={{
          ...base,
          display: 'inline-block',
          border: element.bordered ? `${len(0.3)} solid currentColor` : 'none',
          padding: `${len(0.8)} ${len(2)}`
        }}>
        {text}
      </span>
    );
  }

  return <span style={base}>{text}</span>;
};

export default ChequeFieldContent;
