// --- third-party packages ---
import React from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

const voucherWiseGLmapSchema = yup.object().shape({
  voucherTypeId: yup.string().trim().required('Select a voucher type')
});

/**
 * Voucher Wise GL Map.
 *
 * The Voucher Type selector, the page title and the permission gate are lifted
 * from VoucherTypeParticularMapCreate so both ACC Integration map screens open
 * the same way - same card/row markup, same searchableDropdown wiring
 * (labelKey/valueKey/isClearable/optionMaxWidth), same UnauthorizedError
 * fallback. The mapping table below it is still to come.
 */
const VoucherWiseGLmap = () => {
  const { hasAddPermission } = useAccessPermission();

  const { INTEGRATION_TITLE_TXT, VOUCHER_WISE_GL_MAP } =
    BREADCRUMB_TEXT.otaIntegration;

  const {
    control,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(voucherWiseGLmapSchema),
    defaultValues: { voucherTypeId: '' }
  });

  const { data: voucherTypeDropdownList } = useGET(
    `${API.DROPDOWN_VOUCHER_TYPE}`
  );

  // Same label shape as VoucherTypeParticularMapCreate - "<name> - (<code>)".
  const VoucherTypeOptions =
    voucherTypeDropdownList?.data?.map((item) => ({
      id: item?.id,
      name: `${item?.name} - (${item?.code})`
    })) ?? [];

  const fieldsOutsideTable = [
    {
      label: 'Voucher Type',
      name: 'voucherTypeId',
      options: VoucherTypeOptions
    }
  ];

  // `data` is the selected option object, or null on clear - the controller
  // stores the id either way.
  const handleChange = (data, field) => {
    setValue(field?.name, data?.id ?? null);
  };

  return (
    <>
      <AccPageTitle
        motherMenu={`${INTEGRATION_TITLE_TXT}`}
        activeMenu={VOUCHER_WISE_GL_MAP}
      />

      {hasAddPermission ? (
        <div className="card">
          <div className="card-body">
            <div className="row mx-2 d-flex align-items-center justify-content-end">
              {fieldsOutsideTable.map((field, index) => (
                <div className="col-xl-6" key={index}>
                  <CommonInputFields
                    name={field?.name}
                    label={field?.label}
                    options={field?.options}
                    onChangeHandler={(data) => handleChange(data, field)}
                    errors={errors}
                    control={control}
                    type={'searchableDropdown'}
                    labelKey={'name'}
                    valueKey={'id'}
                    floatingLabel={false}
                    required={true}
                    isClearable={true}
                    optionMaxWidth={'400px'}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <UnauthorizedError />
      )}
    </>
  );
};

export default VoucherWiseGLmap;
