//hook
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import useGET from "../../../hooks/use-get.hook";
import usePost from "../../../hooks/use-post.hook";
import usePut from "../../../hooks/use-put.hook";

//schema
import {
  ParentGlValidationSchemaAdd,
  ParentGlValidationSchemaEdit,
} from "../validation/parent-gl-validation-schema";

//components
import { Button, Col, Form, InputGroup, Row } from "react-bootstrap";
import CommonInputFields, {
  CustomFieldLayout,
} from "../../common/CommonInputFields";

// APIs
import { API } from "../../../api/endpoints";

//notification toast
import { format } from "date-fns";
import { BiSearch } from "react-icons/bi";
import { notifySuccess } from "../../../../flight/components/SharedLayouts/Toaster";
import { allowOnlyIntegerNumber } from "../../../utils/commonFunc";
import { FORM_TEXTS } from "../../../utils/formText";
import formatDate from "../../../utils/formatDate";
import SearchModal from "../../common/SearchModal";

const CreateOrUpdateParentGL = ({ closebtn, editItem, refetch }) => {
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
    setError,
  } = useForm({
    resolver: yupResolver(
      editItem ? ParentGlValidationSchemaEdit : ParentGlValidationSchemaAdd,
    ),
    defaultValues: {
      accStatus: true,
    },
    values: {
      ...editItem,
      accSetupDate: editItem?.accSetupDate && new Date(editItem?.accSetupDate),
    },
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    reset({
      accountNo: "",
      accLevel: "",
      accName: "",
      accSetupDate: undefined,
      accStatus: true,
      accParent: "",
      accParentId: "",
      accTypeId: "",
      currencyCode: "",
    });
    refetch();
    closebtn();
  };

  // add parent gl
  const { mutate, isLoading } = usePost(API.AddChartOfParentAccount, onSuccess);

  // update parent gl
  //update weekend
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
      : mutate({
          ...data,
          accountNo: data?.accParent?.split("")[0] + data?.accountNo,
          accSetupDate: formatDate(data?.accSetupDate),
        });
  };

  // Close Modal ...
  const handleCloseModal = () => {
    setShowModal(false);
  };

  const getItemFromParentGlTable = (obj) => {
    obj?.accountNo && setValue("accParent", obj?.accountNo);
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
    setValue("accTypeName", obj?.accTypeName);
    setValue("currencyCode", obj?.currencyCode);
    setValue("currencyInformationId", obj?.currencyInformationId);
    setValue("accParentId", obj?.id);
    setValue("accParentName", obj?.accName);
    setValue("accLevel", obj?.accLevel ? parseInt(obj?.accLevel) + 1 : 1);
  };

  const {
    data: transectiondate,
    isLoading: IsLoading,
    isError: IsError,
  } = useGET(API.FinancialDateTransection);

  // Function to check if a date is weekend
  const isWeekend = (date, weekend) => {
    const abbreviatedDayName = format(date, "EEE");
    return !weekend.includes(abbreviatedDayName);
  };

  // form clear action
  const fnClear = () => {
    if (editItem?.id) {
      setValue("accountNo", editItem?.accountNo);
      setValue("accLevel", editItem?.accLevel);
      setValue("accName", editItem?.accName);
      setValue("accSetupDate", editItem?.accSetupDate ?? undefined);
      setValue("accParent", editItem?.accParent);
      setValue("accParentId", editItem?.accParentId);
      setValue("accTypeId", editItem?.accTypeId);
      setValue("currencyCode", editItem?.currencyCode);
      setValue("accStatus", editItem?.accStatus);
    } else {
      reset({
        accountNo: "",
        accLevel: "",
        accName: "",
        accSetupDate: undefined,
        accStatus: true,
        accParent: "",
        accParentId: "",
        accTypeId: "",
        currencyCode: "",
      });
    }
  };

  // form-text
  const { CLEAR, UPDATE, SUBMIT } = FORM_TEXTS;

  // side-effects
  useEffect(() => {
    editItem?.id && setError("accountNo", null);
  }, [editItem?.id]);

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            {fields?.map((field) =>
              field?.name === "accountNo" && !editItem ? (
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
                            {watch("accParent")?.split("")[0]}
                          </InputGroup.Text>
                          <Form.Control
                            value={value}
                            onKeyPress={allowOnlyIntegerNumber}
                            onChange={(e) => {
                              if (e.target.value.length > 4) {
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
                        ? {
                            getSelectedValue: getSelectedValueAutoCom,
                          }
                        : field?.name === "accParent" &&
                          editItem?.accTypeId &&
                          editItem?.currencyInformationId
                        ? {
                            asyncOptionsUrl:
                              API.ChartOfParentAccountGetByGLCodeAndTypeId +
                              `?typeId=${editItem?.accTypeId}&currencyInformationId=${editItem?.currencyInformationId}&glCode=`,
                            getSelectedValue: getSelectedValueParentGlName,
                          }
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
              {editItem?.id ? UPDATE : SUBMIT}
            </Button>
            <button
              type="button"
              className="btn btn-danger mt-2"
              onClick={fnClear}
            >
              {CLEAR}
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
export default CreateOrUpdateParentGL;
const fields = [
  {
    label: "Parent GL code",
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
    name: "accountNo",
    type: "autocomplete",
    placeholder: "Enter GL code",
    asyncOptionsUrl: API.ChartOfParentAccountGetByGLCodeAndTypeId + "?glCode=",
    dataLabel: "accountNo",
    dataValue: "accountNo",
    required: true,
    disabled: true,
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
    label: "GL Name",
    name: "accName",
    type: "text",
    placeholder: "Enter GL name",
    required: true,
  },

  {
    label: "GL Category",
    name: "accTypeId",
    type: "dropdown",
    placeholder: "Enter GL category",
    required: true,
    asyncOptionsUrl: API.GetDropdownForAccTypes,
    dataLabel: "name",
    dataValue: "id",
    disabled: true,
  },
  {
    label: "Setup Date",
    name: "accSetupDate",
    type: "date",
    placeholder: "Enter Setup Date",
    required: true,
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
    label: "Currency",
    name: "currencyCode",
    type: "dropdown",
    asyncOptionsUrl: API.currencydropdownyear,
    dataLabel: "code",
    dataValue: "code",
    placeholder: "Enter Currency",
    required: true,
    disabled: true,
  },

  {
    label: "Status",
    name: "accStatus",
    placeholder: "Check Status",
    type: "status",
  },
  // Add more field objects for other types (daterange, select, radio, checkbox) here
];
