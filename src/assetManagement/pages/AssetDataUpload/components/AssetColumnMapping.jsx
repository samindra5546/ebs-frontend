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

// The status is the server's original verdict; it deliberately does not follow
// later dropdown edits.
export default function AssetColumnMapping({
  fileTypeId,
  columnHeaderData,
  onSaved
}) {
  const systemHeaders = useMemo(
    () => columnHeaderData?.systemHeaders ?? [],
    [columnHeaderData]
  );

  const isMapped = !!columnHeaderData?.isMapped;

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

  const hasUnselectedRow =
    !isMapped && rows.some((row) => selected[row.order] == null);

  // More file columns than the system uses (a saved mapping lists only what was
  // mapped, so it is exempt).
  const extraColumnCount = isMapped
    ? 0
    : Math.max(
        (columnHeaderData?.uploadedHeaders?.length ?? 0) - systemHeaders.length,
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
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>
    </div>
  );
}
