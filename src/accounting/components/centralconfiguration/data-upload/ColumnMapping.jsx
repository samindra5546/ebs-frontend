// --- third-party packages ---
import { useMemo, useRef, useState } from 'react';
import { Badge, Button } from 'react-bootstrap';
import Select from 'react-select';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonTable from '@accounting/components/common/CommonTable';
import usePost from '@accounting/hooks/use-post.hook';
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

  // Disabled for now: used with `isOptionDisabled` below to stop two file
  // columns mapping to the same system column.
  // const usedOrders = new Set(Object.values(selected).filter((o) => o != null));

  const { mutate: saveMapping, isLoading: isSaving } = usePost(
    API.SaveColumnMapping,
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
            // isOptionDisabled={(o) =>
            //   usedOrders.has(o.order) && o.order !== value?.order
            // }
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
            disabled={isSaving}
            onClick={handleSave}>
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>
    </div>
  );
}
