import React, {
  Fragment,
  Suspense,
  useCallback,
  useMemo,
  useState,
} from "react";
import { RiCheckboxCircleLine, RiCloseCircleFill } from "react-icons/ri";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import { API } from "../../api/endpoints";
import CommonCardHeader from "../../components/common/CommonCardHeader";
import CommonTooltip from "../../components/common/CommonTooltip";
import CustomTreeTable from "../../components/common/CustomTreeTable";
import useGET from "../../hooks/use-get.hook";
import { searchValueInColumn } from "../../utils/commonFunc";
import { exportToExcel } from "../../utils/exportToExcel";

function ChartOfAccounting() {
  const [isLoading, setIsLoading] = useState(false);
  const [searchlayout, setSearchLayout] = useState(false);

  const {
    data,
    isLoading: ChartDataLoading,
    isError,
    error,
    refetch,
  } = useGET(API.GetChartOfAccountTree);

  const handleExport = () => {
    const transformProperties = (obj) => {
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
    exportToExcel(
      data?.data,
      "Chart Of Accounting",
      setIsLoading,
      transformProperties,
    );
  };

  const filterByColumn = useCallback((row, _columnId, filterValue) => {
    return searchValueInColumn(row?.original, _columnId, filterValue);
  }, []);

  const columns = useMemo(
    () => [
      {
        accessorKey: "accName",
        header: "GL Name",
        cell: (info) => info.getValue() ?? "N/A",
      },
      {
        accessorKey: "accountNo",
        header: () => "Account",
        enableColumnFilter: true,
        filterFn: filterByColumn,
      },
      {
        accessorKey: "accParent",
        header: () => <span>GL Parent No.</span>,
        filterFn: filterByColumn,
      },
      {
        accessorKey: "accTypeName",
        header: "GL Type",
        cell: (info) => info.getValue() ?? "N/A",
        enableColumnFilter: false,
      },
      {
        accessorKey: "currencyCode",
        header: "Currency Code",
        cell: (info) => info.getValue() ?? "N/A",
        enableColumnFilter: false,
      },
      {
        accessorKey: "accStatus",
        header: "Status",
        enableColumnFilter: false,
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
    ],
    [],
  );
  const tableData = useMemo(() => data?.data, [data?.data]);
  return (
    <Fragment>
      <PageTitle
        activeMenu="Chart of Accounting"
        motherMenu="Central Configuration"
        pageContent="Chart_of_Accounting"
      />
      <CommonCardHeader
        title={"Chart of Accounting"}
        enableExport
        disabledAdd
        handleExport={handleExport}
        excelIsLoading={isLoading}
        setSearchLayout={setSearchLayout}
        searchlayout={searchlayout}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              <Suspense fallback>
                <CustomTreeTable
                  columns={columns}
                  data={tableData}
                  showColumnFilters={searchlayout}
                />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default ChartOfAccounting;
