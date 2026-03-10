import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useUserContext } from '../../../../context/UserProvider';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import formatDate from '../../../utils/formatDate';
import { FORM_TEXTS } from '../../../utils/formText';

import CommonInputFields from '../../../components/common/CommonInputFields';
import { isEmptyObject } from '../../../utils/commonFunc';
import useDynamicCurrencyOptions from '../../../hooks/useDynamicCurrencyOptions';
import { getActiveBranch } from '../../../../utilities/localStorage';
import TrialBalanceReportSchema from './trialBalanceValidationSchema';

const { GEN_REP, CLEAR } = FORM_TEXTS;

const TrialBalanceReportFilter = ({ fields, setFields, filtering = {} }) => {
  // will be deprecated
  const { data: branchData } = useGET(
    `${API.DropdownForBranch}?includeInactive=true&includeVirtual=true`
  );
  // will be deprecated

  const { userData } = useUserContext();
  const availableBranches =
    userData?.userBranches
      ?.filter((b) => b?.branchTypeName === 'OperationalBranch')
      ?.map((b) => ({
        label: b?.branchName,
        value: b?.branchId,
        branchCurrency: b?.currencyCode
      })) ?? [];

  const activeBranch = getActiveBranch();
  const isActiveBranchConsolidated =
    activeBranch?.branchTypeName === 'ConsolidateBranch';

  const {
    handleSubmit,
    setValue,
    reset,
    control,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(TrialBalanceReportSchema),
    defaultValues: {
      accType: '',
      reportType: 'summary',
      isIgnoreZero: true,
      isIgnoreClosingYear: false,
      fromDate: '',
      toDate: '',
      departmentSetupId: null,
      posId: null,
      airportId: null,
      currencyCode: isActiveBranchConsolidated
        ? 'bdt'
        : activeBranch?.currencyCode?.toLowerCase(),
      branchIds: isActiveBranchConsolidated
        ? availableBranches
        : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }],

      branchId: branchData?.data?.[0]?.id || 2

      // dateFilter: 'vd',
      // profitCenterId: null,
      // financialCenterId: null,
      // businessCenterId: null,
    }
  });

  const { currencyOptions } = useDynamicCurrencyOptions({
    watch,
    setValue
  });

  useEffect(() => {
    !isEmptyObject(filtering) &&
      Object.entries(filtering).forEach(([key, value]) => {
        setValue(key, value);
      });
  }, [filtering]);

  const handleReset = () => reset();

  const _handleSubmit = (data) => {
    const filterFields = {
      ...data,
      // profitCenterId: data.profitCenterId ?? null,
      // financialCenterId: data.financialCenterId ?? null,
      // businessCenterId: data.businessCenterId ?? null,

      departmentSetupId: data.departmentSetupId ?? null,
      posId: data.posId ?? null,
      airportId: data.airportId ?? null,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate),
      branchIds: data?.branchIds?.map((b) => b?.value)?.join(',')
    };

    setFields(filterFields);
  };

  return (
    <form onSubmit={handleSubmit(_handleSubmit)}>
      <Row>
        {fields.map((item, index) => (
          <Col
            key={index}
            xl={
              item?.name === 'accType' || item?.name === 'reportType' ? 6 : 12
            }
            xxl={item?.name === 'others' ? 12 : 6}>
            <fieldset
              key={item?.index}
              className="border border-2 rounded"
              style={{
                marginBottom: '1rem',
                paddingLeft: '1rem',
                paddingRight: '1rem'
              }}>
              <legend className="float-none w-auto fs-4 fw-bold">
                {item?.title}
              </legend>

              <Row>
                {item?.options
                  ?.filter((field) =>
                    field?.name === 'branchIds'
                      ? isActiveBranchConsolidated
                      : true
                  )
                  ?.map((field, index) => (
                    <Col
                      key={index}
                      xl={field?.type === 'searchableDropdown' ? 4 : 6}>
                      <CommonInputFields
                        name={field?.name}
                        label={field?.label}
                        type={field?.type}
                        errors={errors}
                        control={control}
                        placeholder={field?.placeholder}
                        required={field?.required}
                        {...(field?.type === 'checkbox' && {
                          text: field?.text
                        })}
                        {...(field?.type === 'datePicker' && {
                          canEdit: true
                        })}
                        {...(field?.type === 'radioGroup' && {
                          options:
                            field?.name === 'currencyCode'
                              ? currencyOptions
                              : field?.options,
                          dataLabel: 'label',
                          dataValue: 'value'
                        })}
                        {...(field?.type ===
                          'searchableMultiselectDropdown' && {
                          options: field?.options,
                          disabled: !isActiveBranchConsolidated
                          // onChangeCustom: (data) =>
                          //     console.log(data)
                        })}
                        {...(field?.type === 'searchableDropdown' && {
                          options: field?.options,
                          isClearable: true,
                          optionMaxWidth: '300px'
                          // getSelectedValue: getSelectedValue
                        })}
                      />
                    </Col>
                  ))}
              </Row>
            </fieldset>
          </Col>
        ))}
      </Row>

      {errors?.['']?.message && (
        <p className="text-danger text-center">{errors?.['']?.message}</p>
      )}

      <div className="d-flex justify-content-center gap-3">
        <Button type="button" variant="danger" onClick={handleReset}>
          {CLEAR}
        </Button>

        <Button type="submit" variant="success">
          {GEN_REP}
        </Button>
      </div>
    </form>
  );
};

export default TrialBalanceReportFilter;

