import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Modal } from "react-bootstrap";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";
import { dateTimeFormatter } from "../../../../../../utilities/dateFormatter";
import flightAPI from "../../../../../helpers/flightAPI";
import mutationToaster from "../../../../../helpers/mutationToaster";
import CustomTable from "../../../../Common/TableComponents/CustomTable";
import CustomLoading from "../../../../SharedLayouts/CustomLoading";

const EditETicket = ({
  open = false,
  handleClose = console.log,
  refetchAllPassengers = console.log,
  bookingId,
}) => {
  const quertClient = useQueryClient();

  const {
    data: { data: passengerInfo = [] } = {},
    isLoading: passengerInfoLoading,
  } = useQuery([`/api/AllTicket/GetPassengerInfoETicket/${bookingId}`], {
    cacheTime: 0,
  });

  const passengerInfoValidationScheme = yup.object({
    passengerInfo: yup.array().of(
      yup.object().shape({
        email: yup
          .string()
          .required("Email can not be empty")
          .email("Must be a valid email"),
        phone: yup
          .string()
          .required("Phone number can not be empty")
          .matches(/^\d{11}$/, "Phone number must be 11 digits"),
        bookingPassengerId: yup.string().notRequired(),
      }),
    ),
  });

  const { control, handleSubmit, reset } = useForm({
    mode: "all",
    resolver: yupResolver(passengerInfoValidationScheme),
  });

  const {
    mutate: updatePassengerInfoMutation,
    isLoading: updatePassengerInfoLoading,
  } = useMutation(
    (payload) =>
      mutationToaster(
        flightAPI.put("/api/AllTicket/UpdatePassengerInfoETicket", payload),
      ),
    {
      onSuccess: () => {
        quertClient.invalidateQueries([
          `/api/AllTicket/GetETicketHistory/${bookingId}`,
        ]);
        refetchAllPassengers();
        handleClose();
      },
    },
  );

  const columns = [
    {
      field: "bookingPassengerId",
      headerName: "Id",
      headerClasses: "w-5",
      renderCell: ({ index, value }) => {
        return (
          <Controller
            name={`passengerInfo.${index}.bookingPassengerId`}
            control={control}
            defaultValue={value}
            render={({ field }) => (
              <>
                {index + 1}
                <input hidden {...field} />
              </>
            )}
          />
        );
      },
    },
    {
      field: "eTicketNumber",
    },
    {
      field: "passengerName",
    },
    {
      field: "type",
    },
    {
      field: "ticketIssueDate",
      renderCell: ({ value }) => dateTimeFormatter(value),
    },
    {
      field: "email",
      renderCell: ({ value, index }) => {
        return (
          <Controller
            name={`passengerInfo.${index}.email`}
            control={control}
            defaultValue={value}
            render={({ field, fieldState: { error } }) => (
              <div>
                <input
                  type="email"
                  className="form-control"
                  placeholder="Enter passenger's email"
                  {...field}
                />
                {!!error && (
                  <p className="text-danger m-0 error-message">
                    {error?.message}
                  </p>
                )}
              </div>
            )}
          />
        );
      },
    },
    {
      field: "phone",
      headerName: "Contact Number",
      renderCell: ({ value, index }) => {
        return (
          <Controller
            name={`passengerInfo.${index}.phone`}
            control={control}
            defaultValue={value}
            render={({ field, fieldState: { error } }) => (
              <div>
                <input
                  type="tel"
                  className="form-control"
                  placeholder="Enter passenger's Contact Number"
                  {...field}
                />
                {!!error && (
                  <p className="text-danger m-0 error-message">
                    {error?.message}
                  </p>
                )}
              </div>
            )}
          />
        );
      },
    },
  ];

  const handleFormSubmit = (data) => {
    updatePassengerInfoMutation(data?.passengerInfo);
  };

  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="edit-eticker-preview-modal"
      centered
      size="xl"
    >
      <Modal.Header closeButton>
        <Modal.Title id="edit-eticker-preview-modal" className="d-flex gap-3">
          Edit E-Ticket
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="m-0 p-0 passenger-info-edit">
        {passengerInfoLoading ? (
          <CustomLoading />
        ) : (
          <form className="m-3" onSubmit={handleSubmit(handleFormSubmit)}>
            <CustomTable columns={columns} data={passengerInfo} />

            <div className="form-group my-3 ">
              <div className="ms-auto d-flex gap-2 px-1">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={updatePassengerInfoLoading}
                >
                  {updatePassengerInfoLoading ? "Updating..." : "Update"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    reset();
                  }}
                  className="btn btn-danger"
                >
                  Reset
                </button>
              </div>
            </div>
          </form>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default EditETicket;
