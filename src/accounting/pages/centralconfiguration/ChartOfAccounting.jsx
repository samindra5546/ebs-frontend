import React, {
  Fragment,
  Suspense,
  useCallback,
  useMemo,
  useState
} from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CustomTreeTable from '../../components/common/CustomTreeTable';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { searchValueInColumn } from '../../utils/commonFunc';
import { exportToExcel } from '../../utils/exportToExcel';

function ChartOfAccounting() {
  const [isLoading, setIsLoading] = useState(false);
  const [searchlayout, setSearchLayout] = useState(false);
  const [filteredData, setFilteredData] = useState([]);

  const { data, isLoading: ChartDataLoading } = useGET(
    API.GetChartOfAccountTree
  );

  const handleFilteredDataChange = useCallback((data) => {
    setFilteredData(data);
  }, []);

  const handleExport = () => {
    const transformProperties = (obj) => {
      return {
        // AccountNo: obj?.accNo,
        'Account Parent': obj?.accParent,
        'Account Name': obj?.accName,
        'Currency Code': obj?.currencyCode,
        'Allow Auto Transaction':
          obj?.allowAutoTransaction === true ? 'Active ' : 'Inactive',
        'Allow Manual Transaction':
          obj?.allowManualTransaction === true ? 'Active' : 'Inactive',
        'Acc Type Name': obj?.accTypeName,
        'Acc Status': obj?.accStatus === true ? 'Active' : 'Inactive'
      };
    };
    exportToExcel(
      filteredData,
      'Chart Of Accounting',
      setIsLoading,
      transformProperties
    );
  };

  const filterByColumn = useCallback((row, _columnId, filterValue) => {
    return searchValueInColumn(row?.original, _columnId, filterValue);
  }, []);

  // tanstack table columns
  const columns = useMemo(
    () => [
      {
        header: '',
        accessorKey: 'accNameNav'
      },
      {
        header: 'GL Name',
        accessorKey: 'accName',
        enableColumnFilter: true,
        filterFn: filterByColumn,
        cell: (info) => info.getValue() ?? 'N/A'
      },
      {
        accessorKey: 'accountNo',
        header: () => 'Account',
        enableColumnFilter: true,
        filterFn: filterByColumn
      },
      {
        accessorKey: 'accParent',
        header: () => <span>GL Parent No.</span>,
        filterFn: filterByColumn
      },
      {
        accessorKey: 'accTypeName',
        header: 'GL Type',
        cell: (info) => info.getValue() ?? 'N/A',
        enableColumnFilter: true,
        filterFn: filterByColumn
      },
      {
        accessorKey: 'currencyCode',
        header: 'Currency Code',
        cell: (info) => info.getValue() ?? 'N/A',
        enableColumnFilter: true,
        filterFn: filterByColumn
      },
      {
        header: 'Is ReconGL',
        accessorKey: 'isReconGL',
        enableColumnFilter: true,
        cell: ({ row }) => {
          const value = row?.original?.isReconGL;
          const isParent = row?.original?.isParent;

          if (isParent?.toUpperCase() === 'C') {
            if (value) {
              return 'Yes';
            } else {
              return 'No';
            }
          } else '';
        },
        // cell: (info) => {
        //   let value = info.getValue();
        //   if (value) {
        //     return 'Yes';
        //   } else {
        //     return 'No';
        //   }
        // },
        filterFn: filterByColumn
      },
      {
        header: 'Recon GL For',
        accessorKey: 'reconGLFor',
        filterFn: filterByColumn
      },
      {
        accessorKey: 'accStatus',
        header: 'Status',
        enableColumnFilter: true,
        filterFn: filterByColumn,
        cell: (info) => {
          let value = info.getValue();
          if (value) {
            return '🟢 Active';
          } else {
            return '🔴 In Active';
          }
        }
      }
    ],
    []
  );

  const tableData = useMemo(() => data?.data, [data?.data]);
  return (
    <Fragment>
      <PageTitle
        activeMenu={BREADCRUMB_TEXT?.config?.CHARTOA_TXT}
        motherMenu={BREADCRUMB_TEXT?.config?.CONFIG_TITLE_TXT}
        pageContent={BREADCRUMB_TEXT?.config?.CHARTOA_TXT}
      />

      <CommonCardHeader
        title={BREADCRUMB_TEXT?.config?.CHARTOA_TXT}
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
                  isLoading={ChartDataLoading}
                  onFilteredDataChange={handleFilteredDataChange}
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
