// --- third-party packages ---
import { Fragment, useMemo } from 'react';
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
    defaultValues: { contraGL: null, contraGlIds: [] }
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

  const normalGlId = useWatch({ control, name: 'contraGL' });
  const selectedIds = useWatch({ control, name: 'contraGlIds' });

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
    refetch();
  };

  const { mutate, isLoading: saving } = usePost(API.MapContraGls, onSuccess);

  // Only newly ticked contra GLs go as `addedItems`; unmapping is not part of
  // this screen yet, so `deletedItems` is always empty.
  const handleSubmit = () => {
    mutate({
      normalGlId,
      addedItems: (selectedIds ?? []).map((contraGlId) => ({ contraGlId })),
      deletedItems: []
    });
  };

  const { mappedGLs, unmappedGLs } = useMemo(() => {
    const mapped = [];
    const unmapped = [];

    (contraResponse?.data?.contraGls ?? []).forEach((gl) => {
      const row = { id: gl?.id, name: `${gl?.accName} (${gl?.accountNo})` };
      (gl?.isMapped ? mapped : unmapped).push(row);
    });

    return { mappedGLs: mapped, unmappedGLs: unmapped };
  }, [contraResponse]);

  const areAllSelected =
    unmappedGLs.length > 0 &&
    unmappedGLs.every((gl) => selectedIds?.includes(gl?.id));

  const handleSelectAll = (e) => {
    setValue(
      'contraGlIds',
      e.target.checked ? unmappedGLs.map((gl) => gl?.id).filter(Boolean) : []
    );
  };

  const handleToggle = (id) => {
    const current = selectedIds || [];
    setValue(
      'contraGlIds',
      current.includes(id)
        ? current.filter((selected) => selected !== id)
        : [...current, id]
    );
  };

  // A different Contra GL means a different list, so the old picks go.
  const handleContraGlChange = () => setValue('contraGlIds', []);

  const mappedColumns = useMemo(
    () => [
      {
        header: 'Mapped Contra General Ledger & Code',
        accessorKey: 'name',
        size: 400,
        cell: ({ getValue }) => (
          <label className="d-flex align-items-center gap-2 mb-0">
            <input
              type="checkbox"
              className="form-check-input mt-0"
              checked
              disabled
            />
            {getValue()}
          </label>
        )
      }
    ],
    []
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
              onChange={() => handleToggle(row.original.id)}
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
                  <div className="mb-3">
                    <Form.Check
                      type="checkbox"
                      id="select-all-contra-gl"
                      label={`Select All (${selectedIds?.length || 0}/${unmappedGLs.length})`}
                      checked={areAllSelected}
                      onChange={handleSelectAll}
                    />
                  </div>
                )}
                <DataTable
                  columns={unmappedColumns}
                  data={unmappedGLs}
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
                disabled={!selectedIds?.length || saving}>
                {CLEAR}
              </Button>

              <Button
                type="button"
                variant="success"
                onClick={handleSubmit}
                disabled={!selectedIds?.length || saving}>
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
