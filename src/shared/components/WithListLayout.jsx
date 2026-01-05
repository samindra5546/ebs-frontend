import React from 'react';
import { Breadcrumb } from './Breadcrumb';
import { CreateOrBackToList } from './table/CustomTableActions';

function WithListLayout(ListComponent, path) {
  const ListPageWithProps = (props) => {
    return (
      <>
        <Breadcrumb />
        <CreateOrBackToList path={path} type="create" />

        <ListComponent {...props} />
      </>
    );
  };
  return ListPageWithProps;
}

export default WithListLayout;
