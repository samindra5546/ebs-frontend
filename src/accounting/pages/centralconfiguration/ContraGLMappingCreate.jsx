// --- third-party packages ---
import { Fragment, useMemo } from 'react';
import { useForm } from 'react-hook-form';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useFilteredGlOptions from '@accounting/hooks/useFilteredGlOptions';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

const { CONFIG_TITLE_TXT } = BREADCRUMB_TEXT.glModule;

function ContraGLMappingCreate() {
  const { control, formState } = useForm();

  // Same lookup the General Ledger form uses for its contra dropdown, but for
  // Asset (1), Liability (2) and Equity (3) together. An empty filter keeps
  // everything the API returns.
  const filters = useMemo(() => ({ contra: {} }), []);
  const { getOptions, isLoading } = useFilteredGlOptions(
    filters,
    '',
    `${API.GetByGLCodeForGLMapping}?isActive=true&isContraGL=false&glCode=1&glCode=2&glCode=3`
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
                label="Contra GL"
                name="contraGL"
                type="dropdown"
                placeholder={isLoading ? 'Loading GL...' : 'Select GL'}
                control={control}
                errors={formState.errors}
                options={getOptions('contra')}
                dataLabel="displayLabel"
                dataValue="id"
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default ContraGLMappingCreate;
