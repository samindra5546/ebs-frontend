// --- third-party packages ---
import React, { forwardRef, useLayoutEffect, useRef } from 'react';
import Barcode from 'react-barcode';

// --- local ---
import {
  computeLabelLayout,
  GAP_MM,
  INFO_LINES,
  LINE_HEIGHT
} from '../utils/barcodeLabel';

/**
 * One asset label, plus the sheet that reaches the printer.
 *
 * Styles are inline only: printNode prints from an iframe that receives none of
 * the app's CSS. The preview renders this same component, so screen and paper
 * cannot disagree. Paper is always white and ink black, whatever the theme.
 */

const INK = '#000000';
const PAPER = '#ffffff';
const FONT_FAMILY = 'Arial, Helvetica, sans-serif';

const mm = (value) => `${value}mm`;
const pt = (value) => `${value}pt`;

const oneLine = {
  width: '100%',
  textAlign: 'center',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis'
};

/** CODE128 bars stretched to fill a box of any size (`width`/`height` are CSS lengths). */
export const BarcodeGraphic = ({ value, width, height }) => {
  const boxRef = useRef(null);

  // JsBarcode sizes its <svg> in px around a viewBox; let the box decide the
  // size instead. Stretching only scales every bar by the same factor, so the
  // bar ratios a scanner reads are unchanged. Re-applied on every render
  // because react-barcode redraws the same <svg> in componentDidUpdate.
  useLayoutEffect(() => {
    const svg = boxRef.current?.querySelector('svg');
    if (!svg) return;
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.style.display = 'block';
    svg.style.width = '100%';
    svg.style.height = '100%';
  });

  return (
    <div
      ref={boxRef}
      style={{ width, height, background: PAPER, flexShrink: 0 }}>
      <Barcode
        value={value}
        format="CODE128"
        renderer="svg"
        displayValue={false}
        margin={0}
        width={2}
        height={60}
        background={PAPER}
        lineColor={INK}
      />
    </div>
  );
};

export const BarcodeLabel = ({ data, size, content, outline = false }) => {
  const layout = computeLabelLayout(size, content);
  const infoLines = INFO_LINES.filter((line) => content[line.key]);

  return (
    <div
      style={{
        boxSizing: 'border-box',
        width: mm(size.width),
        height: mm(size.height),
        padding: `${mm(size.padY)} ${mm(size.padX)}`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        overflow: 'hidden',
        background: PAPER,
        color: INK,
        fontFamily: FONT_FAMILY,
        lineHeight: LINE_HEIGHT,
        border: outline ? '0.2mm dashed #9a9a9a' : 'none'
      }}>
      {content.assetName && (
        <div
          style={{
            ...oneLine,
            fontSize: pt(size.font.title),
            fontWeight: 700,
            marginBottom: mm(GAP_MM)
          }}>
          {data.assetName || '-'}
        </div>
      )}

      <BarcodeGraphic
        value={data.code}
        width={mm(layout.barcodeWidth)}
        height={mm(layout.barcodeHeight)}
      />

      {content.showCode && (
        <div
          style={{
            ...oneLine,
            fontSize: pt(size.font.code),
            fontWeight: 700,
            letterSpacing: '0.04em',
            marginTop: mm(GAP_MM / 2)
          }}>
          {data.code}
        </div>
      )}

      {infoLines.map((line) => (
        <div
          key={line.key}
          style={{ ...oneLine, fontSize: pt(size.font.info) }}>
          {line.prefix}: {data[line.key] || '-'}
        </div>
      ))}
    </div>
  );
};

/**
 * What printNode copies. `roll` = one label per page for a label printer
 * (each page 0.5 mm short of the label, so rounding can never spill a blank
 * page between labels - the cut only eats bottom padding). `a4` = labels
 * flowing in a grid with dashed cut outlines.
 */
const BarcodeLabelSheet = forwardRef(
  ({ labels, size, content, paper }, ref) => {
    if (paper === 'a4') {
      return (
        <div ref={ref}>
          {labels.map((data) => (
            <div
              key={data.id}
              style={{
                display: 'inline-block',
                verticalAlign: 'top',
                margin: '0 2mm 2mm 0',
                breakInside: 'avoid',
                pageBreakInside: 'avoid'
              }}>
              <BarcodeLabel data={data} size={size} content={content} outline />
            </div>
          ))}
        </div>
      );
    }

    return (
      <div ref={ref}>
        {labels.map((data, index) => {
          const isLast = index === labels.length - 1;
          return (
            <div
              key={data.id}
              style={{
                width: mm(size.width),
                height: mm(size.height - 0.5),
                overflow: 'hidden',
                breakAfter: isLast ? 'auto' : 'page',
                pageBreakAfter: isLast ? 'auto' : 'always'
              }}>
              <BarcodeLabel data={data} size={size} content={content} />
            </div>
          );
        })}
      </div>
    );
  }
);

BarcodeLabelSheet.displayName = 'BarcodeLabelSheet';

export default BarcodeLabelSheet;
