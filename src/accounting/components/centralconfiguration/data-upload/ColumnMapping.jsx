// --- third-party packages ---
import { useMemo, useRef, useState } from 'react';
import { Alert, Badge, Button } from 'react-bootstrap';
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

// Light background + near-black text so the warning reads clearly in both themes.
const WARNING_STYLE = {
  backgroundColor: '#fff8e1',
  borderColor: '#ffc107',
  color: '#3d2c00'
};

const MENU_MAX_HEIGHT = 240;
const MENU_MIN_HEIGHT = 100;
const VIEWPORT_MARGIN = 8;

// react-select's own `menuPlacement="auto"` measures against the nearest scroll
// parent, which in this layout is taller than the viewport, so it never flips
// and the last rows' menus ran off the bottom of the screen. The space is
// measured against the window here instead, each time the menu opens.
function UploadedColumnSelect(props) {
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

// Rows are the system columns (left); each one picks the file column (right)
// that feeds it. The status is the server's original verdict; it deliberately
// does not follow later dropdown edits.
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

  // The file columns offered in every dropdown, keyed by letter ("A", "B", ...).
  // Already saved: the saved mapping is the whole source of truth, so
  // `uploadedHeaders` is not consulted (and only mapped columns are listed).
  const uploadedOptions = useMemo(() => {
    if (isMapped) {
      return (columnHeaderData?.columnMappings ?? []).map((m) => ({
        header: m.userUploadColumnHeader,
        name: m.userUploadColumnName
      }));
    }
    return (columnHeaderData?.uploadedHeaders ?? []).map((h) => ({
      header: h.header,
      name: h.name
    }));
  }, [columnHeaderData, isMapped]);

  const matchBySystemOrder = useMemo(
    () =>
      Object.fromEntries(
        (columnHeaderData?.headerMatches ?? []).map((m) => [m.systemOrder, m])
      ),
    [columnHeaderData]
  );

  const rows = useMemo(
    () =>
      systemHeaders.map((s) => ({
        id: s.order,
        order: s.order,
        name: s.name,
        status: matchBySystemOrder[s.order]?.status ?? 'NotMatch'
      })),
    [systemHeaders, matchBySystemOrder]
  );

  // system order -> chosen uploaded column letter
  const [selected, setSelected] = useState(() => {
    if (isMapped) {
      return Object.fromEntries(
        (columnHeaderData?.columnMappings ?? []).map((m) => [
          m.systemColumnHeader,
          m.userUploadColumnHeader
        ])
      );
    }
    return Object.fromEntries(
      (columnHeaderData?.headerMatches ?? [])
        .filter((m) => m?.userUploadColumn)
        .map((m) => [m.systemOrder, m.userUploadColumn])
    );
  });

  // A fresh match needs a file column on every system row before it can be
  // saved. (A saved mapping is exempt - it may legitimately cover fewer.)
  const hasUnselectedRow =
    !isMapped && rows.some((row) => selected[row.order] == null);

  // More file columns than the system uses (a saved mapping lists only what was
  // mapped, so it is exempt). The extras are simply left unselected.
  const extraColumnCount = isMapped
    ? 0
    : Math.max(
        (columnHeaderData?.uploadedHeaders?.length ?? 0) - systemHeaders.length,
        0
      );

  // Fewer file columns than the system expects: some system columns have
  // nothing to map to, so the file has to change and Save stays disabled.
  // Only read by the commented-out warning alert below; kept so it can return.
  // eslint-disable-next-line no-unused-vars
  const missingColumnCount = isMapped
    ? 0
    : Math.max(
        systemHeaders.length - (columnHeaderData?.uploadedHeaders?.length ?? 0),
        0
      );

  const { mutate: saveMapping, isLoading: isSaving } = usePost(
    API.SaveColumnMapping,
    (message) => {
      notifySuccess(message);
      onSaved?.();
    }
  );

  const handleSave = () => {
    // Not needed now: Save is disabled until every system row has a column.
    // if (missingColumnCount > 0) {
    //   notifyError(
    //     `Your file has ${missingColumnCount} fewer column(s) than the system expects. Add the missing column(s) to your file and upload it again.`
    //   );
    //   return;
    // }

    const columnMappings = rows
      .filter((row) => selected[row.order] != null)
      .map((row) => {
        const uploaded = uploadedOptions.find(
          (o) => o.header === selected[row.order]
        );
        return {
          userUploadColumnHeader: uploaded?.header,
          userUploadColumnName: uploaded?.name,
          systemColumnHeader: row.order
        };
      });

    // A fresh match must cover every system column exactly once. (A saved
    // mapping is exempt - its rows come from the saved list, which the user
    // cannot add to here.)
    if (!isMapped && columnMappings.length !== systemHeaders.length) {
      notifyError(
        `Every system column must be mapped to exactly one column in your file before saving (${columnMappings.length} of ${systemHeaders.length} mapped).`
      );
      return;
    }

    saveMapping({ fileTypeId, columnMappings });
  };

  const headings = [
    {
      label: 'System Column',
      key: 'name'
    },
    {
      label: 'User Uploaded Column',
      key: 'order',
      style: { minWidth: '18rem' },
      render: (_, row) => {
        const value =
          uploadedOptions.find((o) => o.header === selected[row.order]) ?? null;

        return (
          <UploadedColumnSelect
            classNamePrefix="select"
            options={uploadedOptions}
            value={value}
            getOptionLabel={(o) => `${o.name} (${o.header})`}
            getOptionValue={(o) => o.header}
            onChange={(o) =>
              setSelected((prev) => ({
                ...prev,
                [row.order]: o?.header ?? null
              }))
            }
            isClearable
            placeholder="-- Select uploaded column --"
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
        {/* Hidden for now.
        {missingColumnCount > 0 && (
          <Alert
            variant="warning"
            className="fw-bold"
            style={WARNING_STYLE}
            data-testid="column-mapping-missing-warning">
            Your file has {columnHeaderData.uploadedHeaders.length} columns, but
            the system expects {systemHeaders.length}, so{' '}
            <strong>
              {missingColumnCount} column
              {missingColumnCount > 1 ? 's are' : ' is'} missing
            </strong>
            . Add the expected column(s) to your file and upload it again.
          </Alert>
        )}
        */}
        {extraColumnCount > 0 && (
          <Alert
            variant="warning"
            className="fw-bold"
            style={WARNING_STYLE}
            data-testid="column-mapping-extra-warning">
            Your file has {columnHeaderData.uploadedHeaders.length} columns, but
            the system only uses {systemHeaders.length}, so{' '}
            <strong>
              {extraColumnCount} column{extraColumnCount > 1 ? 's are' : ' is'}{' '}
              extra
            </strong>
            . Pick the file column for each system column; the extra columns are
            ignored.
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
            disabled={isSaving || hasUnselectedRow}
            onClick={handleSave}>
            {isSaving ? 'Saving...' : 'Save and Upload'}
          </Button>
        </div>
      </div>
    </div>
  );
}
