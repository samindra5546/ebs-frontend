// --- third-party packages ---
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Form, Table } from 'react-bootstrap';
import { flushSync } from 'react-dom';
import { BsExclamationTriangle, BsPrinter, BsSearch } from 'react-icons/bs';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';
import { printNode } from '@accounting/utils/printNode';

// --- local ---
import {
  buildLabelData,
  buildLabelPageStyle,
  computeLabelLayout,
  CONTENT_OPTIONS,
  isEncodable,
  LABEL_SIZES,
  labelSizeFor,
  loadLabelSettings,
  MM_TO_PX,
  PAPER_MODES,
  saveLabelSettings
} from '../utils/barcodeLabel';
import BarcodeLabelSheet, {
  BarcodeGraphic,
  BarcodeLabel
} from './BarcodeLabel';

const PREVIEW_WIDTH_PX = 280;
const MAX_PREVIEW_SCALE = 2.2;

const SEARCH_KEYS = ['code', 'serialOrModelNo', 'location'];

const PRINT_HINTS = {
  roll: (size) =>
    `One label per page. In the print dialog pick the label printer, set the paper to ${size.label}, margins to None and scale to 100%.`,
  a4: () =>
    'Labels in a grid on A4, with dashed outlines to cut along. Print at 100% scale.'
};

/** The label at a readable size - same component as the print, just scaled. */
const ScaledLabel = ({ data, size, content }) => {
  const scale = Math.min(
    MAX_PREVIEW_SCALE,
    PREVIEW_WIDTH_PX / (size.width * MM_TO_PX)
  );

  return (
    <div
      style={{
        width: size.width * MM_TO_PX * scale,
        height: size.height * MM_TO_PX * scale,
        flexShrink: 0
      }}>
      <div
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          boxShadow: '0 1px 4px rgba(0, 0, 0, 0.25)',
          width: 'fit-content'
        }}>
        <BarcodeLabel data={data} size={size} content={content} outline />
      </div>
    </div>
  );
};

// Body lives in its own component so every open starts fresh: react-bootstrap
// unmounts modal content once it is hidden, so these initialisers re-run.
const AssetBarcodeModalBody = ({ asset, units, onClose }) => {
  const labels = useMemo(
    () => units.map((unit, index) => buildLabelData(asset, unit, index)),
    [asset, units]
  );

  const [settings, setSettings] = useState(loadLabelSettings);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState(
    () => new Set(labels.filter((l) => isEncodable(l.code)).map((l) => l.id))
  );
  const [previewId, setPreviewId] = useState(
    () => labels.find((l) => isEncodable(l.code))?.id ?? null
  );
  const [printJob, setPrintJob] = useState(null);
  const sheetRef = useRef(null);

  useEffect(() => {
    saveLabelSettings(settings);
  }, [settings]);

  const size = labelSizeFor(settings.sizeId);
  const { content, paper } = settings;
  const layout = computeLabelLayout(size, content);

  const term = search.trim().toLowerCase();
  const visibleLabels = term
    ? labels.filter((label) =>
        SEARCH_KEYS.some((key) =>
          String(label[key] ?? '')
            .toLowerCase()
            .includes(term)
        )
      )
    : labels;
  const visiblePrintable = visibleLabels.filter((l) => isEncodable(l.code));
  const allVisibleSelected =
    visiblePrintable.length > 0 &&
    visiblePrintable.every((l) => selectedIds.has(l.id));
  const someVisibleSelected = visiblePrintable.some((l) =>
    selectedIds.has(l.id)
  );

  // Table order, not click order, so labels come off the printer in sequence.
  const selectedLabels = labels.filter((l) => selectedIds.has(l.id));
  const printableCount = labels.filter((l) => isEncodable(l.code)).length;
  // One unit (e.g. printing from an allocation) needs no table to pick from.
  const isSingle = labels.length === 1;

  const previewLabel =
    labels.find((l) => l.id === previewId && isEncodable(l.code)) ??
    selectedLabels[0] ??
    labels.find((l) => isEncodable(l.code));

  const toggleSelected = (id) =>
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // Acts on the rows the search is showing, like the header box suggests.
  const toggleAllVisible = () =>
    setSelectedIds((current) => {
      const next = new Set(current);
      visiblePrintable.forEach((l) =>
        allVisibleSelected ? next.delete(l.id) : next.add(l.id)
      );
      return next;
    });

  const updateContent = (key, checked) =>
    setSettings((current) => ({
      ...current,
      content: { ...current.content, [key]: checked }
    }));

  // The sheet is only mounted for the print: flushSync commits it (and the
  // barcodes' layout-phase drawing) before printNode copies its markup.
  const printLabels = (jobLabels) => {
    if (!jobLabels.length) return;
    flushSync(() => setPrintJob(jobLabels));
    printNode(sheetRef.current, {
      pageStyle: buildLabelPageStyle(size, paper),
      title: `Barcodes - ${asset?.assetName ?? ''}`
    });
    setPrintJob(null);
  };

  const previewPanel = (
    <>
      <div className="d-flex justify-content-between align-items-baseline mb-2">
        <h6 className="mb-0">Label preview</h6>
        <small className="text-muted">{size.label}</small>
      </div>

      <div
        className="rounded d-flex justify-content-center align-items-center p-2 mb-2"
        style={{ background: 'var(--body-bg)', minHeight: '9rem' }}
        data-testid="asset-barcode-preview">
        {previewLabel ? (
          <ScaledLabel data={previewLabel} size={size} content={content} />
        ) : (
          <span className="text-muted">No unit has a printable Asset ID</span>
        )}
      </div>
      {previewLabel && (
        <small className="text-muted d-block mb-3">
          Previewing <strong>{previewLabel.code}</strong>
          {!isSingle && ' - click a row to preview another unit.'}
        </small>
      )}

      {layout.isCramped && (
        <div className="alert alert-warning d-flex gap-2 py-2 small">
          <BsExclamationTriangle className="flex-shrink-0 mt-1" />
          <span>
            Too many lines for a {size.label} label: the bars are at their
            minimum height and the last lines are cut off. Turn a line off or
            choose a larger label.
          </span>
        </div>
      )}
    </>
  );

  const optionsPanel = (
    <>
      <div className="row g-2 mb-3">
        <Form.Group className="col-sm-6" controlId="asset-barcode-size">
          <Form.Label className="small mb-1">Label size</Form.Label>
          <Form.Select
            size="sm"
            value={settings.sizeId}
            onChange={(e) =>
              setSettings((current) => ({
                ...current,
                sizeId: e.target.value
              }))
            }>
            {LABEL_SIZES.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </Form.Select>
        </Form.Group>
        <Form.Group className="col-sm-6" controlId="asset-barcode-paper">
          <Form.Label className="small mb-1">Print on</Form.Label>
          <Form.Select
            size="sm"
            value={paper}
            onChange={(e) =>
              setSettings((current) => ({
                ...current,
                paper: e.target.value
              }))
            }>
            {PAPER_MODES.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </Form.Select>
        </Form.Group>
      </div>

      <div className="small fw-semibold mb-1">Show on label</div>
      {CONTENT_OPTIONS.map((option) => (
        <Form.Check
          key={option.key}
          type="checkbox"
          id={`asset-barcode-content-${option.key}`}
          label={option.label}
          checked={content[option.key]}
          onChange={(e) => updateContent(option.key, e.target.checked)}
        />
      ))}
    </>
  );

  return (
    <>
      {isSingle ? (
        <div className="border rounded p-3">
          <div className="row g-3">
            <div className="col-md-6">{previewPanel}</div>
            <div className="col-md-6">{optionsPanel}</div>
          </div>
        </div>
      ) : (
        <div className="row g-3">
          <div className="col-lg-7">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
              <div
                className="position-relative flex-grow-1"
                style={{ maxWidth: '20rem' }}>
                <BsSearch
                  className="position-absolute top-50 translate-middle-y text-muted"
                  style={{ left: '0.75rem' }}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  className="form-control"
                  style={{ paddingLeft: '2.25rem' }}
                  placeholder="Search Asset ID, serial, location"
                  aria-label="Search units"
                  data-testid="asset-barcode-search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <small className="text-muted" data-testid="asset-barcode-count">
                {selectedLabels.length} of {printableCount} selected
              </small>
            </div>

            <div
              className="odoo-table-wrap border rounded"
              style={{ maxHeight: '55vh', overflowY: 'auto' }}>
              <Table hover className="mb-0" data-testid="asset-barcode-table">
                <thead className="thead-primary">
                  <tr>
                    <th style={{ width: '2.5rem' }}>
                      <input
                        type="checkbox"
                        className="form-check-input"
                        aria-label="Select all shown units"
                        data-testid="asset-barcode-select-all"
                        checked={allVisibleSelected}
                        disabled={!visiblePrintable.length}
                        ref={(el) => {
                          if (el)
                            el.indeterminate =
                              someVisibleSelected && !allVisibleSelected;
                        }}
                        onChange={toggleAllVisible}
                      />
                    </th>
                    <th>Asset ID</th>
                    <th>Barcode</th>
                    <th>Serial / Model No</th>
                    <th>Location</th>
                    <th className="text-center">Print</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleLabels.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center text-muted py-4">
                        No unit matches &quot;{search}&quot;
                      </td>
                    </tr>
                  )}
                  {visibleLabels.map((label) => {
                    const canPrint = isEncodable(label.code);
                    const isPreviewed = label.id === previewLabel?.id;
                    return (
                      <tr
                        key={label.id}
                        data-testid="asset-barcode-row"
                        className={isPreviewed ? 'odoo-row-selected' : ''}
                        style={{ cursor: canPrint ? 'pointer' : 'default' }}
                        onClick={() => canPrint && setPreviewId(label.id)}>
                        <td>
                          <input
                            type="checkbox"
                            className="form-check-input"
                            aria-label={`Select ${label.code || 'unit'}`}
                            checked={selectedIds.has(label.id)}
                            disabled={!canPrint}
                            onChange={() => toggleSelected(label.id)}
                          />
                        </td>
                        <td>
                          {canPrint ? (
                            <button
                              type="button"
                              className="btn btn-link p-0 text-reset fw-semibold text-decoration-none"
                              style={{ fontSize: 'inherit' }}
                              title="Preview this label"
                              onClick={() => setPreviewId(label.id)}>
                              {label.code}
                            </button>
                          ) : (
                            label.code || '-'
                          )}
                        </td>
                        <td>
                          {canPrint ? (
                            <div
                              className="d-inline-block rounded border p-1"
                              style={{
                                background: '#ffffff',
                                color: '#000000'
                              }}>
                              <BarcodeGraphic
                                value={label.code}
                                width="8.5rem"
                                height="1.75rem"
                              />
                              <div
                                className="text-center font-monospace"
                                style={{ fontSize: '0.7rem' }}>
                                {label.code}
                              </div>
                            </div>
                          ) : (
                            <small className="text-muted">
                              {label.code
                                ? 'Asset ID has characters a barcode cannot hold'
                                : 'No Asset ID'}
                            </small>
                          )}
                        </td>
                        <td>{label.serialOrModelNo || '-'}</td>
                        <td>{label.location || '-'}</td>
                        <td className="text-center">
                          <button
                            type="button"
                            className="btn btn-outline-primary btn-xs sharp"
                            title="Print this label"
                            aria-label={`Print ${label.code}`}
                            data-testid="asset-barcode-print-row"
                            disabled={!canPrint}
                            onClick={() => printLabels([label])}>
                            <BsPrinter size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </div>
          </div>
          <div className="col-lg-5">
            <div className="border rounded p-3 h-100">
              {previewPanel}
              {optionsPanel}
            </div>
          </div>
        </div>
      )}

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 pt-3 border-top">
        <small className="text-muted" style={{ maxWidth: '36rem' }}>
          {PRINT_HINTS[paper](size)}
        </small>
        <div className="d-flex gap-2 ms-auto">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            className="d-inline-flex align-items-center gap-2"
            data-testid="asset-barcode-print-selected"
            disabled={!selectedLabels.length}
            onClick={() => printLabels(selectedLabels)}>
            <BsPrinter size={16} />{' '}
            {isSingle
              ? 'Print label'
              : `Print selected (${selectedLabels.length})`}
          </Button>
        </div>
      </div>

      {/* Print source. Never shown; printNode copies its markup into its own
          frame, then it is unmounted again. */}
      <div style={{ display: 'none' }} aria-hidden="true">
        {printJob && (
          <BarcodeLabelSheet
            ref={sheetRef}
            labels={printJob}
            size={size}
            content={content}
            paper={paper}
          />
        )}
      </div>
    </>
  );
};

const AssetBarcodeModal = ({ show, onClose, asset = {}, units = [] }) => (
  <CommonModal
    show={show}
    onClose={onClose}
    size={units.length === 1 ? 'lg' : 'xl'}
    title={`${units.length === 1 ? 'Asset Barcode' : 'Asset Barcodes'} — ${asset?.assetName || '-'}`}
    showCloseButton
    closeOnEscape
    testId="asset-barcode-modal">
    <AssetBarcodeModalBody asset={asset} units={units} onClose={onClose} />
  </CommonModal>
);

export default AssetBarcodeModal;
