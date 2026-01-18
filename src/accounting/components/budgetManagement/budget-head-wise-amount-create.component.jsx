import React, { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import CommonInputFields from '../common/CommonInputFields';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { Table, Button } from 'react-bootstrap';
import usePost from '../../hooks/use-post.hook';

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
    useGET(API.DROPDOWN_FOR_FINANCIAL_YEAR);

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
      const rows = budgetHeadsResp.data.map((r) => ({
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
      financialYearId: Number(formData.fiscalYearId),
      budgetHeadId: Number(row.budgetHeadId),
      // declaredDate: formData.declaredDate,
      amount: Number(row.amount || 0),
      remarks: row.remarks || ''
    }));
    mutate(payload);
  };

  if (loadingHeads || loadingFY || loadingCat) return <p>Loading...</p>;

  return (
    <Fragment>
      <PageTitle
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
                          (h) =>
                            Number(h.budgetHeadId) === Number(item.budgetHeadId)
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
                          <td>{head.initialAmount}</td>
                          <td>{head.adjustedAmount}</td>
                          <td>{head.totalAmount}</td>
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
                <Button type="submit" className="btn btn-primary ms-2">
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

