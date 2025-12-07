import { useForm } from "react-hook-form";
import React, { Fragment } from "react";
import CommonInputFields from "../common/CommonInputFields";
import { Button } from "react-bootstrap";
import CommonFilterFields from "../common/CommonFilterFields";
import { API } from "../../api/endpoints";
import useGET from "../../hooks/use-get.hook";
import useAccessPermission from "../../hooks/useAccessPermission";
import BudgetAllocationTable from "./BudgetAllocationTable";
import BudgetVarianceTable from "./BudgetVarianceTable";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import {BREADCRUMB_TEXT} from "../../utils/breadcrumbText";

const {
  BUDGET_REPORT_TXT,
  REPORT_TITLE_TXT,
  // BUDGET_HEAD_WISE_AMOUNT_CREATE
} = BREADCRUMB_TEXT.report;

function BudgetReport() {

    const [isReady, setIsReady] = React.useState(false);

  // ----------------
  // Fetch dropdown data
  // ----------------
  const { data: { data: financialYears = [] } = {} } = useGET(API.DROPDOWN_FOR_FINANCIAL_YEAR);
  const { data: { data: categories = [] } = {} } = useGET(API.DROPDOWN_FOR_BUDGET_CATEGORY);
  const { data: { data: budgetHeads = [] } = {} } = useGET(API.DROPDOWN_FOR_BUDGET_HEAD);

  const { hasViewPermission } = useAccessPermission();

  const [searchValues, setSearchValues] = React.useState({});

  // ----------------
  // Convert RHF search values → API payload
  // ----------------
  function convertSearchValues(values) {
    return {
      fiscalYearId: values.fiscalYearId,
      categoryIds: values.categoryIds?.reduce((acc, item, i) => ({ ...acc, [i]: item.value }), {}),
      budgetHeadIds: values.budgetHeadIds?.reduce((acc, item, i) => ({ ...acc, [i]: item.value }), {})
    };
  }

  // ----------------
  // Budget Allocation GET
  // ----------------
  const isAPIEnabled = hasViewPermission && isReady && searchValues?.fiscalYearId;



  // ----------------
  // Search Fields config
  // ----------------
  const searchFields = [
    {
      label: 'Financial Year',
      name: 'fiscalYearId',
      type: 'reactInputDropDown',              // 🔥 SINGLE SELECT NOW
      placeholder: 'Select Financial Year',
      options: financialYears,
      col: { xs: 12, md: 4 }
    },
    {
      label: 'Category',
      name: 'categoryIds',
      type: 'searchableMultiselectDropdown',
      placeholder: 'Select Category',
      options: categories.map(c => ({ label: c.name, value: c.id })),
      defaultAllSelect: true,
      col: { xs: 12, md: 4 }
    },
    {
      label: 'Budget Head',
      name: 'budgetHeadIds',
      type: 'searchableMultiselectDropdown',
      placeholder: 'Select Budget Head',
      options: budgetHeads.map(c => ({ label: c.name, value: c.id })),
      defaultAllSelect: true,
      col: { xs: 12, md: 4 }
    },
  ];

  // ----------------
  // Radio group form
  // ----------------
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: { 
        reportType: "allocation", 
    }
  });

  const reportType = watch("reportType");

  const { data, isLoading, refetch } = useGET(
    reportType==="allocation"? API.GET_BUDGET_ALLOCATION_REPORT: API.GET_BUDGET_VARIANCE_REPORT,
    isReady ? convertSearchValues(searchValues) : {},
    Boolean(isAPIEnabled)
  );

  const onSubmit = (data) => {
    console.log("Form Submit Data:", data);
  };

  React.useEffect(() => {
    if (financialYears.length === 0 || categories.length === 0 || budgetHeads.length === 0) return;
  
    const defaultSearch = {
      fiscalYearId: financialYears[0].id,
      categoryIds: categories.map(c => ({ label: c.name, value: c.id })),
      budgetHeadIds: budgetHeads.map(c => ({ label: c.name, value: c.id }))
    };

    setSearchValues(defaultSearch);

    setIsReady(true);  // 🚀 mark ready AFTER setting defaults

    // refetch(convertSearchValues(defaultSearch));
  }, [financialYears, categories, budgetHeads]);
  

  return (
    <Fragment>
       <PageTitle
        activeMenu={BUDGET_REPORT_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={BUDGET_REPORT_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="mb-3">
        <CommonInputFields
          type="radioGroup"
          name="reportType"
          label="Report Type"
          control={control}
          errors={errors}
          options={[
            { id: "allocation", title: "Budget Allocation Report" },
            { id: "variance", title: "Budget Variance Report" }
          ]}
          dataLabel="title"
          dataValue="id"
        />
      </form>

      {hasViewPermission && (
        <CommonFilterFields
          fields={searchFields}
          getSearchFieldsValue={setSearchValues}
          searchValues={searchValues}
          refetch={refetch}
        />
      )}

      {reportType === "allocation" && <BudgetAllocationTable reportData={data?.data} /> }
      {reportType === "variance" && <BudgetVarianceTable reportData={data?.data} /> }
      </div>
      </div> 
      </div>
    </Fragment>
  );
}

export default BudgetReport;
