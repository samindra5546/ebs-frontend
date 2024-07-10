import React, { useState, useEffect } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useUserContext } from '../../../context/UserProvider';
// import { dateFormatter } from '../../../utilities/dateFormatter';
import formatDate from '../../utils/formatDate';
import { FORM_TEXTS } from '../../utils/formText';
import FinancialReportValidationSchema from '../centralconfiguration/validation/financialReportValidationSchema';
import CommonInputFields from '../common/CommonInputFields';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import AccDatePickerController from '../common/AccDatePickerController';

const { CLEAR, PREVIEW } = FORM_TEXTS;

const CreateFinancialReport = ({ fields, setFields }) => {
  const { userData } = useUserContext();
  const [isDisable, setIsDisable] = useState(false);

  const { data: branchData } = useGET(API.Branchdropdownyear);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    setFocus,
    reset,
    clearErrors,
    control,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(FinancialReportValidationSchema),
    defaultValues: {
      dateFilter: 'vd',
      reportType: 'BS',
      isIgnoreZero: false,
      isIgnorClosingYear: false,
      branchId: userData?.branchId || '',
      branchName: userData?.branchName || '',
      fromDate: new Date(),
      toDate: new Date()
    }
  });

  const _handleSubmit = (data) => {
    const { fromDate, toDate, ...filteredWithOutFromDateAndToDate } = data;
    setFields({
      ...filteredWithOutFromDateAndToDate,
      toDate: formatDate(data?.toDate)
    });
    // console.log(filteredWithOutFromDateAndToDate);

    // const searchParams = new URLSearchParams({
    //   ...filteredWithOutFromDateAndToDate
    //   // fromDate: dateFormatter(data?.fromDate),
    //   // toDate: dateFormatter(data?.toDate)
    // });

    // const previewUrl = `/financial-report/preview?${searchParams.toString()}`;

    // let existingWindow = null;
    // if (data?.reportType === 'BS')
    //   existingWindow = window.open(previewUrl, 'financialReportPreviewBS');
    // else existingWindow = window.open(previewUrl, 'financialReportPreviewIS');

    // if (existingWindow) existingWindow.focus();
  };

  const getSelectedValue = (obj) => {
    setValue('branchName', obj?.name ?? '');
    setValue('branchId', obj?.id ?? '');

    if (obj?.name) {
      setIsDisable(false);
    } else {
      setIsDisable(true);
    }
  };

  // custom drop-down-label maker
  const fnCustomLabel = (label) => {
    const fLabel = `${label.name} - ${label.code}`;
    return fLabel;
  };

  // side-effects
  useEffect(() => {
    if (branchData) {
      const defaultBranch = branchData?.data?.[0];
      getSelectedValue(defaultBranch);
    }
  }, [branchData]);

  return (
    <div className="card-body">
      <div className="form-validation ">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            {fields.map((item, index) => (
              <Col key={index} lg={item?.name === 'BranchSelection' ? 12 : 6}>
                <fieldset
                  key={item?.index}
                  className="border border-2  rounded"
                  style={{ marginBottom: '2%', paddingLeft: '2%' }}>
                  <legend className="float-none w-auto fs-4 fw-bold">
                    {item?.title}
                  </legend>

                  {item?.name === 'BranchSelection' ? (
                    // Render content for 'BranchSelection'
                    <div className="row">
                      {item?.options?.map((field, index) => (
                        <div key={index} className="col-md-6">
                          <CommonInputFields
                            label={field?.label}
                            errors={errors}
                            type={field?.type}
                            name={field?.name}
                            required={true}
                            control={control}
                            {...field}
                            {...(field?.type === 'dropdown'
                              ? { getSelectedValue, fnCustomLabel }
                              : {})}
                          />
                        </div>
                      ))}
                    </div>
                  ) : item?.name === 'dateRange' ? (
                    <div className="row">
                      {item?.options?.map((field, index) => (
                        <div key={index}>
                          <div className="form-group row mb-3">
                            <label
                              className="col-lg-4 col-form-label"
                              htmlFor="val-validFrom">
                              {field?.label}
                              {/* <span className="text-danger">&nbsp;*</span> */}
                            </label>
                            <div className="col-lg-8">
                              <AccDatePickerController
                                control={control}
                                name={field?.name}
                                dateOnly
                                canEdit
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : item?.name === 'Others' ? (
                    <div className="row">
                      {item?.options?.map((field, index) => (
                        <div key={index} className="col-md-6">
                          <CommonInputFields
                            errors={errors}
                            type={field?.type}
                            name={field?.name}
                            control={control}
                            {...field}
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div key={index}>
                      <CommonInputFields
                        errors={errors}
                        control={control}
                        type={item?.type}
                        name={item.name}
                        {...item}
                      />
                    </div>
                  )}
                </fieldset>
              </Col>
            ))}
          </Row>

          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            <Button
              type="submit"
              variant="primary"
              className="mt-2"
              disabled={isDisable}>
              {PREVIEW}
            </Button>

            <button
              type="button"
              className="btn btn-danger mt-2"
              onClick={() => {
                reset();

                if (userData?.branchId) {
                  setIsDisable(false);
                } else {
                  setIsDisable(true);
                }
              }}>
              {CLEAR}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateFinancialReport;

