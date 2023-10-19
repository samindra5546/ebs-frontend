import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import * as yup from "yup";
import flightAPI from "../../../helpers/flightAPI";
import mutationToaster from "../../../helpers/mutationToaster";
import CustomLoading from "../../SharedLayouts/CustomLoading";
import { notifyError } from "../../SharedLayouts/Toaster";

const reissueInvoiceSchema = yup
  .object({
    newBasePurchasePrice: yup
      .number()
      .transform((p, o) => (o === "" ? 0 : p))
      .min(1)
      .max(999999999999999),
    newTaxPurchasePrice: yup
      .number()
      .transform((p, o) => (o === "" ? 0 : p))
      .min(1)
      .max(999999999999999),
    airlineCharge: yup
      .number()
      .transform((p, o) => (o === "" ? 0 : p))
      .min(0)
      .max(999999999999999),
    serviceCharge: yup
      .number()
      .transform((p, o) => (o === "" ? 0 : p))
      .min(0)
      .max(999999999999999),
    otherCharge: yup
      .number()
      .transform((p, o) => (o === "" ? 0 : p))
      .min(0)
      .max(999999999999999),
    remarks: yup.string(),
  })
  .required();

const ReIssueInvoice = ({ setModalShow, refetchAllInvoices = console.log }) => {
  const { bookingId } = useParams();
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(reissueInvoiceSchema),
  });

  const {
    data: {
      data: {
        basePurchasePrice = 0,
        taxPurchasePrice = 0,
        websitePrice = 0,
        supplierPrice = 0,
        bookingCode = "",
      } = {},
    } = {},
    isLoading: isLoadingReIssueInvoice,
  } = useQuery([`/api/AllTicket/GetInvoiceInfoForReissue/${bookingId}`], {
    onError: (err) => {
      notifyError(err?.response?.reIssueInvoice?.message);
    },
  });

  useEffect(() => {
    if (basePurchasePrice) {
      setValue("newBasePurchasePrice", basePurchasePrice);
    }

    if (taxPurchasePrice) {
      setValue("newTaxPurchasePrice", taxPurchasePrice);
    }
  }, [basePurchasePrice, taxPurchasePrice]);

  const newSupplierPrice =
    parseInt(watch("newBasePurchasePrice") || 0) +
    parseInt(watch("newTaxPurchasePrice") || 0);
  const newWebsitePrice = Math.ceil(
    (websitePrice / supplierPrice || 1) * newSupplierPrice || 0,
  );
  const websitePriceDifference = newWebsitePrice - websitePrice;
  const priceAdjustment =
    websitePriceDifference < 0 ? 0 : websitePriceDifference;
  const grandTotal =
    parseInt(watch("airlineCharge") || 0) +
    parseInt(watch("serviceCharge") || 0) +
    parseInt(watch("otherCharge") || 0) +
    priceAdjustment;

  // refundinvoice create mutation
  const { mutate: reIssueInvoiceAddMutate, isLoading: refundLoading } =
    useMutation(
      (payload) =>
        mutationToaster(
          flightAPI.post("/api/AllTicket/AddReissueInvoice", payload),
        ),
      {
        onSuccess: () => {
          refetchAllInvoices();
          setModalShow(false);
        },
      },
    );

  const handleFormSubmit = (data) => {
    data["bookingId"] = parseInt(bookingId);

    // console.log(data);
    reIssueInvoiceAddMutate(data);
  };

  return isLoadingReIssueInvoice ? (
    <CustomLoading fullscreen={false} />
  ) : (
    <form
      className="table-responsive my-5"
      onSubmit={handleSubmit(handleFormSubmit)}
    >
      <table className="table table-information table-borderless">
        <tbody className="title">
          <tr className="text-center">
            <td>Item</td>
            <td>Description</td>
            <td>Base Fare (BDT)</td>
            <td>Tax (BDT)</td>
            <td>Supplier Price (BDT)</td>
            <td>Website Price (BDT)</td>
            <td>Item Cost (BDT)</td>
          </tr>
        </tbody>
        <tbody>
          <tr>
            <td>Previous Ticket Price</td>
            <td className="text-center">
              Booking ID <br /> {bookingCode}
            </td>
            <td className="text-center">
              {basePurchasePrice?.toLocaleString("en-IN") ?? 0}
            </td>
            <td className="text-center">
              {taxPurchasePrice?.toLocaleString("en-IN") ?? 0}
            </td>
            <td className="text-center">
              {supplierPrice?.toLocaleString("en-IN") ?? 0}
            </td>
            <td className="text-center">
              {websitePrice?.toLocaleString("en-IN") ?? 0}
            </td>
            <td></td>
          </tr>
          <tr>
            <td>New Ticket Price</td>
            <td></td>
            <td>
              <Controller
                control={control}
                name="newBasePurchasePrice"
                defaultValue={0}
                render={({ field, fieldState: { error } }) => {
                  return (
                    <input
                      className={`form-control text-center table-input ${
                        error ? "border-danger" : ""
                      }`}
                      type="number"
                      min={0}
                      {...field}
                    />
                  );
                }}
              />
            </td>
            <td>
              <Controller
                control={control}
                name="newTaxPurchasePrice"
                defaultValue={0}
                render={({ field, fieldState: { error } }) => {
                  return (
                    <input
                      className={`form-control text-center table-input ${
                        error ? "border-danger" : ""
                      }`}
                      type="number"
                      min={0}
                      {...field}
                    />
                  );
                }}
              />
            </td>
            <td className="text-center">
              {newSupplierPrice?.toLocaleString("en-IN")}
            </td>
            <td className="text-center">
              {newWebsitePrice?.toLocaleString("en-IN")}
            </td>
            <td></td>
          </tr>
          <tr>
            <td>Price Adjustment For Re-issue</td>
            <td colSpan={5}></td>
            <td className="text-center">
              {priceAdjustment?.toLocaleString("en-IN") ?? 0}
            </td>
          </tr>
          <tr>
            <td>Re-issue Penalty</td>
            <td colSpan={5}></td>
            <td>
              <Controller
                control={control}
                name="airlineCharge"
                defaultValue={0}
                render={({ field, fieldState: { error } }) => {
                  return (
                    <input
                      className={`form-control text-center table-input ${
                        error ? "border-danger" : ""
                      }`}
                      type="number"
                      min={0}
                      {...field}
                    />
                  );
                }}
              />
            </td>
          </tr>
          <tr>
            <td>Service Charge</td>
            <td colSpan={5}></td>
            <td>
              <Controller
                control={control}
                name="serviceCharge"
                defaultValue={0}
                render={({ field, fieldState: { error } }) => {
                  return (
                    <input
                      className={`form-control text-center table-input ${
                        error ? "border-danger" : ""
                      }`}
                      type="number"
                      min={0}
                      {...field}
                    />
                  );
                }}
              />
            </td>
          </tr>
          <tr>
            <td>Others Charge</td>
            <td colSpan={4}>
              <Controller
                control={control}
                name="remarks"
                defaultValue={""}
                render={({ field }) => {
                  return (
                    <input
                      className="form-control rounded-0 table-input"
                      type="text"
                      placeholder="Provide charge information"
                      {...field}
                    />
                  );
                }}
              />
            </td>
            <td></td>
            <td>
              <Controller
                control={control}
                name="otherCharge"
                defaultValue={0}
                render={({ field, fieldState: { error } }) => {
                  return (
                    <input
                      className={`form-control text-center table-input ${
                        error ? "border-danger" : ""
                      }`}
                      type="number"
                      min={0}
                      {...field}
                    />
                  );
                }}
              />
            </td>
          </tr>
          <tr>
            <td colSpan={5}></td>
            <td className="text-center">Grand Total</td>
            <td className="text-center">
              {grandTotal?.toLocaleString("en-IN")}
            </td>
          </tr>
        </tbody>
      </table>
      <div className="d-flex justify-content-between me-4">
        <div className="fs-13">
          {!!errors &&
            Object.keys(errors).map((key) => (
              <span key={key} className="d-block text-danger text-capitalize">
                * {errors[key].message}
              </span>
            ))}
        </div>
        <button className="btn btn-primary" type="submit">
          {refundLoading ? "Saving..." : "Save"}
        </button>
      </div>
    </form>
  );
};

export default ReIssueInvoice;
