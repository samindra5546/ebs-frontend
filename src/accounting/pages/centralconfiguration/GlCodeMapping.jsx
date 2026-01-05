import { Fragment, useState, useEffect } from 'react';

// import { MdDelete } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
// import { API } from '../../api/endpoints';
import { CreateorUpdateGlMapping } from '../../components/centralconfiguration/glCodeMapping/create-or-update-glMapping.component';
// import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

const { CONFIG_TITLE_TXT, MAPPING_TXT } = BREADCRUMB_TEXT.config;

function GlCodeMapping() {
  // const [addbtn, setAddBtn] = useState(true);
  // const [page, setPage] = useState(1);
  // const [size, setSize] = useState(20);
  // const [searchlayout, setSearchLayout] = useState(false)
  // const [edititem, setEdititem] = useState()
  // const [title, setTitle] = useState()

  //heding table
  // const headings = [
  //   { label: 'GL Code', className: 'w-25', key: 'glCode' },
  //   { label: 'GL Name', className: 'w-25', key: 'glName' },
  //   { label: 'Currency', className: 'w-25', key: 'currencyCode' },
  //   { label: 'Branch Code', className: 'w-25', key: 'branchCode' },
  //   { label: 'Branch Name', className: 'w-25', key: 'branchName' }
  // ];

  // // All Functionality
  // const handleCloseForm = () => {
  //   setAddBtn(false);
  // };

  // // All Functionality
  // const handleAddBtn = () => {
  //   setAddBtn(true);
  // };
  // // Get fetch all Currency RATE
  // const { data, isLoading, isError, error, refetch } = useGET(
  //   API.getallCurrencyRate + `PageNumber=${page}&PageSize=${size}`
  // );

  // // delete currency
  // const handleDelete = (item) => {
  //   let id = item?.id;
  //   // mutate(id)
  // };

  //actions
  // const actionIcons = [
  //   {
  //     icon: <MdDelete color="white" size={16} />, // Delete icon
  //     handler: handleDelete,
  //     bgColor: 'btn-danger',
  //     tooltip: 'Delete'
  //   }
  // ];

  // useEffect(() => {
  //   console.log('render P')
  
  //   // return () => {
  //   //   second
  //   // }
  // }, [])
  

  return (
    <Fragment>
      <PageTitle
        activeMenu={MAPPING_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={MAPPING_TXT}
      />

      <CreateorUpdateGlMapping
        // closebtn={handleCloseForm}
        // edititem={edititem}
        // title={title}
        // refetch={refetch}
      />
    </Fragment>
  );
}

export default GlCodeMapping;
