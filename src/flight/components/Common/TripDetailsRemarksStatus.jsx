import { Controller } from "react-hook-form";
import { getCurrentDateTime } from "../../../utilities/dateFormatter";

const TripDetailsRemarksStatus = ({ control, watch, updateHanderData }) => {
  const validFromDate = watch("validFrom");
  return (
    <div className="row">
      <div className="col-xl-6">
        <div className="form-group mb-3 row">
          <label className="col-lg-4 col-form-label" htmlFor="val-validFrom">
            Valid From
            <span className="text-danger">&nbsp;*</span>
          </label>
          <div className="col-lg-6">
            <Controller
              control={control}
              name="validFrom"
              defaultValue={""}
              render={({ field, fieldState: { error } }) => (
                <>
                  <input
                    id="val-validFrom"
                    type="datetime-local"
                    min={
                      !updateHanderData.id
                        ? getCurrentDateTime
                        : updateHanderData.validFrom
                    }
                    className="form-control"
                    {...field}
                  />

                  {!!error && (
                    <p className="text-danger m-0">{error?.message}</p>
                  )}
                </>
              )}
            />
          </div>
        </div>

        <div className="form-group mb-3 row">
          <label className="col-lg-4 col-form-label" htmlFor="val-validTo">
            Valid To
            <span className="text-danger">&nbsp;*</span>
          </label>
          <div className="col-lg-6">
            <Controller
              control={control}
              name="validTo"
              defaultValue={""}
              render={({ field, fieldState: { error } }) => (
                <>
                  <input
                    id="val-validTo"
                    type="datetime-local"
                    className="form-control"
                    min={validFromDate}
                    {...field}
                  />

                  {!!error && (
                    <p className="text-danger m-0">{error?.message}</p>
                  )}
                </>
              )}
            />
          </div>
        </div>

        <div className="form-group mb-3 row">
          <label
            className="col-lg-4 col-form-label"
            htmlFor="val-activationStart"
          >
            Activation Start
          </label>
          <div className="col-lg-6">
            <Controller
              control={control}
              name="activationStart"
              defaultValue={""}
              render={({ field, fieldState: { error } }) => (
                <>
                  <input
                    id="val-activationStart"
                    type="datetime-local"
                    min={validFromDate}
                    className="form-control"
                    {...field}
                  />

                  {!!error && (
                    <p className="text-danger m-0">{error?.message}</p>
                  )}
                </>
              )}
            />
          </div>
        </div>

        <div className="form-group mb-3 row">
          <label
            className="col-lg-4 col-form-label"
            htmlFor="val-activationEnd"
          >
            Activation End
          </label>
          <div className="col-lg-6">
            <Controller
              control={control}
              name="activationEnd"
              defaultValue={""}
              render={({ field, fieldState: { error } }) => (
                <>
                  <input
                    id="val-activationEnd"
                    type="datetime-local"
                    min={validFromDate}
                    className="form-control"
                    {...field}
                  />

                  {!!error && (
                    <p className="text-danger m-0">{error?.message}</p>
                  )}
                </>
              )}
            />
          </div>
        </div>
      </div>

      <div className="col-lg-6">
        <div className="form-group mb-3 row">
          <label className="col-lg-4 col-form-label" htmlFor="isActive">
            Status
          </label>
          <div className="col-lg-6">
            <div className="form-check form-switch">
              <Controller
                control={control}
                name="isActive"
                defaultValue={true}
                render={({ field, fieldState: { error } }) => (
                  <>
                    <input
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                      id="isActive"
                      checked={field.value}
                      {...field}
                    />

                    {!!error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </>
                )}
              />
              <label className="form-check-label" htmlFor="isActive">
                Active
              </label>
            </div>
          </div>
        </div>

        <div className="form-group mb-3 row">
          <div className="col-lg-4 col-form-label d-flex gap-2 align-items-start">
            <label htmlFor="remarks-switch" className="mb-1">
              Remarks
            </label>
          </div>
          <div className="col-lg-6">
            <Controller
              control={control}
              name="remarks"
              defaultValue={""}
              render={({ field, fieldState: { error } }) => (
                <>
                  <textarea
                    className="form-txtarea form-control no-resize"
                    id="val-remarks"
                    name="val-remarks"
                    rows="6"
                    placeholder="Enter remarks"
                    {...field}
                  />

                  {!!error && (
                    <p className="text-danger m-0">{error?.message}</p>
                  )}
                </>
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripDetailsRemarksStatus;
