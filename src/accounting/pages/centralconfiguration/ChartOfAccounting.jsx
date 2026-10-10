// --- third-party packages ---
import React, {
  Fragment,
  Suspense,
  useCallback,
  useMemo,
  useRef,
  useState
} from 'react';
import { Modal, Table } from 'react-bootstrap';
import { MdArrowOutward, MdFilterNone } from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useGET from '@accounting/hooks/use-get.hook';
import useBranches from '@accounting/pages/reports/useBranches';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { postingKeyTypes } from '@accounting/utils/constants';
import { exportToExcel } from '@accounting/utils/exportToExcel';
import formatDate from '@accounting/utils/formatDate';

const columns = [
  {
    header: '',
    accessorKey: 'sl',
    // Tree leaf marker: mapped contra GL rows get their own icon instead of
    // the default blue dot (see `mappedContraGL` handling in `tableData`).
    meta: {
      hideInToggler: true,
      leafIcon: (original) => (original?.isMappedContraGL ? '🟠' : undefined)
    },
    size: 100,
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false,
    rowBg: (original) =>
      original?.isReconGL ? 'var(--table-row-muted-bg)' : ''
  },
  {
    header: 'GL Name',
    accessorKey: 'accName',
    size: 300,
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
    header: () => <span>Parent</span>,
    enableColumnFilter: true,
    enableSorting: false,
    filterFn: 'customFilter'
  },
  {
    accessorKey: 'accTypeName',
    header: 'GL Type',
    cell: (info) => info.getValue() ?? 'N/A',
    enableColumnFilter: true,
    filterFn: 'customFilter'
  },
  {
    header: 'Branch',
    accessorKey: 'branchName',
    enableColumnFilter: true,
    enableSorting: false,
    filterFn: 'customFilter',
    cell: (info) => info.getValue() ?? 'N/A'
  },
  {
    accessorKey: 'currencyCode',
    header: 'Currency',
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
    header: 'Is Contra',
    accessorKey: 'isContraGL',
    enableColumnFilter: true,
    enableGlobalFilter: false,
    // Leaf rows only (same as Is Recon). The API may not send this yet: no
    // value shows '-', a real boolean shows Yes / No.
    cell: ({ row }) => {
      if (row?.original?.isParent?.toUpperCase() !== 'C') return '';
      const value = row?.original?.isContraGL;
      if (value === true) return 'Yes';
      if (value === false) return 'No';
      return '-';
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
    header: 'Contra GL',
    accessorKey: 'contraGlForName',
    enableColumnFilter: true,
    filterFn: 'customFilter',
    size: 150,
    cell: ({ row }) =>
      row?.original?.isParent?.toUpperCase() !== 'C'
        ? ''
        : row?.original?.contraGlForName || '-'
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

function ChartOfAccounting() {
  const {
    config: { CHART_OF_ACC_TXT },
    glModule: { CONFIG_TITLE_TXT }
  } = BREADCRUMB_TEXT;

  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const [showGLModal, setShowGLModal] = useState(false);
  const [glList, setGlList] = useState([]);
  const [tableHeader, setTableHeader] = useState('');

  const { data, isLoading: ChartDataLoading } = useGET(
    API.GetChartOfAccountTree
  );

  const handleFilteredDataChange = useCallback((_data, columnFilters, search) => {
    setFilters(columnFilters ?? []);
    setGlobalFilter(search ?? '');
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
        // Same display rule as the table columns: no value yet shows '-'.
        'Is Contra':
          obj?.isContraGL === true
            ? 'Yes'
            : obj?.isContraGL === false
              ? 'No'
              : '-',
        'Contra GL': obj?.contraGlForName || '-',
        'Acc Status': obj?.accStatus === true ? 'Active' : 'Inactive'
      };
    };
    exportToExcel(
      filterTree(tableData ?? [], filters, globalFilter),
      'Chart Of Account',
      setIsLoading,
      transformProperties
    );
  };

  // A GL with a non-empty `mappedContraGL` shows those contra GLs as children
  // beneath it; an empty/missing array leaves the node exactly as the API sent it.
  const tableData = useMemo(() => {
    const attachMappedContra = (nodes) =>
      (nodes ?? []).map((node) => {
        const children = attachMappedContra(node?.chartOfAccountTrees);
        const contraChildren = Array.isArray(node?.mappedContraGL)
          ? node.mappedContraGL.map((contra) => ({
              ...contra,
              isMappedContraGL: true,
              isParent: contra?.isParent ?? 'C',
              chartOfAccountTrees: contra?.chartOfAccountTrees ?? null
            }))
          : [];
        if (!contraChildren.length) {
          return node?.chartOfAccountTrees
            ? { ...node, chartOfAccountTrees: children }
            : node;
        }
        return {
          ...node,
          chartOfAccountTrees: [...children, ...contraChildren]
        };
      });
    return data?.data ? attachMappedContra(data.data) : data?.data;
  }, [data?.data]);

  // Same columns as `columns` above with enableGlobalFilter !== false
  // (excludes 'sl', 'isReconGL', and 'accStatus', which opt out explicitly).
  const globalSearchableKeys = [
    'accName',
    'accountNo',
    'accParent',
    'accTypeName',
    'branchName',
    'currencyCode',
    'reconGlForName',
    'contraGlForName'
  ];

  function matchesGlobalFilter(item, search) {
    if (!search?.trim()) return true;
    const lowerSearch = search.trim().toLowerCase();
    return globalSearchableKeys.some((key) =>
      item?.[key]?.toString().toLowerCase().includes(lowerSearch)
    );
  }

  function filterTree(data, filters, search = '') {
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

      const isMatch =
        matchesFilter(node, filters) && matchesGlobalFilter(node, search);

      // If the node itself matches or any of its children match, include it
      if (isMatch || matchedChildren.length > 0) {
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

  const navigate = useNavigate();
  const location = useLocation();

  const locationState = useRef(location.state ?? {});
  const comeBackIdentity =
    locationState.current?.allFilters?.generalLedgerReportFilter
      ?.chartOfAccountId;

  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const { activeBranch } = useBranches();

  const handleLedgerNavigation = (row) => {
    const formData = {
      chartOfAccountId: row?.id,
      currencyCode: row?.currencyCode,
      fromDate: formatDate(firstDayOfMonth),
      filteringAccountType: postingKeyTypes.GL,
      toDate: formatDate(today),
      branchIds: activeBranch?.branchId,

      chartOfAccountName: row?.accName,
      chartOfAccountNumber: row?.accountNo,

      supplierName: row?.accName,
      customerName: row?.accName,
      accountNumber: row?.accountNo,

      accName: row?.accName,
      accNumber: row?.accountNo,
    };

    navigate('/general-ledger-report', {
      state: {
        allFilters: {
          generalLedgerReportFilter: formData
        },
        stepCounter: 1,
        goBackRoute: [location.pathname]
      }
    });
  };

  const handleReconGLMapList = async (row) => {
    if (row?.reconGlForName?.toLowerCase() === 'customer') {
      const customerRecon = await accountingAxiosInstance.get(
        `${API.CUSTOMER_RECON_GL_MAP_LIST}?reconGlId=${row?.id}`
      );

      const glList = customerRecon?.data?.data?.data?.map((item) => ({
        code: item?.customerCode,
        name: item?.customerName
      }));

      setTableHeader(`Customer List - (${row?.accountNo}) ${row?.accName}`);
      setGlList(glList);
      setShowGLModal(true);
    }

    if (row?.reconGlForName?.toLowerCase() === 'vendor') {
      const vendorRecon = await accountingAxiosInstance.get(
        `${API.SUPPLIER_RECON_GL_MAP_LIST}?reconGlId=${row?.id}`
      );

      const glList = vendorRecon?.data?.data?.data?.map((item) => ({
        code: item?.supplierCode,
        name: item?.supplierName
      }));

      setTableHeader(`Supplier List - (${row?.accountNo}) ${row?.accName}`);
      setGlList(glList);
      setShowGLModal(true);
    }
  };

  const actionIcons = [
    {
      icon: <MdArrowOutward color="white" size={16} />,
      handler: handleLedgerNavigation,
      bgColor: 'btn-success',
      tooltip: 'Ledger',
      // componentCode: AccountingComponentCode.Update,
      isShow: ({ original: item = {} }) => item?.isParent?.toUpperCase() === 'C'
    },
    {
      icon: <MdFilterNone color="var(--btn-secondary-text)" size={16} />,
      handler: handleReconGLMapList,
      bgColor: 'btn-secondary',
      tooltip: 'Recon List',
      // componentCode: AccountingComponentCode.Update,
      isShow: ({ original: item = {} }) =>
        item?.reconGlForName?.toLowerCase() === 'vendor' ||
        item?.reconGlForName?.toLowerCase() === 'customer'
    }
  ];

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={CHART_OF_ACC_TXT}
        motherMenu={CONFIG_TITLE_TXT}
      />

      <div className="card">
        <CommonCardHeader
          title={CHART_OF_ACC_TXT}
          enableExport
          disabledAdd
          disabledFilter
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
                    showColFilter={true}
                    showColVisibilitySetting
                    isRowVirtualized
                    autoFillWidth
                    isHeaderSticky
                    isLoading={ChartDataLoading}
                    onFilteredDataChange={handleFilteredDataChange}
                    canPaginate={false}
                    rowClassName={(original) => {
                      const c = [];
                      if (original?.isReconGL) c.push('fst-italic');
                      if (original?.isParent?.toLowerCase() === 'p')
                        c.push('fw-bold');
                      return c.join(' ');
                    }}
                    actionIcons={actionIcons}
                    {...(comeBackIdentity
                      ? {
                          highlightValue: comeBackIdentity,
                          highlightKey: 'id'
                        }
                      : null)}
                    // not working as the rows are virtualized
                  />
                </Suspense>
              </div>
            </div>
          </div>
        </div>

        <Modal
          show={showGLModal}
          onHide={() => setShowGLModal(false)}
          size="lg"
          centered
          backdrop="static">
          {tableHeader && (
            <Modal.Header closeButton>
              <Modal.Title>{tableHeader}</Modal.Title>
            </Modal.Header>
          )}

          <Modal.Body>
            <Table
              bordered
              hover
              size="sm"
              className="primary-table-bordered table-bordered table-hover">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Code</th>
                  <th>Name</th>
                </tr>
              </thead>

              <tbody>
                {glList?.length > 0 ? (
                  glList.map((item, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{item?.code}</td>
                      <td>{item?.name}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="text-center">
                      No data found.
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Modal.Body>

          {/* <Modal.Footer>
            <Button variant="primary" onClick={() => setShowGLModal(false)}>
              Close
            </Button>
          </Modal.Footer> */}
        </Modal>
      </div>
    </Fragment>
  );
}

export default ChartOfAccounting;
