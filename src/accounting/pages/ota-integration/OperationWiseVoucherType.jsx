import React, { useMemo, useEffect } from "react";
import useGET from "../../hooks/use-get.hook";
import { API } from "../../api/endpoints";
import CommonInputFields from "../../components/common/CommonInputFields";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import usePost from "../../hooks/use-post.hook";
import { notifySuccess } from "../../../flight/components/SharedLayouts/Toaster";

const OperationWiseVoucherType = () => {
  // Fetch operations dropdown
  const { data: operationDropdownList } = useGET(`${API.DROPDOWN_OPERATION}`);

  const OperationOptions =
    operationDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`,
    })) ?? [];

  // Success handler
  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  // Mutation for add/delete mapping
  const { mutate: operationVoucherTypeMapAddMutate, isLoading } = usePost(
    `${API.OPERATION_VOUCHER_TYPE_MAP_ADD}`,
    onSuccess
  );

  // Dropdown field definition
  const fieldsOutsideTable = [
    {
      label: "Select Operation",
      name: "operationId",
      options: OperationOptions,
      dataLabel: "name",
      dataValue: "id"
    },
  ];

  // Validation schema
  const operationSchema = yup
    .object({
      operationId: yup.string().trim().required("Select an operation"),
    })
    .required();

  // React Hook Form setup
  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(operationSchema),
  });

  // Watch selected operation
  const selectedOperationId = watch("operationId");

  // Fetch Voucher Types for selected operation
  const { data: OperationWiseVoucherTypeList, refetch } = useGET(
    `${API.OPERATION_WISE_VOUCHER_TYPE}?operationId=${selectedOperationId}`,
    null,
    !!selectedOperationId
  );

  const voucherTypes = OperationWiseVoucherTypeList?.data ?? [];

  // Store initial mapped states from API
  const initialMapped = useMemo(
    () =>
      voucherTypes.reduce((acc, vt) => {
        acc[vt.voucherTypeId] = vt.isMapped;
        return acc;
      }, {}),
    [voucherTypes]
  );

  // Apply API default values to form
  useEffect(() => {
    if (voucherTypes.length > 0) {
      const defaults = {};
      voucherTypes.forEach((vt) => {
        defaults[`voucherType_${vt.voucherTypeId}`] = vt.isMapped;
      });

      reset((prev) => ({
        ...prev,
        ...defaults,
      }));
    }
  }, [voucherTypes, reset]);

  // Handle form submission
  const onSubmit = (values) => {
    const operationId = Number(values.operationId);

    // Collect checkbox values
    const currentVouchers = Object.keys(values)
      .filter((key) => key.startsWith("voucherType_"))
      .reduce((acc, key) => {
        const id = key.replace("voucherType_", "");
        acc[id] = values[key];
        return acc;
      }, {});

    const addItems = [];
    const deletedItems = [];

    // Compare previous API vs current form values
    Object.keys(initialMapped).forEach((id) => {
      const prev = initialMapped[id]; // from API
      const now = currentVouchers[id] ?? false; // from form

      // Newly checked → addItems
      if (!prev && now) {
        addItems.push({
          voucherTypeId: Number(id),
          operationId,
        });
      }

      // Newly unchecked → deletedItems
      if (prev && !now) {
        deletedItems.push({
          voucherTypeId: Number(id),
          operationId,
        });
      }
    });

    const payload = { addItems, deletedItems };
    console.log("✅ Final Submit Payload:", payload);

    operationVoucherTypeMapAddMutate(payload);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="row ps-2 pe-2">
        {/* Operation Dropdown */}
        {fieldsOutsideTable.map((field, index) => (
          <div className="col-12" key={index}>
            <CommonInputFields
              name={field?.name}
              label={field?.label}
              options={field?.options}
              errors={errors}
              control={control}
              type={"searchableDropdown"}
              labelKey={"name"}
              valueKey={"id"}
              floatingLabel={false}
              required={true}
              isClearable={true}
              optionMaxWidth={"400px"}
            />
          </div>
        ))}

        {/* Voucher Types List */}
        {selectedOperationId && voucherTypes.length > 0 && (
            <div className="col-12 mt-3">
            <h6 className="fw-bold mb-2 text-center">Voucher Types</h6>
            <div className="row">
                {voucherTypes.map((vt) => (
                <div
                    key={vt.voucherTypeId}
                    className="col-12 col-md-6 mb-2 d-flex align-items-center row"
                >
                    <CommonInputFields
                    type="checkbox"
                    name={`voucherType_${vt.voucherTypeId}`}
                    label={vt.name}
                    control={control}
                    defaultValue={vt.isMapped}
                    isWiderLabel= {true}
                    />
                </div>
                ))}
            </div>
            </div>
        )}

        {/* Save Button */}
        <div className="col-12 mt-4 text-center">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isLoading}
          >
            {isLoading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default OperationWiseVoucherType;
