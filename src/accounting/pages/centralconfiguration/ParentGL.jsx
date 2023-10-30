import { Fragment, useCallback, useMemo, useState } from "react";

//endpoints
import { API } from "../../api/endpoints";

//import toast
import { notifySuccess } from "../../../flight/components/SharedLayouts/Toaster";

//modal
import { deleteConfirmation } from "../../../flight/helpers/swalConfirmations";

//import axios instance

//import components
import { MdDelete, MdModeEditOutline } from "react-icons/md";

import CreateOrUpdateParentGL from "../../components/centralconfiguration/parent-gl/create-or-update-parent-gl.component";
import CommonCardHeader from "../../components/common/CommonCardHeader";
import CustomTreeTable from "../../components/common/CustomTreeTable";
import TreeTableActions from "../../components/common/TreeTableActions";

//import hooks
import { RiCheckboxCircleLine, RiCloseCircleFill } from "react-icons/ri";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import CommonTooltip from "../../components/common/CommonTooltip";
import useDelete from "../../hooks/use-delete";
import useGET from "../../hooks/use-get.hook";
import accountingAxiosInstance from "../../utils/accountingAxiosInstance";
import { searchValueInColumn } from "../../utils/commonFunc";
import { exportToExcel } from "../../utils/exportToExcel";

function ParentGL() {
  // All Use State .......
  const [isLoading, setIsLoading] = useState(false);
  const [searchlayout, setSearchLayout] = useState(false);
  const [addbtn, setAddBtn] = useState(false);

  const [editData, setEditData] = useState();
  // Get All Parent GL data
  const {
    data,
    isLoading: ParentLoading,
    isError,
    error,
    refetch,
  } = useGET(API.GetChartOfParentAccountTree);

  const handleExport = () => {
    const transformProperties = (obj) => {
      console.log(obj);
      return {
        // AccountNo: obj?.accNo,
        "Account Parent": obj?.accParent,
        "Account Name": obj?.accName,
        "Currency Code": obj?.currencyCode,
        "Allow Auto Transaction":
          obj?.allowAutoTransaction === true ? "Active " : "Inactive",
        "Allow Manual Transaction":
          obj?.allowManualTransaction === true ? "Active" : "Inactive",
        "Acc Type Name": obj?.accTypeName,
        "Acc Status": obj?.accStatus === true ? "Active" : "Inactive",
      };
    };
    exportToExcel(data?.data, "Parent GL", setIsLoading, transformProperties);
  };

  const handleAddBtn = () => {
    setAddBtn(true);
  };
  const handleCloseBtn = () => {
    setAddBtn(false);
    setEditData(null);
  };

  const filterByColumn = useCallback((row, _columnId, filterValue) => {
    return searchValueInColumn(row?.original, _columnId, filterValue);
  }, []);

  const columns = useMemo(
    () => [
      { header: "GL Name", accessorKey: "accName" },

      { header: "GL Code", accessorKey: "accountNo", filterFn: filterByColumn },

      {
        header: "GL Type",
        accessorKey: "accTypeName",
        enableColumnFilter: false,
      },
      {
        header: "Currency",
        accessorKey: "currencyCode",
        enableColumnFilter: false,
      },
      {
        header: "Parent GL Code",
        accessorKey: "accParent",
        filterFn: filterByColumn,
      },
      {
        accessorKey: "accStatus",
        enableColumnFilter: false,
        header: "Status",
        cell: (info) => {
          let value = info.getValue();
          if (value === false) {
            return (
              <CommonTooltip text={"Inactive"}>
                <span className="text-white p-2 rounded">
                  <RiCloseCircleFill className="text-danger fs-2  " />
                </span>
              </CommonTooltip>
            );
          } else {
            return (
              <CommonTooltip text={"Active"}>
                <span className="text-white p-2 rounded ">
                  <RiCheckboxCircleLine className="text-success fs-2  " />
                </span>
              </CommonTooltip>
            );
          }
        },
      },
      {
        header: "Action",
        cell: ({ row }) => (
          <TreeTableActions
            showAction={row?.original?.accParent}
            actionIcons={actionIcons}
            data={row?.original}
          />
        ),
      },
    ],
    [],
  );
  const tableData = useMemo(() => data?.data, [data?.data]);

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  // delete api call
  const { mutate: deleteChartOfParentAccount, isLoading: Loading } = useDelete(
    API.DeleteChartOfParentAccount,
    onSuccess,
  );

  // All Functionality
  const handleCloseForm = () => {
    setAddBtn(false);
    setEditData(null);
  };

  const fetchEditData = async (id) => {
    const parentGlIdEndpoint = `${API.GetParentGlById}/${id}`;
    try {
      const response = await accountingAxiosInstance.get(parentGlIdEndpoint);
      setEditData(response?.data?.data);
    } catch (error) {
      throw new Error("Error fetching data from API");
    }
  };

  const handleEdit = (item) => {
    setAddBtn(true);
    fetchEditData(item?.id);
  };

  const handleDelete = (item) => {
    if (item?.id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteChartOfParentAccount(item?.id);
        }
      });
    }
  };

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: "btn-primary",
      tooltip: "Edit",
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: "btn-danger",
      tooltip: "Delete",
    },
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Parent GL"
        motherMenu="Central Configuration"
        pageContent="parentGl"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={"Parent GL List"}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchlayout}
              setEdititem={setEditData}
              addbtn={addbtn}
              enableExport
              handleExport={handleExport}
              excelIsLoading={isLoading}
            />
            {addbtn === true ? (
              <CreateOrUpdateParentGL
                closebtn={handleCloseForm}
                editItem={editData}
                refetch={refetch}
              />
            ) : (
              ""
            )}

            <div className="card-body">
              <CustomTreeTable
                columns={columns}
                data={tableData}
                showColumnFilters={searchlayout}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default ParentGL;
