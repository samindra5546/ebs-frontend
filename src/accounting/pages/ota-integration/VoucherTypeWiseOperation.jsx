import React, { useMemo } from "react";
import useGET from "../../hooks/use-get.hook";
import { API } from "../../api/endpoints";
import CommonInputFields from "../../components/common/CommonInputFields";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import usePost from "../../hooks/use-post.hook";
import { notifySuccess } from "../../../flight/components/SharedLayouts/Toaster";
import { useEffect } from "react";

const VoucherTypeWiseOperation = () => {
  const { data: voucherTypeDropdownList } = useGET(`${API.DROPDOWN_VOUCHER_TYPE}`);
  const onSuccess = (message) => {
    notifySuccess(message);
    // closebtn();
    refetch();
    // handleReset();
  };
  const { mutate: voucherOperationMapAddMutate, isLoadingd} = usePost(
    `${API.OPERATION_VOUCHER_TYPE_MAP_ADD}`, onSuccess)

  const VoucherTypeOptions =
    voucherTypeDropdownList?.data?.map((item) => ({
      id: item.id,
      name: `${item.name} - (${item?.code})`,
    })) ?? [];

  const fieldsOutsideTable = [
    {
      label: "Select Voucher Type",
      name: "voucherTypeId",
      options: VoucherTypeOptions,
    },
  ];

  const voucherTypeSchema = yup
    .object({
      voucherTypeId: yup.string().trim().required("Select a voucher type"),
    })
    .required();

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(voucherTypeSchema),
  });

  const selectedVoucherTypeId = watch("voucherTypeId");

  // Fetch operations for the selected voucher type
  const { data: VoucherTypeWiseOperationList, refetch } = useGET(
    `${API.VOUCHER_TYPE_WISE_OPERATION}?voucherTypeId=${selectedVoucherTypeId}`,
    null,
    !!selectedVoucherTypeId
  );

  const operations = VoucherTypeWiseOperationList?.data ?? [];

  // Store the initial state (based on isMapped)
  const initialMapped = useMemo(
    () =>
      operations.reduce((acc, op) => {
        acc[op.operationId] = op.isMapped;
        return acc;
      }, {}),
    [operations]
  );

  const onSubmit = (values) => {

    console.log("values: -->", values);
    const voucherTypeId = Number(values.voucherTypeId);

    // Current form checkbox states
    const currentOps = Object.keys(values)
      .filter((key) => key.startsWith("operation_"))
      .reduce((acc, key) => {
        const id = key.replace("operation_", "");
        acc[id] = values[key];
        return acc;
      }, {});

    const addItems = [];
    const deletedItems = [];

    // Compare previous (API) vs current (form)
    Object.keys(initialMapped).forEach((id) => {
      const prev = initialMapped[id]; // from API
      const now = currentOps[id] ?? false; // from form

      // Newly checked → addItems
      if (!prev && now) {
        addItems.push({
          operationId: Number(id),
          voucherTypeId,
        });
      }

      // Newly unchecked → deletedItems
      if (prev && !now) {
        deletedItems.push({
          operationId: Number(id),
          voucherTypeId,
        });
      }
    });

    const payload = { addItems, deletedItems };
    console.log("✅ Final Submit Payload:", payload);
    voucherOperationMapAddMutate(payload);
  };

  useEffect(() => {
    if (operations.length > 0) {
      const defaults = {};

      operations.forEach((op) => {
        defaults[`operation_${op.operationId}`] = op.isMapped;
      });

      reset((prev) => ({
        ...prev,
        ...defaults,
      }));
    }
  }, [operations, reset]);



  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="row ps-2 pe-2">
        {/* Voucher Type Dropdown */}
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

        {/* Operations */}
        {selectedVoucherTypeId && operations.length > 0 && (
            <div className="col-12 mt-3">
                <h6 className="fw-bold mb-2 text-center">Operations</h6>
                <div className="row">
                    {operations.map((op) => (
                    <div
                        key={op.operationId}
                        className="col-12 col-md-6 mb-2 d-flex align-items-center justify-content-center row"
                    >
                    <CommonInputFields
                        type="checkbox"
                        name={`operation_${op.operationId}`}
                        label={op.name}
                        control={control}
                        defaultValue={op.isMapped}
                        isWiderLabel= {true}
                        />
                    </div>
                    ))}
                </div>
                </div>

        )}

        {/* Save Button */}
        <div className="col-12 mt-4 text-center">
          <button type="submit" className="btn btn-success">
            Save
          </button>
        </div>
      </div>
    </form>
  );
};

export default VoucherTypeWiseOperation;
