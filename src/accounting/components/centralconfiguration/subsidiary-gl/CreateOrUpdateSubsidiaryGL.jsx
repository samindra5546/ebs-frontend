//hook
import { yupResolver } from "@hookform/resolvers/yup";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import usePost from "../../../hooks/use-post.hook";
import SearchModal from "../../common/SearchModal";

//schema

//components
import { Button, Col, Form, InputGroup, Row } from "react-bootstrap";
import CommonInputFields, {
  CustomFieldLayout,
} from "../../common/CommonInputFields";

// APIs
import { API } from "../../../api/endpoints";

//icons
import { BiSearch } from "react-icons/bi";

//notification toast
import { format } from "date-fns";
import { useEffect } from "react";
import { notifySuccess } from "../../../../flight/components/SharedLayouts/Toaster";
import useGET from "../../../hooks/use-get.hook";
import usePut from "../../../hooks/use-put.hook";
import accountingAxiosInstance from "../../../utils/accountingAxiosInstance";
import { allowOnlyIntegerNumber } from "../../../utils/commonFunc";
import formatDate from "../../../utils/formatDate";
import SubParentGlValidationSchema from "../validation/sub-parent-gl-validation-schema";

const CreateOrUpdateSubsidiaryGL = ({ closebtn, editItem, refetch }) => {
  const [showModal, setShowModal] = useState(false);

  const { data: setupDate, isLoading: isLoadingSetupDate } = useGET(
    API.GetSetupDateOfParentGL,
  );
  // All Function
  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(SubParentGlValidationSchema),
    defaultValues: {
      accStatus: true,
      allowManualTransaction: true,
      allowAutoTransaction: true,
    },
    values: {
      ...editItem,
      accSetupDate: editItem?.accSetupDate && new Date(editItem?.accSetupDate),
    },
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    reset();
    refetch();
    closebtn();
  };

  // Close Modal ...
  const handleCloseModal = () => {
    setShowModal(false);
  };

  const getItemFromParentGlTable = (obj) => {
    console.log({ obj });
    obj?.accountNo && setValue("accParent", obj?.accountNo);
  };

  // add sub gl
  const { mutate, isLoading } = usePost(API.AddChartofAccount, onSuccess);

  // update sub gl
  const updateParentGlEndPoint = API.UpdateChartOfParentAccount;
  const { mutate: parentGlUpdatedData, isLoading: isloadingUpdate } = usePut(
    updateParentGlEndPoint,
    onSuccess,
  );

  const _handleSubmit = (data) => {
    editItem?.id
      ? parentGlUpdatedData({
          ...data,
          accSetupDate: formatDate(data?.accSetupDate),
        })
      : mutate({ ...data, accSetupDate: formatDate(data?.accSetupDate) });
  };

  // useEffect(() => {
  //   !editItem?.id &&
  //     setValue(
  //       'accSetupDate',
  //       setupDate?.data?.lastOpenDate
  //         ? new Date(setupDate?.data?.lastOpenDate)
  //         : ''
  //     )
  // }, [setupDate?.data?.lastOpenDate])

  const getSelectedValueAutoCom = (obj) => {
    obj &&
      Object.entries(obj).map(([key, value]) => {
        setValue(key, key === "accSetupDate" ? new Date(value) : value);
      });
  };

  const getSelectedValueParentGlName = (obj) => {
    setValue("accTypeId", obj?.accTypeId);
    setValue("accCurrCode", obj?.currencyCode);
    setValue("currencyInformationId", obj?.currencyInformationId);
    setValue("chartOfParentAccountId", obj?.id);
    setValue("accParentName", obj?.accName);
    obj?.accLevel && setValue("accLevel", parseInt(obj?.accLevel) + 1);
  };

  const getSelectedValueCurrency = (obj) => {
    setValue("currencyInformationId", obj?.id);
  };
  const accParentWatch = watch("accParent");
  const accNoWatch = watch("accNo");
  const accTypeIdWatch = watch("accTypeId");
  const getActualGlCode = async () => {
    if (
      !accParentWatch ||
      !accNoWatch ||
      accNoWatch.length !== 3 ||
      accParentWatch.length !== 5
    ) {
      setValue("accountNo", "");
      setValue("actualAccountNo", "");
      return;
    }
    const res = await accountingAxiosInstance.get(
      API.GetActualSubGLCode + "000" + accParentWatch + accNoWatch,
    );
    if (res?.data) {
      setValue("accountNo", "000" + accParentWatch + accNoWatch);
      setValue("actualAccountNo", res?.data);
    }
  };

  // useEffect for set actual gl code base on various dependencies
  useEffect(() => {
    getActualGlCode();
  }, [accParentWatch, accNoWatch]);

  // Function to check if a date is weekend
  const isWeekend = (date, weekend) => {
    const abbreviatedDayName = format(date, "EEE");
    return !weekend.includes(abbreviatedDayName);
  };

  const {
    data: transectiondate,
    isLoading: IsLoading,
    isError: IsError,
  } = useGET(API.FinancialDateTransection);

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            {fields?.map((field) =>
              field?.name === "accNo" ? (
                <Col xs={12} sm={6} key={field?.name}>
                  <CustomFieldLayout
                    label={field?.label}
                    errors={errors}
                    type={field?.type}
                    name={field?.name}
                    required={field?.required}
                  >
                    <Controller
                      name={field?.name}
                      control={control}
                      render={({ field: { value, onChange, ...rest } }) => (
                        <InputGroup className="mb-3">
                          <InputGroup.Text>
                            000
                            {watch("accParent") ? watch("accParent") : ""}
                          </InputGroup.Text>
                          <Form.Control
                            value={value}
                            type="number"
                            onKeyPress={allowOnlyIntegerNumber}
                            onChange={(e) => {
                              if (e.target.value.length > 3) {
                                e.preventDefault();
                                return;
                              }
                              onChange(e);
                              control.setError(field?.name, null);
                            }}
                          />
                        </InputGroup>
                      )}
                    />
                  </CustomFieldLayout>
                </Col>
              ) : (
                <Col xs={12} sm={6} key={field?.name}>
                  <div className="position-relative">
                    <CommonInputFields
                      label={field?.label}
                      errors={errors}
                      type={field?.type}
                      name={field?.name}
                      control={control}
                      {...field}
                      {...(field?.name === "accountNo"
                        ? { getSelectedValue: getSelectedValueAutoCom }
                        : field?.name === "accCurrCode"
                        ? { getSelectedValue: getSelectedValueCurrency }
                        : field?.name === "accParent"
                        ? {
                            asyncOptionsUrl:
                              API.ChartOfParentAccountGetByGLCodeAndTypeId +
                              `?glCode=`,
                            getSelectedValue: getSelectedValueParentGlName,
                            onKeyPress: allowOnlyIntegerNumber,
                          }
                        : field?.name === "accSetupDate" && {
                            minDate: transectiondate?.data?.backdateTransAllowed
                              ? new Date()
                              : transectiondate?.data?.activeYearFromDate
                              ? new Date(
                                  transectiondate?.data?.activeYearFromDate,
                                )
                              : null,
                            maxDate: transectiondate?.data?.activeYearToDate
                              ? new Date(
                                  transectiondate?.data?.activeYearToDate,
                                )
                              : null,
                            filterDate: (date) =>
                              transectiondate?.data?.weekendTransAllowed
                                ? isWeekend(
                                    date,
                                    transectiondate?.data?.weekends.split(","),
                                  )
                                : true,
                          })}
                    />
                    {field?.name === "accParent" && (
                      <Button
                        className="position-absolute top-0 p-2"
                        variant="outline-primary"
                        style={{ right: 0 }}
                      >
                        <BiSearch
                          size={25}
                          onClick={() => {
                            setShowModal(true);
                          }}
                        />
                      </Button>
                    )}
                  </div>
                </Col>
              ),
            )}
          </Row>

          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            <Button type="submit" variant="primary" className="mt-2">
              {editItem?.id ? "Update" : "Submit"}
            </Button>
            <button
              type="button"
              disabled={editItem?.id}
              className="btn btn-danger mt-2"
              onClick={() =>
                reset({
                  accountNo: "",
                  accLevel: 1,
                  accName: "",
                  accSetupDate: setupDate?.data?.lastOpenDate
                    ? new Date(setupDate?.data?.lastOpenDate)
                    : undefined,
                  accStatus: true,
                  accNo: "",
                  glType: "",
                  accParent: "",
                  accParentId: "",
                  accTypeId: "",
                  accCurrCode: "",
                  cfsparentId: "",
                })
              }
            >
              Clear
            </button>
          </div>
        </form>
        <SearchModal
          show={showModal}
          onClose={handleCloseModal}
          size={"lg"}
          criteria={"p"}
          getItemFromParentGlTable={getItemFromParentGlTable}
        />
      </div>
    </div>
  );
};
const fields = [
  {
    label: "Parent GL Code",
    name: "accParent",
    type: "autocomplete",
    inputDisable: true,
    dataLabel: "accountNo",
    dataValue: "accountNo",
    placeholder: "Enter Parent GL code",
    required: true,
  },

  {
    label: "GL Code",
    name: "accNo",
    placeholder: "Enter GL code",
    required: true,
  },
  {
    label: "Parent GL Name",
    name: "accParentName",
    type: "text",
    placeholder: "Enter Parent GL Name",
    required: false,
    disabled: true,
  },

  {
    label: "Actual GL Code",
    name: "actualAccountNo",
    type: "text",
    placeholder: "Enter GL code",
    disabled: true,
    required: true,
  },
  {
    label: "Cash Flow Caption",
    name: "cfsparentId",
    type: "dropdown",
    placeholder: "Enter GL type",
    required: true,
    asyncOptionsUrl: API.GetDropdownForCFSParentDetails,
    dataLabel: "name",
    dataValue: "id",
  },
  {
    label: "GL Name",
    name: "accName",
    type: "text",
    placeholder: "Enter GL name",
    required: true,
  },
  {
    label: "Setup Date",
    name: "accSetupDate",
    type: "date",
    placeholder: "Enter Setup Date",
    required: true,
    // disabled: true,
  },
  {
    label: "GL Type",
    name: "glType",
    type: "dropdown",
    placeholder: "Enter GL type",
    required: true,
    options: [
      { label: "Consolidate", value: "consolidate" },
      { label: "Branch wise", value: "branch" },
    ],
    dataLabel: "label",
    dataValue: "value",
  },
  {
    label: "Currency",
    name: "accCurrCode",
    type: "dropdown",
    asyncOptionsUrl: API.currencydropdownyear,
    dataLabel: "code",
    dataValue: "code",
    placeholder: "Enter Currency",
    required: true,
    disabled: true,
  },

  {
    label: "GL Category",
    name: "accTypeId",
    type: "dropdown",
    placeholder: "Enter GL Category",
    required: true,
    asyncOptionsUrl: API.GetDropdownForAccTypes,
    dataLabel: "name",
    dataValue: "id",
    disabled: true,
  },

  {
    label: "GL Level",
    name: "accLevel",
    type: "text",
    disabled: true,
    placeholder: "Enter GL level",
    required: false,
  },
  {
    label: "Manual Transaction",
    name: "allowManualTransaction",
    placeholder: "Check Status",
    type: "booleanRadio",
  },

  {
    label: "Status",
    name: "accStatus",
    placeholder: "Check Status",
    type: "status",
  },
  {
    label: "Auto Transaction",
    name: "allowAutoTransaction",
    placeholder: "Check Status",
    type: "booleanRadio",
  },

  // Add more field objects for other types (daterange, select, radio, checkbox) here
];

export default CreateOrUpdateSubsidiaryGL;
