import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import formatDate from '../../../utils/formatDate';
import { FORM_TEXTS } from '../../../utils/formText';
import CommonInputFields from '../../../components/common/CommonInputFields';
import { isEmptyObject } from '../../../utils/commonFunc';
import useDynamicCurrencyOptions from '../../../hooks/useDynamicCurrencyOptions';
import TrialBalanceReportSchema from './trialBalanceValidationSchema';
import useBranches from '../useBranches';
import { getPreselectedBranchArrOptions } from '../transactionHelper';
import useDimensionOptions from '../../../components/DynamicDimensions/useDimensionOptions';
import { dimensionResolver } from '../../../components/GLmodule/Helpers365/initialConfiguration';

const { GEN_REP, CLEAR } = FORM_TEXTS;

const TrialBalanceReportFilter = ({
  fields,
  setFields,
  filtering = {},
  dimensionFields = []
}) => {
  const { operationalBranchesOnly, activeBranch, isActiveBranchConsolidated } =
    useBranches();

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
      currencyCode: isActiveBranchConsolidated
        ? 'bdt'
        : activeBranch?.currencyCode?.toLowerCase(),
      branchIds: isActiveBranchConsolidated
        ? operationalBranchesOnly
        : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }]
    }
  });

  const { currencyOptions } = useDynamicCurrencyOptions({
    watch,
    setValue
  });

  const { getOptions, ensureOptions } = useDimensionOptions({
    dimensions: dimensionFields
  });

  const clearChildren = (parentId) => {
    const children = dimensionFields?.filter((d) => d?.parentId === parentId);
    children?.forEach((child) => {
      setValue(`dimension_${child?.id}`, null);
      clearChildren(child?.id);
    });
  };

  const searchableDropdownHandler = async (dimension, value) => {
    clearChildren(dimension?.id);
    if (!value?.id) return;
    const children = dimensionFields?.filter(
      (d) => d?.parentId === dimension?.id
    );
    await Promise.all(
      children?.map((child) => ensureOptions(child?.id, value?.id))
    );
  };

  useEffect(() => {
    !isEmptyObject(filtering) &&
      Object.entries(filtering).forEach(([key, value]) => {
        if (key === 'branchIds') {
          setValue(
            key,
            getPreselectedBranchArrOptions(value, operationalBranchesOnly)
          );
        } else setValue(key, value);
      });
  }, [filtering]);

  const handleReset = () => reset();

  const _handleSubmit = (data) => {
    const filterFields = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate),
      branchIds: data?.branchIds?.map((b) => b?.value)?.join(',')
    };
    const dimensionData = dimensionResolver(data)?.[0];

    const filteredData = Object.fromEntries(
      Object.entries(filterFields).filter(
        ([key]) => !key.startsWith('dimension')
      )
    );

    const payload = {
      ...filteredData,
      metaData: Object.keys(dimensionData ?? {}).length ? JSON.stringify({ ...dimensionData }) : null
    };

    // console.log(payload)
    setFields(payload);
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
                          isClearable: true,
                          optionMaxWidth: '300px',
                          ...(field?.isDynamic
                            ? {
                                options: getOptions(
                                  field?.id,
                                  watch(`dimension_${field?.parentId}`)
                                ),
                                onChangeHandler: (data) => {
                                  searchableDropdownHandler(field, data);
                                }
                              }
                            : { options: field?.options })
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
