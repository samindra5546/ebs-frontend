// --- third-party packages ---
import { useMemo, useRef, useState } from 'react';
import { Alert, Badge, Button } from 'react-bootstrap';
import Select from 'react-select';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import usePost from '@assetManagement/hooks/use-post.hook';

// --- other modules ---
import CommonTable from '@accounting/components/common/CommonTable';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';

const STATUS_META = {
  Match: { label: 'Match', bg: 'success' },
  PartialMatch: { label: 'Partial Match', bg: 'warning', text: 'dark' },
  NotMatch: { label: 'Not Match', bg: 'danger' }
};

const MENU_MAX_HEIGHT = 240;
const MENU_MIN_HEIGHT = 100;
const VIEWPORT_MARGIN = 8;

// react-select's own `menuPlacement="auto"` measures against the nearest scroll
// parent, which in this layout is taller than the viewport, so it never flips
// and the last rows' menus ran off the bottom of the screen. The space is
// measured against the window here instead, each time the menu opens.
function SystemColumnSelect(props) {
  const wrapRef = useRef(null);
  const [placement, setPlacement] = useState({
    menuPlacement: 'bottom',
    maxMenuHeight: MENU_MAX_HEIGHT
  });

  const handleMenuOpen = () => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;

    const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_MARGIN;
    const spaceAbove = rect.top - VIEWPORT_MARGIN;
    const openUp = spaceBelow < MENU_MAX_HEIGHT && spaceAbove > spaceBelow;

    setPlacement({
      menuPlacement: openUp ? 'top' : 'bottom',
      maxMenuHeight: Math.min(
        MENU_MAX_HEIGHT,
        Math.max(openUp ? spaceAbove : spaceBelow, MENU_MIN_HEIGHT)
      )
    });
  };

  return (
    <div ref={wrapRef}>
      <Select {...props} {...placement} onMenuOpen={handleMenuOpen} />
    </div>
  );
}

// The status is the server's original verdict; it deliberately does not follow
// later dropdown edits.
export default function ColumnMapping({
  fileTypeId,
  columnHeaderData,
  onSaved
}) {
  const systemHeaders = useMemo(
    () => columnHeaderData?.systemHeaders ?? [],
    [columnHeaderData]
  );

  const isMapped = !!columnHeaderData?.isMapped;

  // Already saved: the saved mapping is the whole source of truth (names,
  // letters and system orders), so `uploadedHeaders` is not consulted. There is
  // no status either - nothing was matched on this run.
  // Otherwise matches are keyed by the uploaded column letter ("A", "B", ...).
  const rows = useMemo(() => {
    if (isMapped) {
      return (columnHeaderData?.columnMappings ?? []).map((m) => ({
        id: m.userUploadColumnHeader,
        header: m.userUploadColumnHeader,
        name: m.userUploadColumnName,
        systemOrder: m.systemColumnHeader ?? null
      }));
    }

    const matchByColumn = Object.fromEntries(
      (columnHeaderData?.headerMatches ?? [])
        .filter((m) => m?.userUploadColumn)
        .map((m) => [m.userUploadColumn, m])
    );

    const uploadedRows = (columnHeaderData?.uploadedHeaders ?? []).map((h) => ({
      id: h.header,
      header: h.header,
      name: h.name,
      systemOrder: matchByColumn[h.header]?.systemOrder ?? null,
      status: matchByColumn[h.header]?.status ?? 'NotMatch'
    }));

    // Fewer file columns than the system expects: the unmatched system headers
    // (`headerMatches` entries with no uploaded column) get a row of their own
    // saying the file has nothing for them. The reverse case - extra file
    // columns the system does not know - is already an uploaded row with no
    // system match and an empty select.
    // Uploaded rows still without a system match can be mapped by hand to an
    // unmatched system header (e.g. a renamed column), so that many of the
    // unmatched system headers are NOT shown as missing; only the surplus is.
    // Without this, the same system column appeared twice: once on the
    // editable uploaded row and again on a disabled one.
    const unmatchedUploadedCount = uploadedRows.filter(
      (row) => row.systemOrder == null
    ).length;
    const missingRows = (columnHeaderData?.headerMatches ?? [])
      .filter((m) => !m?.userUploadColumn)
      .sort((x, y) => x.systemOrder - y.systemOrder)
      .slice(unmatchedUploadedCount)
      .map((m) => ({
        id: `missing-${m.systemOrder}`,
        header: null,
        name: null,
        isMissing: true,
        // Deliberately blank: which system column is missing cannot be named
        // when several are unmatched (the user may still map a file column to
        // any of them), so the row shows no system column at all.
        systemOrder: null,
        status: m.status ?? 'NotMatch'
      }));

    return [...uploadedRows, ...missingRows];
  }, [columnHeaderData, isMapped]);

  // Rows whose system column has no uploaded column in the file at all.
  const missingRows = rows.filter((row) => row.isMissing);

  const [selected, setSelected] = useState(() =>
    Object.fromEntries(rows.map((row) => [row.id, row.systemOrder]))
  );

  // Used with `isOptionDisabled` below: a system column already picked on one
  // row cannot be picked on another, so two file columns can never map to the
  // same system column.
  const usedOrders = new Set(
    Object.values(selected).filter((order) => order != null)
  );

  // More file columns than the system uses (a saved mapping lists only what was
  // mapped, so it is exempt).
  const extraColumnCount = isMapped
    ? 0
    : Math.max(
        (columnHeaderData?.uploadedHeaders?.length ?? 0) - systemHeaders.length,
        0
      );

  // Fewer file columns than the system expects: nothing can be mapped to the
  // surplus system columns, so the file has to change and Save stays disabled.
  const missingColumnCount = isMapped
    ? 0
    : Math.max(
        systemHeaders.length - (columnHeaderData?.uploadedHeaders?.length ?? 0),
        0
      );

  const { mutate: saveMapping, isLoading: isSaving } = usePost(
    API.ASSET_DATA_UPLOAD_COLUMN_MAPPING_SAVE,
    (message) => {
      notifySuccess(message);
      onSaved?.();
    }
  );

  const handleSave = () => {
    // A system column with no uploaded column at all: there is nothing to map,
    // so the file itself has to change. Say so in a toast and send nothing.
    if (missingRows.length > 0) {
      notifyError(
        `Your file has ${missingRows.length} fewer column(s) than the system expects. Add the missing column(s) to your file and upload it again.`
      );
      return;
    }

    const columnMappings = rows
      .filter((row) => !row.isMissing && selected[row.id] != null)
      .map((row) => ({
        userUploadColumnHeader: row.header,
        userUploadColumnName: row.name,
        systemColumnHeader: selected[row.id]
      }));

    // A fresh match must cover every system column exactly once: as many
    // mappings as system headers, no system header used twice. (A saved
    // mapping is exempt - its rows come from the saved list, which the user
    // cannot add to here.)
    if (!isMapped) {
      const distinct = new Set(columnMappings.map((m) => m.systemColumnHeader));
      if (
        columnMappings.length !== systemHeaders.length ||
        distinct.size !== systemHeaders.length
      ) {
        notifyError(
          `Every system column must be mapped to exactly one column in your file before saving (${distinct.size} of ${systemHeaders.length} mapped).`
        );
        return;
      }
    }

    saveMapping({ fileTypeId, columnMappings });
  };

  const headings = [
    {
      label: 'User Uploaded Column',
      key: 'name',
      render: (value, row) =>
        row.isMissing ? (
          <span className="text-muted fst-italic">Not in your file</span>
        ) : (
          <>
            {value} <span className="text-muted fs-12">({row.header})</span>
            {/* Only when the file has more columns than the system uses: a
                row still without a system column is one of the extras. It
                follows the dropdown, so mapping it removes the tag. */}
            {extraColumnCount > 0 && selected[row.id] == null && (
              <Badge bg="secondary" className="ms-2 fw-normal">
                Unmapped - will be ignored
              </Badge>
            )}
          </>
        )
    },
    {
      label: 'System Column',
      key: 'systemOrder',
      style: { minWidth: '18rem' },
      render: (_, row) => {
        const value =
          systemHeaders.find((s) => s.order === selected[row.id]) ?? null;

        return (
          <SystemColumnSelect
            classNamePrefix="select"
            options={systemHeaders}
            value={value}
            getOptionLabel={(o) => o.name}
            getOptionValue={(o) => o.order}
            isOptionDisabled={(o) =>
              usedOrders.has(o.order) && o.order !== value?.order
            }
            onChange={(o) =>
              setSelected((prev) => ({ ...prev, [row.id]: o?.order ?? null }))
            }
            // A row with no uploaded column cannot be edited here.
            isDisabled={row.isMissing}
            isClearable={!row.isMissing}
            placeholder="-- Select system column --"
            menuPortalTarget={document.body}
            menuPosition="fixed"
          />
        );
      }
    },
    ...(isMapped
      ? []
      : [
          {
            label: 'Status',
            key: 'status',
            className: 'text-center',
            render: (value) => {
              const meta = STATUS_META[value] ?? STATUS_META.NotMatch;
              return (
                <Badge bg={meta.bg} text={meta.text}>
                  {meta.label}
                </Badge>
              );
            }
          }
        ])
  ];

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Match Columns</h4>
      </div>
      <div className="card-body">
        {missingColumnCount > 0 && (
          <Alert variant="warning" data-testid="column-mapping-missing-warning">
            Your file has {columnHeaderData.uploadedHeaders.length} columns, but
            the system expects {systemHeaders.length}, so{' '}
            <strong>
              {missingColumnCount} column
              {missingColumnCount > 1 ? 's are' : ' is'} missing
            </strong>
            . Add the expected column(s) to your file and upload it again.
          </Alert>
        )}
        {extraColumnCount > 0 && (
          <Alert variant="warning" data-testid="column-mapping-extra-warning">
            Your file has {columnHeaderData.uploadedHeaders.length} columns, but
            the system only uses {systemHeaders.length}, so{' '}
            <strong>
              {extraColumnCount} column{extraColumnCount > 1 ? 's are' : ' is'}{' '}
              extra
            </strong>
            . Pick the system column for each one you want to import and leave
            the rest unselected.
          </Alert>
        )}
        <CommonTable
          headings={headings}
          data={rows}
          page={1}
          size={rows.length}
          disablePagination
          testId="column-mapping-table"
        />

        <div className="d-flex justify-content-end mt-3">
          <Button
            type="button"
            variant="success"
            disabled={isSaving || missingColumnCount > 0}
            onClick={handleSave}>
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>
    </div>
  );
}
