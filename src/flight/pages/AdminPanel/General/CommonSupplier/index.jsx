import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import PhoneNumberInputController from "../../../../components/Common/FormComponents/PhoneNumberInputController";
import ReactSelectInputController from "../../../../components/Common/FormComponents/ReactSelectInputController";
import SelectInputController from "../../../../components/Common/FormComponents/SelectInputController";
import SimpleFormBuilder from "../../../../components/Common/FormComponents/SimpleFormBuilder";
import SwitchInputController from "../../../../components/Common/FormComponents/SwitchInputController";
import CustomTable from "../../../../components/Common/TableComponents/CustomTable";
import TablePagination from "../../../../components/Common/TableComponents/TablePagination";
import TableSearchBar from "../../../../components/Common/TableComponents/TableSearchBar";
import PageTitle from "../../../../components/SharedLayouts/PageTitle";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import { useMutation, useQuery } from "@tanstack/react-query";
import * as yup from "yup";
import { handleOnErrorValidationMessage } from "../../../../helpers/validationMessageHandler";
import mutationToaster from "../../../../helpers/mutationToaster";
import flightAPI from "../../../../helpers/flightAPI";
import { yupResolver } from "@hookform/resolvers/yup";
import useFlightDelete from "../../../../hooks/useFlightDelete";
import { deleteConfirmation } from "../../../../helpers/swalConfirmations";
import Loader from "../../../../components/SharedLayouts/Loader";
import useValidatedForm from "../../../../hooks/useValidatedForm";
import SimpleFormActions from "../../../../components/Common/FormComponents/SimpleFormActions";

const CommonSupplier = () => {
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const [SupplierCode, setSupplierCode] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const inputFormRef = useRef(null);

  //getting suppliers
  const { data: { data: allSuppliersType = [] } = {} } = useQuery(
    [`/api/CommonSupplier/DropdownForSuppliers`],

    {
      cacheTime: 0,
      onError: () => {
        handleOnErrorValidationMessage;
      },
    },
  );
  //getting countries
  const { data: { data: allCountries = [] } = {} } = useQuery(
    [`api/Country/DropdownForCountries`],
    {
      cacheTime: 0,
      onError: () => {
        handleOnErrorValidationMessage;
      },
    },
  );

  const formInputs = [
    {
      name: "name",
      required: true,
    },
    {
      name: "supplierCode",
      required: true,
    },
    {
      name: "supplierTypeId",
      controller: SelectInputController,
      required: true,
      inputProps: {
        options: allSuppliersType,
      },
    },
    {
      name: "contactPerson",
    },
    {
      name: "phoneNumber",
      controller: PhoneNumberInputController,
    },
    {
      name: "emailAddress",
      inputProps: {
        type: "email",
      },
    },
    {
      name: "address",
    },
    {
      label: "Country",
      name: "countryId",
      controller: ReactSelectInputController,
      inputProps: {
        options: allCountries,
      },
      required: true,
    },
    {
      name: "serviceRecieved",
    },
    {
      name: "remarks",
    },
    {
      label: "Status",
      name: "isActive",
      controller: SwitchInputController,
    },
  ];

  const tableColumns = [
    {
      field: "id",
      headerName: "SL",
      headerClasses: "w-5 text-center",
      bodyClasses: "text-center fw-bold",
      renderCell: ({ index }) => (page - 1) * size + (index + 1),
    },
    {
      field: "supplierCode",
    },
    {
      field: "supplierTypeName",
    },
    {
      field: "contactPerson",
    },
    {
      field: "phone",
    },
    {
      field: "email",
    },
    {
      field: "address",
    },
    {
      field: "countryName",
      headerName: "Country",
    },
    {
      field: "status",
      renderCell: ({ row }) => {
        return (
          <td>
            {row.isActive ? (
              <div className="d-flex align-items-center">
                <i className="fa fa-circle text-success me-1"></i> Active
              </div>
            ) : (
              <div className="d-flex align-items-center">
                <i className="fa fa-circle text-danger me-1"></i> Inactive
              </div>
            )}
          </td>
        );
      },
    },
    {
      field: "action",
      headerName: "Action",
      headerClasses: "w-5 text-center",
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              onClick={() => setSupplierId(row?.id)}
              className="btn btn-primary shadow btn-xs sharp me-1"
            >
              <i className="fas fa-pencil-alt"></i>
            </button>
            {supplierDeleteLoading && supplierId === row?.id ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  orgDeleteHandler(row?.id);
                }}
              >
                <i className="fa fa-trash"></i>
              </button>
            )}
          </div>
        );
      },
    },
  ];

  // get all
  const {
    isLoading: allSuppliersLoading,
    refetch,
    data: allSuppliers,
  } = useQuery(
    [
      `/api/CommonSupplier/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}&SupplierCode=${SupplierCode}`,
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
    },
  );

  // supplier Delete mutation
  const { mutate: supplierDeleteMutate, isLoading: supplierDeleteLoading } =
    useFlightDelete({
      endpoint: "/api/CommonSupplier/Delete",
      onSuccess: () => {
        refetch();
        reset();
        setSupplierId("");
      },
    });

  const orgDeleteHandler = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;
    setSupplierId(id);
    supplierDeleteMutate(id);
  };
  // supplier create schema
  let suppliersTypeData = allSuppliersType?.map((item = {}) => `${item?.id}`);
  const supplier_schema = yup.object({
    name: yup
      .string()
      .required("Supplier name is required")
      .max(50, "Supplier name can not be more than 50 characters"),
    supplierCode: yup
      .string()
      .required("Supplier code is required")
      .max(50, "Supplier code can not be more than 50 characters"),
    supplierTypeId: yup
      .mixed()
      .oneOf(suppliersTypeData ?? [], "Choose a Supplier type")
      .required(),
    countryId: yup.string().trim().required("Country is required"),
    contactPerson: yup
      .string()
      .max(200, "Contact person name can not be more than 200 characters"),
    phone: yup
      .string()
      .max(200, "Phone number can not be more than 200 characters"),
    email: yup
      .string()
      .trim()
      .email("Must enter valid email")
      .max(200, "Email can not be more than 200 characters"),
    address: yup
      .string()
      .max(500, "Addresss can not be more than 500 characters"),
    serviceReceived: yup
      .string()
      .max(500, "Service Received can not be more than 500 characters"),
    remarks: yup
      .string()
      .max(500, "Addresss can not be more than 500 characters"),
  });

  // common supplier create muration
  const { mutate: supplierAddMutate, isLoading: supplierCreateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(flightAPI.post("/api/CommonSupplier/Add", payload)),
      {
        onSuccess: () => {
          reset();
          refetch();
        },
      },
    );

  // common supplier update muration
  const { mutate: supplierUpdateMutate, isLoading: supplierUpdateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(flightAPI.put("/api/CommonSupplier/Update", payload)),
      {
        onSuccess: () => {
          reset();
          refetch();
          setSupplierId(null);
        },
      },
    );

  // get single data
  const { data: supplierSingleData, refetch: singleDataRefetch } = useQuery(
    [`/api/CommonSupplier/Get/${supplierId}`],
    {
      enabled: !!supplierId,
      cacheTime: 0,
      onSuccess: (data) => {
        supplierUpdateHandler(data.data);
      },
    },
  );

  const { control, setValue, setFocus, handleSubmit, reset } =
    useValidatedForm(supplier_schema);

  const onSubmit = (data) => {
    if (supplierId) {
      supplierUpdateMutate({
        id: supplierId,
        name: data.name,
        supplierCode: data.supplierCode,
        supplierTypeId: parseInt(data.supplierTypeId),
        countryId: parseInt(data.countryId),
        contactPerson: data.contactPerson,
        phone: data.phone,
        email: data.email,
        address: data.address,
        serviceReceived: data.serviceReceived,
        remarks: data.remarks,
        isActive: data.isActive,
      });
    } else {
      supplierAddMutate({
        name: data.name,
        supplierCode: data.supplierCode,
        supplierTypeId: parseInt(data.supplierTypeId),
        countryId: parseInt(data.countryId),
        contactPerson: data.contactPerson,
        phone: data.phone,
        email: data.email,
        address: data.address,
        serviceReceived: data.serviceReceived,
        remarks: data.remarks,
        isActive: data.isActive,
      });
    }
  };

  const handleFormReset = () => {
    setSupplierId(null);
    reset();
  };

  const setFormValues = (data) => {
    setSupplierId(data?.id);
    setValue("name", data?.name);
    setValue("supplierCode", data?.supplierCode);
    setValue("supplierTypeId", `${data?.supplierTypeId}`);
    setValue("countryId", `${data?.countryId}`);
    setValue("contactPerson", data?.contactPerson);
    setValue("phone", data?.phone);
    setValue("email", data?.email);
    setValue("address", data?.address);
    setValue("serviceReceived", data?.serviceReceived);
    setValue("remarks", data?.remarks);
    setValue("isActive", data?.isActive);

    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
  };

  const supplierUpdateHandler = (data) => {
    setFocus("name");
    window.scrollTo({
      behavior: "smooth",
      top: inputFormRef.current?.offsetTop,
    });
    setSupplierId(data?.id);
    setFormValues(data);
  };

  return (
    <div>
      <PageTitle activeMenu="Common Supplier" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Add Common Supplier</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form onSubmit={handleSubmit(onSubmit)}>
                  <SimpleFormBuilder
                    control={control}
                    formInputs={formInputs}
                  />
                  <SimpleFormActions
                    isSingleColumn
                    onFormReset={handleFormReset}
                    onUpdateReset={() => singleDataRefetch()}
                    isUpdating={!!supplierId}
                    isLoading={supplierCreateLoading || supplierUpdateLoading}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Common Supplier List</h4>
              <TableSearchBar />
            </div>

            <div className="card-body">
              <CustomTable
                columns={tableColumns}
                data={allSuppliers?.data?.data}
                tableLoading={allSuppliersLoading}
              />

              <TablePagination
                totalPages={allSuppliers?.data?.totalPages}
                totalRecords={allSuppliers?.data?.totalRecords}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommonSupplier;

