// --- third-party packages ---
import React, { Fragment, useEffect } from 'react';
import { Button, Table } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { notifySuccess } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import AccPageTitle from '../common/AccPageTitle';
import CommonInputFields from '../common/CommonInputFields';

const { BUDGET_HEAD_TXT, BUDGET_HEAD_WISE_AMOUNT_CREATE } =
  BREADCRUMB_TEXT.config;

const BudgetHeadWiseAmountCreate = () => {
  const navigate = useNavigate();
  // Watch top filters
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: {
      fiscalYearId: '',
      // declaredDate: "",
      categoryIds: [],
      rows: []
    }
  });

  const fiscalYearId = watch('fiscalYearId');
  const categoryIds = watch('categoryIds');
  const query = categoryIds.map((c) => `categoryIds=${c?.value}`).join('&');

  // Fetch dropdown lists
  const { data: { data: financialYears = [] } = {}, loading: loadingFY } =
    useGET(API.FiscalYearDropdown);

  const { data: { data: categories = [] } = {}, loading: loadingCat } = useGET(
    API.DROPDOWN_FOR_BUDGET_CATEGORY
  );

  const categoryDropdown =
    categories?.map((item) => ({ label: item?.name, value: item?.id })) || [];

  const [categoriesInitialized, setCategoriesInitialized] =
    React.useState(false);

  useEffect(() => {
    if (!categoriesInitialized && categoryDropdown.length > 0) {
      reset((prev) => ({
        ...prev,
        categoryIds: categoryDropdown // preselect all once
      }));
      setCategoriesInitialized(true); // prevent reruns
    }
  }, [categoryDropdown, categoriesInitialized, reset]);

  // Fetch table rows (filtered GET)
  const { data: budgetHeadsResp, loading: loadingHeads } = useGET(
    `${API.GET_BUDGET_WISE_AMOUNT}?financialYearId=${fiscalYearId}&${query}`,
    {},
    Boolean(fiscalYearId && categoryIds?.length > 0)
  );

  const onSuccess = (message) => {
    notifySuccess(message);
    navigate('/budget-head-wise-amount');
  };

  const { mutate, isLoading } = usePost(API.ADD_BUDGET_WISE_AMOUNT, onSuccess);

  const { fields, replace } = useFieldArray({
    control,
    name: 'rows'
  });

  // Populate table when GET changes
  useEffect(() => {
    if (budgetHeadsResp?.data?.length) {
      const rows = budgetHeadsResp?.data?.map((r) => ({
        budgetHeadId: r.budgetHeadId,
        amount: '',
        remarks: ''
      }));
      replace(rows);
    } else {
      replace([]); // reset table when filters change
    }
  }, [budgetHeadsResp, replace]);

  const onSubmit = (formData) => {
    const payload = formData.rows.map((row) => ({
      financialYearId: formData.fiscalYearId || null,
      budgetHeadId: row.budgetHeadId || null,
      // declaredDate: formData.declaredDate,
      amount: Number(row.amount || 0),
      remarks: row.remarks || ''
    }));
    mutate(payload);
  };

  if (loadingHeads || loadingFY || loadingCat) return <p>Loading...</p>;

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={BUDGET_HEAD_WISE_AMOUNT_CREATE}
        motherMenu={BUDGET_HEAD_TXT}
        pageContent={BUDGET_HEAD_TXT}
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-4">
            <form onSubmit={handleSubmit(onSubmit)}>
              {/* TOP FILTERS */}
              <div className="row mb-3">
                <div className="col-md-4">
                  <label className="form-label">Fiscal Year</label>
                  <CommonInputFields
                    type="searchableDropdown"
                    options={financialYears}
                    name="fiscalYearId"
                    control={control}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Budget Category</label>
                  <CommonInputFields
                    type="searchableMultiselectDropdown"
                    options={categoryDropdown}
                    name="categoryIds"
                    control={control}
                  />
                </div>
              </div>

              {/* TABLE */}
              <div className="table-responsive">
                <Table className="table table-bordered">
                  <thead>
                    <tr className="bg-primary text-white">
                      <th>SL</th>
                      <th>Category</th>
                      <th>Code</th>
                      <th>Name</th>
                      <th>Amount</th>
                      <th>Initial Amount</th>
                      <th>Adjusted Amount</th>
                      <th>Total Amount</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fields.map((item, index) => {
                      const head =
                        budgetHeadsResp?.data?.find(
                          (h) => h?.budgetHeadId === item?.budgetHeadId
                        ) || {};

                      return (
                        <tr key={item.id}>
                          <td>{index + 1}</td>
                          <td> {head.budgetCategoryName}</td>
                          <td>{head.budgetCode}</td>
                          <td>{head.budgetHeadName}</td>

                          <td>
                            <CommonInputFields
                              type="number"
                              name={`rows.${index}.amount`}
                              control={control}
                            />
                          </td>
                          <td>{amountFormatter(head.initialAmount)}</td>
                          <td>{amountFormatter(head.adjustedAmount)}</td>
                          <td>{amountFormatter(head.totalAmount)}</td>
                          <td>
                            <CommonInputFields
                              type="text"
                              name={`rows.${index}.remarks`}
                              control={control}
                            />
                          </td>

                          <input
                            type="hidden"
                            {...register(`rows.${index}.budgetHeadId`)}
                          />
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              </div>

              <div className="d-flex justify-content-center pt-4">
                <Button
                  type="button"
                  variant="danger"
                  className="me-2"
                  onClick={() => reset()}>
                  Clear
                </Button>
                <Button
                  type="submit"
                  className="btn btn-success ms-2"
                  disabled={isLoading}>
                  Save
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default BudgetHeadWiseAmountCreate;
