import React, { Fragment } from 'react';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction
} from '../../../shared/components/table/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { useNavigate } from 'react-router-dom';
import useTableColumn from '../../../shared/hooks/useTableColumn';
import { useGetQuery } from '../../../shared/api/Mutations';

const Taglist = () => {
  const tagListActionFn = ({ row }) => {
    const navigate = useNavigate();

    return (
      <div className="d-flex gap-1 justify-content-center">
        <EditAction
          onCLick={() => {
            navigate('/hotel-tag-setup', {
              state: row?.original
            });
          }}
        />
        <DeleteAction
          apiEndpoint={`/tags`}
          title={'Tag'}
          id={row?.original.id}
          refetch={refetch}
        />
      </div>
    );
  };

  const columnsData = [
    {
      key: 'name',
      header: () => <span>Tag Name</span>
    },
    { key: 'description', header: () => <span>Country</span> },
    {
      key: 'tagIdentifierName',
      header: () => <span>Tag Identifier</span>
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
      cell: (props) => <ActiveInactive props={props} />
    },
    {
      key: 'id',
      header: () => <span>Action</span>,
      cell: tagListActionFn
    }
  ];
  const { columnData } = useTableColumn({ columnsData });

  const {
    data: tagListData = [],
    isLoading: tagListDataLoading,
    refetch
  } = useGetQuery(['hotel-tags-list'], `/tags`);

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Tag List'}
        motherMenu="Tags"
        pageContent={'Tag List : Tag'}
        // isBack
      />

      <CreateOrBackToList path={'/hotel-tag-setup'} title={'Create'} />

      <CustomTable
        isLoading={tagListDataLoading}
        columns={columnData}
        data={tagListData}
        title="Tag List"
      />
    </Fragment>
  );
};

export default Taglist;
