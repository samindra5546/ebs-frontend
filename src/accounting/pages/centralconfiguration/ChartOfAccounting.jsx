import React, {
  Fragment,
  Suspense,
  useCallback,
  useMemo,
  useState
} from 'react';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import DataTable from '../../components/common/DataTable/DataTable';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { exportToExcel } from '../../utils/exportToExcel';
import AccPageTitle from '../../components/common/AccPageTitle';

function ChartOfAccounting() {
  const {
    config: { CHART_OF_ACC_TXT },
    glModule: { CONFIG_TITLE_TXT }
  } = BREADCRUMB_TEXT;

  const [isLoading, setIsLoading] = useState(false);
  const [filteredData, setFilteredData] = useState([]);
  const [filters, setFilters] = useState(null);

  const { data, isLoading: ChartDataLoading } = useGET(
    API.GetChartOfAccountTree
  );

  const handleFilteredDataChange = useCallback((data, filters) => {
    setFilteredData(data);
    setFilters(filters);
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
      filterTree(filteredData, filters),
      'Chart Of Account',
      setIsLoading,
      transformProperties
    );
  };

  // tanstack table columns
  const columns = [
    {
      header: '',
      accessorKey: 'sl',
      meta: { hideInToggler: true },
      size: 50,
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false,
      rowBg: (original) =>
        original?.isReconGL ? 'var(--table-row-muted-bg)' : ''
    },
    {
      header: 'GL Name',
      accessorKey: 'accName',
      size: 350,
      enableColumnFilter: true,
      filterFn: 'customFilter',
      cell: (info) => info.getValue() ?? 'N/A'
    },
    {
      accessorKey: 'accountNo',
      header: () => 'Account',
      enableColumnFilter: true,
      filterFn: 'customFilter'
    },
    {
      accessorKey: 'accParent',
      header: () => <span>GL Parent</span>,
      enableColumnFilter: true,
      enableSorting: false,
      filterFn: 'customFilter',
      size: 120
    },
    {
      accessorKey: 'accTypeName',
      header: 'GL Type',
      cell: (info) => info.getValue() ?? 'N/A',
      enableColumnFilter: true,
      filterFn: 'customFilter',
      size: 120
    },
    {
      header: 'Branch',
      accessorKey: 'branchName',
      enableColumnFilter: true,
      enableSorting: false,
      filterFn: 'customFilter',
      size: 120,
      cell: (info) => info.getValue() ?? 'N/A'
    },
    {
      accessorKey: 'currencyCode',
      header: 'Currency',
      size: 100,
      cell: (info) => info.getValue() ?? 'N/A',
      enableColumnFilter: true,
      enableSorting: false,
      filterFn: 'customFilter'
    },
    {
      header: 'Is Recon',
      accessorKey: 'isReconGL',
      enableColumnFilter: true,
      enableGlobalFilter: false,
      size: 100,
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
      filterFn: 'selectorFilter',
      meta: {
        align: 'center',
        filterType: 'select',
        filterOptions: [
          { value: '', label: '-- Select --' },
          { value: true, label: 'Yes' },
          { value: false, label: 'No' }
        ]
      }
    },
    {
      header: 'Recon For',
      accessorKey: 'reconGlForName',
      enableColumnFilter: true,
      filterFn: 'customFilter',
      size: 100
    },
    {
      accessorKey: 'accStatus',
      header: 'Status',
      size: 100,
      enableColumnFilter: true,
      enableGlobalFilter: false,
      enableSorting: false,
      filterFn: 'selectorFilter',
      cell: (info) => {
        let value = info.getValue();
        if (value) {
          return '🟢 Active';
        } else {
          return '🔴 In Active';
        }
      },
      meta: {
        align: 'center',
        filterType: 'select',
        filterOptions: [
          { value: '', label: '-- Select --' },
          { value: true, label: 'Active' },
          { value: false, label: 'In Active' }
        ]
      }
    }
  ];

  const tableData = useMemo(() => data?.data, [data?.data]);

  function filterTree(data, filters) {
    function matchesFilter(item, filters) {
      return filters.every((filter) => {
        const itemValue = item[filter.id];
        const filterValue = filter.value;

        // Handle boolean comparison
        if (typeof itemValue === 'boolean') {
          return itemValue.toString() === filterValue.toLowerCase();
        }

        // Handle case-insensitive string matching
        if (typeof itemValue === 'string') {
          return itemValue.toLowerCase().includes(filterValue.toLowerCase());
        }

        // Handle other types (e.g., numbers)
        return itemValue == filterValue;
      });
    }

    function filterNode(node, filters) {
      const matchedChildren = (node.chartOfAccountTrees || [])
        .map((child) => filterNode(child, filters))
        .filter((child) => child !== null);

      // If the node itself matches or any of its children match, include it
      if (matchesFilter(node, filters) || matchedChildren.length > 0) {
        return {
          ...node,
          chartOfAccountTrees:
            matchedChildren.length > 0 ? matchedChildren : null
        };
      }

      // If no match, return null
      return null;
    }

    return data
      .map((node) => filterNode(node, filters))
      .filter((node) => node !== null);
  }
  return (
    <Fragment>
      <AccPageTitle
        activeMenu={CHART_OF_ACC_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={CHART_OF_ACC_TXT}
      />

      <div className="card">
        <CommonCardHeader
          title={CHART_OF_ACC_TXT}
          enableExport
          disabledAdd
          handleExport={handleExport}
          excelIsLoading={isLoading}
        />

        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body">
                <Suspense fallback>
                  <DataTable
                    columns={columns}
                    data={tableData ?? []}
                    isTree={true}
                    childKey="chartOfAccountTrees"
                    isLoading={ChartDataLoading}
                    onFilteredDataChange={handleFilteredDataChange}
                    canPaginate={false}
                    showColFilter={true}
                    showColVisibilitySetting
                    isRowVirtualized
                    isHeaderSticky
                    rowClassName={(original) => {
                      const c = [];
                      if (original?.isReconGL) c.push('fst-italic');
                      if (original?.isParent?.toLowerCase() === 'p')
                        c.push('fw-bold');
                      return c.join(' ');
                    }}
                  />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default ChartOfAccounting;

