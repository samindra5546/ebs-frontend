import React from "react";
import { Table } from "react-bootstrap";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";

const CampaignTable = ({
  allCampaign,
  allCampaignLoading,
  page,
  setPage,
  size,
  setSize,
  airlineUpdateHandler,
  refetch,
}) => {
  //   const [airlineId, setAirlineId] = useState("");

  // Delete mutation
  //   const { mutate: airlineDeleteMutation, isLoading: airlineDeleteLoading } =
  //     useMutation(
  //       () =>
  //         globalAxiosInstance.delete(
  //           `/api/Campaign/Delete?AirlineId=${airlineId}`
  //         ),
  //       {
  //         onSuccess: (response) => {
  //           if (response.data.isSuccess) {
  //             Swal.fire("Deleted!", "Your file has been deleted.", "success");
  //             // notifySuccess(response.data.message);
  //             refetch();
  //           } else if (!response.data.isSuccess) {
  //             notifyError(response.data.message);
  //           }
  //         },
  //         onError: (errors) => {
  //           notifyError(errors.message);
  //         },
  //       }
  //     );

  //   const airlineDeleteHandler = (id) => {
  //     // setOpen(true);
  //     if (id) {
  //       deleteConfirmation().then((result) => {
  //         if (result.isConfirmed) {
  //           setAirlineId(id);
  //           airlineDeleteMutation();
  //         }
  //       });
  //     }
  //   };

  return (
    <>
      {Boolean(false) ? (
        <div className="loader-indicator d-flex justify-content-center align-items-center">
          <Loader />
        </div>
      ) : (
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center" style={{ width: "3%" }}>
                SL
              </th>
              <th scope="col">Image</th>
              <th scope="col">Name</th>
              <th scope="col">Action URL</th>
              <th scope="col">Order</th>
              <th scope="col">Status</th>
              <th scope="col" className="text-center" style={{ width: "5%" }}>
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {new Array(10).fill(null).map((campaign, i) => (
              <tr key={i}>
                <td className="text-center">{(page - 1) * size + (i + 1)}</td>
                <td>
                  <div className="d-flex justify-content-center align-items-center">
                    <img
                      src="https://via.placeholder.com/150x40"
                      alt=""
                      className="rounded"
                    />
                  </div>
                </td>
                <td>Name</td>
                <td>Action URL</td>
                <td>Order</td>
                <td>Status</td>
                <td>
                  <div className="d-flex gap-1 justify-content-center">
                    <button
                      onClick={() => airlineUpdateHandler(campaign)}
                      className="btn btn-primary shadow btn-xs sharp me-1"
                    >
                      <i className="fas fa-pencil-alt"></i>
                    </button>
                    {/* {Boolean(
                      airlineDeleteLoading && airlineId === campaign?.id
                    ) ? (
                      <Loader />
                    ) : ( */}
                    <button
                      className="btn btn-danger shadow btn-xs sharp"
                      // onClick={() => {
                      //   airlineDeleteHandler(campaign?.id);
                      // }}
                    >
                      <i className="fa fa-trash"></i>
                    </button>
                    {/* )} */}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      <div className="d-flex gap-2 justify-content-between align-items-center">
        <div>
          <select
            defaultValue=""
            name="page"
            id="page"
            className="form-select"
            onChange={(e) => {
              setSize(e.target.value);
              setPage(1);
            }}
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
        <ReactPagination
          currentPage={page}
          setCurrentPage={setPage}
          totalPages={allCampaign?.totalPages}
        />
      </div>
    </>
  );
};

export default CampaignTable;
