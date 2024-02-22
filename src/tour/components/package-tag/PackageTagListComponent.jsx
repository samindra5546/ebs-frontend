import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTitle from '../../../shared/components/Pagetitle';
import {
  DeleteAction,
  EditAction,
  TableCellLargeText
} from '../../../shared/components/table/CustomTableActions';
import { useGetQuery } from '../../../shared/api/Mutations';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import useTableColumn from '../../../shared/hooks/useTableColumn';

const PackageTagListComponent = () => {
  const navigate = useNavigate();

  const { data, isLoading, refetch } = useGetQuery(
    ['packageTags'],
    `/packageTags`
  );

  const packageTagActionFn = (tableInstance) => {
    const navigate = useNavigate();

    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/package-tag-list/create', {
                state: tableInstance?.row?.original
              });
            }}
          />

          <DeleteAction
            title="Package Tag"
            apiEndpoint={`/packageTags/deleteTag`}
            id={tableInstance?.row?.original?.id}
            refetch={refetch}
          />
        </div>
      </>
    );
  };

  const columnsData = [
    { key: 'tagName', header: () => <span>Package Tag Name</span> },
    {
      key: 'tagDescription',
      header: () => <span>Description</span>,
      cell: (p) => <TableCellLargeText cellValue={p.getValue()} />
    },
    { key: 'tagIdentifierName', header: () => <span>Tag Identifier</span> },
    {
      key: 'isApplicableForHajjUmrah',
      header: () => <span>Is Hajj/Umrah</span>,
      cell: (props) => (
        <>
          {props.getValue() ? (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-success me-1"></i> Yes
            </div>
          ) : (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-danger me-1"></i> No
            </div>
          )}
        </>
      )
    },
    {
      key: 'colorCode',
      header: () => <span>Color Code</span>,
      cell: (props) => (
        <input type="color" className="" disabled value={props.getValue()} />
      )
    },
    {
      key: 'textColorCode',
      header: () => <span>Text Color Code</span>,
      cell: (props) => (
        <input type="color" className="" disabled value={props.getValue()} />
      )
    },
    {
      key: 'isActive',
      header: () => <span>Status</span>,
      cell: (props) => (
        <>
          {props.getValue() ? (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-success me-1"></i> Active
            </div>
          ) : (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-danger me-1"></i> Inactive
            </div>
          )}
        </>
      )
    },
    { key: 'id', header: () => <span>Action</span>, cell: packageTagActionFn }
  ];

  const { columnData: packageTagListColumn } = useTableColumn({
    columnsData
  });

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Package Tag List'}
        motherMenu="Policy"
        pageContent={'Package Tag List : Package Tag'}
      />

      <div className="d-flex justify-content-end mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/package-tag-list/create')}>
          {'Create'}
        </button>
      </div>

      <CustomTable
        isLoading={isLoading}
        columns={packageTagListColumn}
        data={data}
        title="Package Tag List"
      />
    </Fragment>
  );
};

export default PackageTagListComponent;
