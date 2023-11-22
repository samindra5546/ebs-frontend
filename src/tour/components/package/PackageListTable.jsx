import Loader from '../../../admin/Components/SharedLayouts/Loader';
import { Table } from 'react-bootstrap';
import { TableEmptyMessage } from '../common/table';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';

const PackageListTable = ({
  allPackage,
  allPackageLoading,
  page,
  setPage,
  size,
  setSize,
  refetch,
  reset,
  handleUpdate
}) => {
  return (
    <div className="table-container">
      {allPackageLoading ? (
        <div className="loader-indicator d-flex justify-content-center align-items-center">
          <Loader />
        </div>
      ) : (
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th
                scope="col"
                className="text-center sticky-col-left"
                style={{ width: '4%' }}>
                SL No
              </th>
              <th scope="col">Tour Code</th>
              <th scope="col">Location</th>
              <th scope="col">Package Name</th>
              <th scope="col">Tour Direction</th>
              <th scope="col">Package Category</th>
              <th scope="col">Package Mode</th>
              <th scope="col">Tour Mode</th>
              <th scope="col">Duration</th>
              <th scope="col">Is Hajj/Umrah</th>
              <th scope="col">Sales Channel</th>
              <th scope="col">Status</th>
              <th scope="col">Action</th>
            </tr>
          </thead>

          <tbody>
            {!allPackage?.content?.length ? (
              <TableEmptyMessage />
            ) : (
              allPackage?.content?.map((item, idx) => {
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{item.packageCode}</td>
                    <td>{item.location}</td>
                    <td>{item.packageName}</td>
                    <td>{item.tourDirection}</td>
                    <td>{item.category}</td>
                    <td>{item.packageMode}</td>
                    <td>{item.travelMode} </td>
                    <td>
                      {item.packageMode == 'Activity Based' &&
                        item.activityDuration + ' hr'}
                      {item.packageMode == 'Night Stay' &&
                        item.noOfNights + ' nights, ' + item.noOfDays + ' days'}
                    </td>
                    <td>
                      {item.isHajjUmrahPackage ? (
                        <div className="d-flex align-items-center">
                          <i className="fa fa-circle text-success me-1"></i> Yes
                        </div>
                      ) : (
                        <div className="d-flex align-items-center">
                          <i className="fa fa-circle text-danger me-1"></i> No
                        </div>
                      )}
                    </td>
                    <td>
                      {item.salesChannel == 1 && 'Front Office'}{' '}
                      {item.salesChannel == 2 && 'Back Office'}
                      {item.salesChannel == 3 && 'Both'}{' '}
                      {item.salesChannel == 4 && 'B2B'}
                      {item.salesChannel == 5 && 'Mobile'}{' '}
                      {item.salesChannel == 6 && 'All'}
                    </td>
                    <td>
                      <span style={{ color: '#009D81' }}>
                        {item.isActive == true && 'Active'}
                      </span>
                      <span style={{ color: '#FF2E74' }}>
                        {item.isActive == false && 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div
                        className="d-flex gap-1 justify-content-center"
                        onClick={() => handleUpdate(item?.id)}>
                        <button className="btn btn-primary shadow btn-xs sharp me-1">
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </Table>
      )}
      <TablePagination
        totalPages={allPackage?.totalPages}
        totalRecords={allPackage?.totalElements}
      />
    </div>
  );
};
export default PackageListTable;
