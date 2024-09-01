import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import CustomTable from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';

const AirportTable = ({
  data,
  dataLoading,
  updateHandler,
  // refetch,
  // reset,
  id
}) => {
  const { page, size } = useUrlPagination();
  // const [airportId, setAirportId] = useState('');

  // // Delete mutation
  // const { mutate: deleteMutate, isLoading: deleteLoading } =
  //   useAdminPanelDelete({
  //     endpoint: '/api/Airport/Delete',
  //     onSuccess: () => {
  //       Swal.fire('Deleted!', 'Entry has been deleted.', 'success');

  //       setAirportId('');
  //       refetch();
  //       reset();
  //     }
  //   });

  // const airportDeleteHandler = (id) => {
  //   // setOpen(true);
  //   if (id) {
  //     deleteConfirmation().then((result) => {
  //       if (result.isConfirmed) {
  //         setAirportId(id);
  //         deleteMutate(id);
  //       }
  //     });
  //   }
  // };

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name',
      headerName: 'Airport Name'
    },
    {
      field: 'code',
      headerName: 'Airport Code'
    },
    {
      field: 'cityName'
    },
    {
      field: 'countryName'
    },
    {
      field: 'isDomestic',
      headerName: 'Domestic',
      bodyClasses: 'text-center',
      renderCell: ({ value }) =>
        value ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Yes
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> No
          </div>
        )
    },
    {
      field: 'actions',
      headerClasses: 'w-10 text-center',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => updateHandler(row?.id)}
              disabled={id === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {/* {deleteLoading && airportId === row?.id ? (
            <Loader />
            ) : (
              <button
              className="btn btn-danger shadow btn-xs sharp"
              onClick={() => {
                airportDeleteHandler(row?.id);
                setAirportId(row?.id);
                }}>
                <i className="fa fa-trash"></i>
                </button>
                )} */}
          </PermissionWrapper>
        </div>
      )
    }
  ];

  return (
    <>
      <CustomTable
        columns={columns}
        data={data?.data}
        tableLoading={dataLoading}
      />

      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </>
  );
};

export default AirportTable;
