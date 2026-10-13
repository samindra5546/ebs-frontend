// --- third-party packages ---
import { forwardRef } from 'react';

// --- local ---
import ChequeFieldContent from './ChequeFieldContent';
import { CHEQUE_ELEMENTS, fontStackFor, paperSizeFor } from './chequeTemplate';

const mm = (value) => `${value}mm`;
const pt = (value) => `${value}pt`;

const GUIDE_INK = '#6c757d';
const GUIDE_LINE = `0.2mm dashed ${GUIDE_INK}`;

/**
 * Builds the @page rule for a print. `margin: 0` matters twice over: the field
 * positions are measured from the paper edge, and with no margin Chrome has no
 * room for its date / URL header and footer.
 */
export const buildChequePageStyle = (template) => {
  const paper = paperSizeFor(template);
  return `
    @page { size: ${paper.width}mm ${paper.height}mm; margin: 0; }
    html, body { margin: 0 !important; padding: 0 !important; background: #ffffff; }
    *, *::before, *::after { box-sizing: border-box; }
  `;
};

/** 10 mm ticks along the leaf's top and left edges, for the test print. */
const EdgeTicks = ({ template, originX, originY }) => {
  const { width, height } = template.size;
  const ticks = [];

  for (let at = 10; at < width; at += 10) {
    ticks.push(
      <span
        key={`x${at}`}
        style={{
          position: 'absolute',
          left: mm(originX + at),
          top: mm(originY),
          width: 0,
          height: mm(at % 50 === 0 ? 4 : 2),
          borderLeft: `0.2mm solid ${GUIDE_INK}`
        }}
      />
    );
  }
  for (let at = 10; at < height; at += 10) {
    ticks.push(
      <span
        key={`y${at}`}
        style={{
          position: 'absolute',
          left: mm(originX),
          top: mm(originY + at),
          width: mm(at % 50 === 0 ? 4 : 2),
          height: 0,
          borderTop: `0.2mm solid ${GUIDE_INK}`
        }}
      />
    );
  }
  return ticks;
};

/**
 * What actually reaches the printer: the field text only, absolutely placed in
 * millimetres on a page the size of the leaf (or A4). The leaf already carries
 * every printed label and line, so nothing else is drawn.
 *
 * `showGuides` turns it into the ALIGNMENT TEST: leaf outline, a dashed box
 * and label per field, edge ticks, and a warning not to use a real leaf. Print
 * it on plain paper and hold it against a cheque to see what is off.
 *
 * Styles are inline only - it is printed from an iframe with no app CSS.
 */
const ChequePrintSheet = forwardRef(
  ({ template, texts, showGuides = false }, ref) => {
    const paper = paperSizeFor(template);
    const { offsetX, offsetY } = template.print;
    const fontFamily = fontStackFor(template.fontFamily);

    return (
      <div
        ref={ref}
        style={{
          position: 'relative',
          width: mm(paper.width),
          // A sheet exactly the page height can tip over onto a second, blank
          // page through rounding; half a millimetre short never does.
          height: mm(paper.height - 0.5),
          overflow: 'hidden',
          background: '#ffffff'
        }}>
        {showGuides && (
          <>
            <div
              style={{
                position: 'absolute',
                left: mm(offsetX),
                top: mm(offsetY),
                width: mm(template.size.width),
                height: mm(template.size.height),
                border: `0.2mm solid ${GUIDE_INK}`
              }}
            />
            <EdgeTicks
              template={template}
              originX={offsetX}
              originY={offsetY}
            />
            <div
              style={{
                position: 'absolute',
                left: mm(offsetX),
                top: mm(offsetY + template.size.height - 6),
                width: mm(template.size.width),
                textAlign: 'center',
                fontFamily,
                fontSize: pt(7),
                color: GUIDE_INK
              }}>
              ALIGNMENT TEST - print on plain paper, not on a cheque leaf
            </div>
          </>
        )}

        {CHEQUE_ELEMENTS.map(({ id, label }) => {
          const text = texts[id];
          if (!text) return null;
          const element = template.elements[id];

          return (
            <div
              key={id}
              style={{
                position: 'absolute',
                left: mm(element.x + offsetX),
                top: mm(element.y + offsetY),
                outline: showGuides ? GUIDE_LINE : 'none'
              }}>
              {showGuides && (
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    bottom: '100%',
                    fontFamily,
                    fontSize: pt(5),
                    lineHeight: 1.2,
                    color: GUIDE_INK,
                    whiteSpace: 'nowrap'
                  }}>
                  {label}
                </span>
              )}
              <ChequeFieldContent
                id={id}
                element={element}
                text={text}
                fontFamily={template.fontFamily}
                len={mm}
                fontLen={pt}
              />
            </div>
          );
        })}
      </div>
    );
  }
);

ChequePrintSheet.displayName = 'ChequePrintSheet';

export default ChequePrintSheet;
