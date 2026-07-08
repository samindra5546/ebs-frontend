import React, { Fragment } from 'react';
import { Accordion, Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import CommonInputFields from '../common/CommonInputFields';
import BudgetAllocationTable from './BudgetAllocationTable';
import BudgetVarianceTable from './BudgetVarianceTable';

import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import AccPageTitle from '../common/AccPageTitle';

export const budgetReportSchema = yup.object().shape({
  reportType: yup
    .string()
    .oneOf(['allocation', 'variance'])
    .required('Report Type is required'),

  fiscalYearId: yup.string().required('Fiscal Year is required'),

  categoryIds: yup
    .array()
    .of(
      yup.object().shape({
        label: yup.string(),
        value: yup.number()
      })
    )
    .nullable(),

  budgetHeadIds: yup
    .array()
    .of(
      yup.object().shape({
        label: yup.string(),
        value: yup.string()
      })
    )
    .nullable()
});

const { BUDGET_REPORT_TXT, REPORT_TITLE_TXT } = BREADCRUMB_TEXT.report;

function BudgetReport() {
  const [isReady, setIsReady] = React.useState(false);
  const [searchParams, setSearchParams] = React.useState('');

  const [activeFilterAccordion, setActiveFilterAccordion] =
    React.useState('filter');
  const [activeTableAccordion, setActiveTableAccordion] = React.useState(null);

  // Dropdowns
  const { data: { data: financialYears = [] } = {} } = useGET(
    API.FiscalYearDropdown
  );
  const { data: { data: categories = [] } = {} } = useGET(
    API.DROPDOWN_FOR_BUDGET_CATEGORY
  );
  const { data: { data: budgetHeads = [] } = {} } = useGET(
    API.DROPDOWN_FOR_BUDGET_HEAD
  );

  const { hasViewPermission } = useAccessPermission();

  // ------------------------------
  // FORM
  // ------------------------------
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      reportType: 'allocation',
      fiscalYearId: '',
      categoryIds: [],
      budgetHeadIds: []
    },
    resolver: yupResolver(budgetReportSchema)
  });

  const [selectedReportType, setSelectedReportType] =
    React.useState('allocation');

  // Convert RHF → API Params
  const convertSearchValues = (values) => ({
    fiscalYearId: values.fiscalYearId,
    categoryIds: values.categoryIds?.map((x) => x.value) || [],
    budgetHeadIds: values.budgetHeadIds?.map((x) => x.value) || []
  });

  // Manual fetching (disabled auto-fetch)
  const { data, refetch, isLoading } = useGET(
    selectedReportType === 'allocation'
      ? `${API.GET_BUDGET_ALLOCATION_REPORT}?${searchParams}`
      : `${API.GET_BUDGET_VARIANCE_REPORT}?${searchParams}`,
    {},
    false
  );

  // Preselect defaults
  React.useEffect(() => {
    if (!financialYears.length || !categories.length || !budgetHeads.length)
      return;

    // Preselect fiscal year
    setValue('fiscalYearId', financialYears[0]?.id);

    // Preselect category multiselect
    setValue(
      'categoryIds',
      categories.map((c) => ({ label: c.name, value: c.id }))
    );

    // Preselect budget heads multiselect
    setValue(
      'budgetHeadIds',
      budgetHeads.map((b) => ({ label: b.name, value: b.id }))
    );

    setIsReady(true);
  }, [financialYears, categories, budgetHeads, setValue]);

  const buildQueryString = (payload) => {
    const params = new URLSearchParams();

    if (payload.fiscalYearId) {
      params.append('fiscalYearId', payload.fiscalYearId);
    }

    payload.categoryIds?.forEach((id) => {
      params.append('categoryIds', id);
    });

    payload.budgetHeadIds?.forEach((id) => {
      params.append('budgetHeadIds', id);
    });

    return params.toString();
  };

  // ------------------------------
  // Submit → API + Open Table Accordion
  // ------------------------------
  const onSubmit = (values) => {
    const rawPayload = convertSearchValues(values);

    const queryString = buildQueryString(rawPayload);

    setSearchParams(queryString);

    setSelectedReportType(values.reportType);

    setTimeout(() => {
      refetch();
      setActiveTableAccordion('table');
    }, 0);
  };

  const handleReset = () => {
    reset({
      reportType: 'allocation',
      fiscalYearId: financialYears[0]?.id || '',
      categoryIds: categories.map((c) => ({ label: c.name, value: c.id })),
      budgetHeadIds: budgetHeads.map((b) => ({ label: b.name, value: b.id }))
    });

    setSelectedReportType('allocation');
    setActiveTableAccordion(null);
    setSearchParams({});
  };

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={BUDGET_REPORT_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={BUDGET_REPORT_TXT}
      />

      <div className="row">
        {/* ====================================================== */}
        {/* CARD 1 — FILTER ACCORDION                            */}
        {/* ====================================================== */}
        <div className="col-lg-12 mb-4">
          <div className="card p-1">
            <Accordion
              activeKey={activeFilterAccordion}
              onSelect={(k) => setActiveFilterAccordion(k)}>
              <Accordion.Item eventKey="filter">
                <Accordion.Header>
                  <span className="fw-bold fs-4">Budget Report Filters</span>
                </Accordion.Header>

                <Accordion.Body>
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="row">
                      {/* REPORT TYPE */}
                      <div className="col-md-3">
                        <fieldset className="border rounded p-2 h-100">
                          <legend className="float-none w-auto px-2 fs-6 fw-bold">
                            Report Type
                          </legend>

                          <CommonInputFields
                            type="radioGroup"
                            name="reportType"
                            control={control}
                            errors={errors}
                            options={[
                              { id: 'allocation', title: 'Budget Allocation' },
                              { id: 'variance', title: 'Budget Variance' }
                            ]}
                            dataLabel="title"
                            dataValue="id"
                          />
                        </fieldset>
                      </div>

                      {/* FILTER FIELDS */}
                      <div className="col-md-9">
                        <fieldset className="border rounded p-3">
                          <legend className="float-none w-auto px-2 fs-6 fw-bold">
                            Filters
                          </legend>

                          <div className="row">
                            {/* Fiscal Year */}
                            <div className="col-md-4 mb-1">
                              <CommonInputFields
                                label="Fiscal Year"
                                type="searchableDropdown"
                                name="fiscalYearId"
                                placeholder="Select Fiscal Year"
                                options={financialYears}
                                dataLabel="name"
                                dataValue="id"
                                control={control}
                                errors={errors}
                                clearable={false}
                              />
                            </div>

                            {/* Category */}
                            <div className="col-md-4 mb-1">
                              <CommonInputFields
                                label="Category"
                                type="searchableMultiselectDropdown"
                                name="categoryIds"
                                options={categories.map((c) => ({
                                  label: c.name,
                                  value: c.id
                                }))}
                                control={control}
                                errors={errors}
                              />
                            </div>

                            {/* Budget Head */}
                            <div className="col-md-4 mb-1">
                              <CommonInputFields
                                label="Budget Head"
                                type="searchableMultiselectDropdown"
                                name="budgetHeadIds"
                                options={budgetHeads.map((b) => ({
                                  label: b.name,
                                  value: b.id
                                }))}
                                control={control}
                                errors={errors}
                              />
                            </div>
                          </div>
                        </fieldset>
                      </div>
                    </div>

                    <div className="w-100 d-flex justify-content-center">
                      <Button
                        type="button"
                        variant="secondary"
                        className="mt-3  me-2"
                        onClick={handleReset}>
                        Reset
                      </Button>
                      <Button type="submit" className="mt-3" variant="success">
                        Generate Report
                      </Button>
                    </div>
                  </form>
                </Accordion.Body>
              </Accordion.Item>
            </Accordion>
          </div>
        </div>

        {/* ====================================================== */}
        {/* CARD 2 — REPORT TABLE ACCORDION                      */}
        {/* ====================================================== */}
        <div className="col-lg-12">
          <div className="card p-4">
            <Accordion
              activeKey={activeTableAccordion}
              onSelect={(k) => setActiveTableAccordion(k)}>
              <Accordion.Item eventKey="table">
                <Accordion.Header>
                  <span className="fw-bold fs-4">Budget Report Preview</span>
                </Accordion.Header>

                <Accordion.Body>
                  {data?.data?.length > 0 ? (
                    <div className="mt-2">
                      {selectedReportType === 'allocation' ? (
                        <BudgetAllocationTable reportData={data?.data} />
                      ) : (
                        <BudgetVarianceTable reportData={data?.data} />
                      )}
                    </div>
                  ) : (
                    <div
                      className="mt-4 text-center p-3"
                      style={{
                        backgroundColor: '#e7f3ff',
                        borderRadius: '10px',
                        color: '#0b5ed7',
                        fontWeight: '500'
                      }}>
                      Sorry, no data found
                    </div>
                  )}
                </Accordion.Body>
              </Accordion.Item>
            </Accordion>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default BudgetReport;

