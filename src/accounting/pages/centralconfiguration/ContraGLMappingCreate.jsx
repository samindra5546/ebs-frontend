// --- third-party packages ---
import { Fragment, useMemo, useState } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import useFilteredGlOptions from '@accounting/hooks/useFilteredGlOptions';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { notifySuccess } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';

const { CONFIG_TITLE_TXT } = BREADCRUMB_TEXT.glModule;

function ContraGLMappingCreate() {
  const { CLEAR, SUBMIT } = FORM_TEXTS;

  const { control, setValue, reset, formState } = useForm({
    defaultValues: { contraGL: null, contraGlIds: [], removedIds: [] }
  });

  // Same lookup the General Ledger form uses for its contra dropdown, but for
  // Asset (1), Liability (2) and Equity (3) together. An empty filter keeps
  // everything the API returns.
  const filters = useMemo(() => ({ contra: {} }), []);
  const { getOptions, isLoading } = useFilteredGlOptions(
    filters,
    '',
    `${API.GetByGLCodeForGLMapping}?isActive=true&isContraGL=false&glCode=1&glCode=2&glCode=3`
  );

  // Filters the right-hand (un-mapped) table only.
  const [unmappedSearch, setUnmappedSearch] = useState('');

  const normalGlId = useWatch({ control, name: 'contraGL' });
  const selectedIds = useWatch({ control, name: 'contraGlIds' });
  const removedIds = useWatch({ control, name: 'removedIds' });

  // `{ data: { normalGlId, normalGlNo, normalGlName, contraGls: [{ id,
  // accountNo, accName, isMapped }] } }`
  const {
    data: contraResponse,
    isFetching,
    refetch
  } = useGET(
    `${API.GetContraGls}?normalGlId=${normalGlId}`,
    null,
    !!normalGlId
  );

  const onSuccess = (message) => {
    notifySuccess(message);
    setValue('contraGlIds', []);
    setValue('removedIds', []);
    refetch();
  };

  const { mutate, isLoading: saving } = usePost(API.MapContraGls, onSuccess);

  // Newly ticked contra GLs go as `addedItems`, mapped ones that were unticked
  // as `deletedItems`; each item is `{ contraGlId }`.
  const handleSubmit = () => {
    mutate({
      normalGlId,
      addedItems: (selectedIds ?? []).map((contraGlId) => ({ contraGlId })),
      deletedItems: (removedIds ?? []).map((contraGlId) => ({ contraGlId }))
    });
  };

  // The tables follow the server's `isMapped`, not the ticks: an unticked
  // mapped row (`removedIds`) stays on the left, unticked, and only moves to
  // the right once the save succeeds and the list is refetched.
  const { mappedGLs, unmappedGLs } = useMemo(() => {
    const all = (contraResponse?.data?.contraGls ?? []).map((gl) => ({
      id: gl?.id,
      accountNo: gl?.accountNo,
      accName: gl?.accName,
      name: `${gl?.accName} (${gl?.accountNo})`,
      isMapped: !!gl?.isMapped
    }));

    return {
      mappedGLs: all.filter((gl) => gl.isMapped),
      unmappedGLs: all.filter((gl) => !gl.isMapped)
    };
  }, [contraResponse]);

  const toggleMapped = (id) => {
    const current = removedIds ?? [];
    setValue(
      'removedIds',
      current.includes(id)
        ? current.filter((removed) => removed !== id)
        : [...current, id]
    );
  };

  const toggleUnmapped = (id) => {
    const current = selectedIds ?? [];
    setValue(
      'contraGlIds',
      current.includes(id)
        ? current.filter((selected) => selected !== id)
        : [...current, id]
    );
  };

  const visibleUnmappedGLs = useMemo(() => {
    const term = unmappedSearch.trim().toLowerCase();
    if (!term) return unmappedGLs;
    return unmappedGLs.filter((gl) => gl.name.toLowerCase().includes(term));
  }, [unmappedGLs, unmappedSearch]);

  const addedCount = selectedIds?.length ?? 0;
  // Select All acts on the rows currently shown, so with a search typed it
  // ticks / unticks just the matches and leaves other picks alone.
  const areAllSelected =
    visibleUnmappedGLs.length > 0 &&
    visibleUnmappedGLs.every((gl) => selectedIds?.includes(gl?.id));

  const handleSelectAll = (e) => {
    const visibleIds = visibleUnmappedGLs.map((gl) => gl?.id).filter(Boolean);
    const current = selectedIds ?? [];
    setValue(
      'contraGlIds',
      e.target.checked
        ? [...new Set([...current, ...visibleIds])]
        : current.filter((id) => !visibleIds.includes(id))
    );
  };

  // A different Contra GL means a different list, so the old picks go.
  const handleContraGlChange = () => {
    setValue('contraGlIds', []);
    setValue('removedIds', []);
    setUnmappedSearch('');
  };

  const hasChanges = addedCount > 0 || (removedIds?.length ?? 0) > 0;

  const mappedColumns = useMemo(
    () => [
      {
        header: 'Mapped Contra General Ledger & Code',
        accessorKey: 'name',
        size: 400,
        cell: ({ row }) => (
          <label className="d-flex align-items-center gap-2 mb-0">
            <input
              type="checkbox"
              className="form-check-input mt-0"
              checked={!removedIds?.includes(row.original.id)}
              onChange={() => toggleMapped(row.original.id)}
            />
            {row.original.name}
          </label>
        )
      }
    ],
    [removedIds]
  );

  const unmappedColumns = useMemo(
    () => [
      {
        header: 'Un-Mapped Contra General Ledger & Code',
        accessorKey: 'name',
        size: 400,
        cell: ({ row }) => (
          <label className="d-flex align-items-center gap-2 mb-0">
            <input
              type="checkbox"
              className="form-check-input mt-0"
              checked={selectedIds.includes(row.original.id)}
              onChange={() => toggleUnmapped(row.original.id)}
            />
            {row.original.name}
          </label>
        )
      }
    ],
    [selectedIds]
  );

  return (
    <Fragment>
      <AccPageTitle
        motherMenu={CONFIG_TITLE_TXT}
        activeMenu="Contra GL Mapping"
        subMenus={['Create']}
        isBack
      />

      <div className="card">
        <div className="card-body">
          <div className="row">
            <div className="col-lg-6">
              <CommonInputFields
                label="Contra GL For"
                name="contraGL"
                type="searchableDropdown"
                placeholder={isLoading ? 'Loading GL...' : 'Select GL'}
                control={control}
                errors={formState.errors}
                options={getOptions('contra')}
                isLoading={isLoading}
                labelKey="displayLabel"
                valueKey="id"
                optionMaxWidth="100%"
                isClearable
                onChangeHandler={handleContraGlChange}
              />
            </div>
          </div>

          {normalGlId && (
            <Row>
              <Col>
                <DataTable
                  columns={mappedColumns}
                  data={mappedGLs}
                  isLoading={isFetching}
                  canPaginate={false}
                  isRowVirtualized
                  autoFillWidth={true}
                  showColVisibilitySetting={false}
                  showTableTools={false}
                  isHeaderSticky
                />
              </Col>
              <Col>
                {unmappedGLs.length > 0 && (
                  <div className="mb-3 d-flex align-items-center gap-3">
                    <Form.Check
                      type="checkbox"
                      id="select-all-contra-gl"
                      className="text-nowrap"
                      label={`Select All (${addedCount}/${unmappedGLs.length})`}
                      checked={areAllSelected}
                      onChange={handleSelectAll}
                    />
                    <Form.Control
                      type="search"
                      size="sm"
                      placeholder="Search un-mapped GL..."
                      value={unmappedSearch}
                      onChange={(e) => setUnmappedSearch(e.target.value)}
                    />
                  </div>
                )}
                <DataTable
                  columns={unmappedColumns}
                  data={visibleUnmappedGLs}
                  isLoading={isFetching}
                  canPaginate={false}
                  isRowVirtualized
                  autoFillWidth={true}
                  showColVisibilitySetting={false}
                  showTableTools={false}
                  isHeaderSticky
                />
              </Col>
            </Row>
          )}

          {normalGlId && (
            <div
              className="d-flex align-items-center justify-content-center mt-4 gap-3 py-2"
              style={{
                position: 'sticky',
                bottom: 0,
                background: 'var(--card-bg)',
                zIndex: 1
              }}>
              <Button
                type="button"
                variant="danger"
                onClick={() => reset()}
                disabled={!hasChanges || saving}>
                {CLEAR}
              </Button>

              <Button
                type="button"
                variant="success"
                onClick={handleSubmit}
                disabled={!hasChanges || saving}>
                {SUBMIT}
              </Button>
            </div>
          )}
        </div>
      </div>
    </Fragment>
  );
}

export default ContraGLMappingCreate;
