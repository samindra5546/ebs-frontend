// --- third-party packages ---
import React, { useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { BsChevronLeft, BsChevronRight, BsSearch } from 'react-icons/bs';

// --- other modules ---
import { format, isValid } from '@/shared/utils/dateFns';
import CommonModal from '@accounting/components/common/CommonModal';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import {
  hasValue,
  unitColumnsWithData,
  unitMatchesSearch
} from '../AssetDisposal.config';

const PAGE_SIZE = 10;

const formatDateTime = (value) => {
  const date = new Date(value);
  return isValid(date) ? format(date, 'dd MMM yyyy hh:mm a') : '';
};

const SEARCH_COLUMNS = [
  {
    key: 'unitCost',
    label: 'Unit Price',
    optional: true,
    className: 'text-end',
    format: amountFormatter
  },
  {
    key: 'accumulatedDepreciation',
    label: 'Accumulated Depreciation',
    optional: true,
    className: 'text-end',
    format: amountFormatter
  },
  {
    key: 'writtenDownValue',
    label: 'Book Value',
    optional: true,
    className: 'text-end fw-semibold',
    format: amountFormatter
  },
  {
    key: 'lastDepreciatedDate',
    label: 'Last Depreciated',
    optional: true,
    className: 'text-nowrap',
    format: formatDateTime
  }
];

const cellText = (column, unit) => {
  const value = unit?.[column.key];
  if (!hasValue(value)) return '';
  return column.format ? column.format(value) : value;
};

const SearchBody = ({ units, initialSearch, onSelect, onClose }) => {
  const [search, setSearch] = useState(initialSearch ?? '');
  const [page, setPage] = useState(0);
  const [checkedIds, setCheckedIds] = useState([]);

  const matches = useMemo(
    () => units.filter((unit) => unitMatchesSearch(unit, search)),
    [units, search]
  );
  const columns = useMemo(
    () => unitColumnsWithData(SEARCH_COLUMNS, units),
    [units]
  );
  const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const pageUnits = matches.slice(
    currentPage * PAGE_SIZE,
    currentPage * PAGE_SIZE + PAGE_SIZE
  );
  const pageIds = pageUnits.map((unit) => String(unit.value));
  const isPageChecked =
    pageIds.length > 0 && pageIds.every((id) => checkedIds.includes(id));
  const rangeLabel = matches.length
    ? `${currentPage * PAGE_SIZE + 1}-${currentPage * PAGE_SIZE + pageUnits.length} / ${matches.length}`
    : '0 / 0';

  const toggleChecked = (id) =>
    setCheckedIds((ids) =>
      ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]
    );

  const togglePage = () =>
    setCheckedIds((ids) =>
      isPageChecked
        ? ids.filter((id) => !pageIds.includes(id))
        : [...new Set([...ids, ...pageIds])]
    );

  const selectChecked = () =>
    onSelect(units.filter((unit) => checkedIds.includes(String(unit.value))));

  return (
    <div data-testid="disposal-unit-search">
      <div className="d-flex align-items-center gap-3 flex-wrap mb-3">
        <div className="input-group flex-grow-1" style={{ minWidth: '14rem' }}>
          <span className="input-group-text">
            <BsSearch />
          </span>
          <input
            className="form-control"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
            placeholder="Search asset code, serial, name or location…"
            autoFocus
          />
        </div>
        <span className="text-muted text-nowrap">{rangeLabel}</span>
        <div className="d-flex gap-1">
          <Button
            variant="light"
            size="sm"
            aria-label="Previous page"
            disabled={currentPage === 0}
            onClick={() => setPage(currentPage - 1)}>
            <BsChevronLeft />
          </Button>
          <Button
            variant="light"
            size="sm"
            aria-label="Next page"
            disabled={currentPage >= pageCount - 1}
            onClick={() => setPage(currentPage + 1)}>
            <BsChevronRight />
          </Button>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-bordered table-hover align-middle mb-0">
          <thead className="thead-primary">
            <tr>
              <th style={{ width: '2.5rem' }}>
                <input
                  type="checkbox"
                  className="form-check-input"
                  aria-label="Select all on this page"
                  checked={isPageChecked}
                  disabled={!pageIds.length}
                  onChange={togglePage}
                />
              </th>
              <th>Asset Name</th>
              <th>Asset Code</th>
              {columns.map((column) => (
                <th key={column.key} className={column.className}>
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageUnits.map((unit) => {
              const id = String(unit.value);
              return (
                <tr
                  key={id}
                  role="button"
                  onClick={() => onSelect([unit])}
                  className={
                    checkedIds.includes(id) ? 'table-active' : undefined
                  }>
                  <td onClick={(event) => event.stopPropagation()}>
                    <input
                      type="checkbox"
                      className="form-check-input"
                      aria-label={`Select ${unit.unitCode}`}
                      checked={checkedIds.includes(id)}
                      onChange={() => toggleChecked(id)}
                    />
                  </td>
                  <td>{unit.assetName}</td>
                  <td className="text-nowrap">
                    {unit.unitCode}
                    {unit.serialOrModelNo && (
                      <span className="text-muted small ms-1">
                        ({unit.serialOrModelNo})
                      </span>
                    )}
                  </td>
                  {columns.map((column) => (
                    <td key={column.key} className={column.className}>
                      {cellText(column, unit)}
                    </td>
                  ))}
                </tr>
              );
            })}
            {!pageUnits.length && (
              <tr>
                <td
                  colSpan={columns.length + 3}
                  className="text-center text-muted py-4">
                  No available assets match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="d-flex align-items-center gap-2 mt-3">
        <Button
          variant="primary"
          disabled={!checkedIds.length}
          onClick={selectChecked}
          data-testid="disposal-unit-search-select">
          Select ({checkedIds.length})
        </Button>
        <Button variant="light" onClick={onClose}>
          Close
        </Button>
        <small className="ms-auto text-muted text-end">
          Click a row to pick one · tick boxes to add several
        </small>
      </div>
    </div>
  );
};

const DisposalUnitSearchModal = ({
  show,
  units = [],
  initialSearch = '',
  onSelect,
  onClose
}) => (
  <CommonModal
    show={show}
    onClose={onClose}
    size="xl"
    title="Search: Asset"
    showCloseButton
    closeOnEscape
    testId="disposal-unit-search-modal">
    {show && (
      <SearchBody
        units={units}
        initialSearch={initialSearch}
        onSelect={onSelect}
        onClose={onClose}
      />
    )}
  </CommonModal>
);

export default DisposalUnitSearchModal;
