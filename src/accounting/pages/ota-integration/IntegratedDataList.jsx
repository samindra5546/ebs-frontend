import React, { Suspense, useCallback, useMemo, useState } from 'react';
import { searchValueInColumn } from '../../utils/commonFunc';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import CustomTreeTable from '../../components/common/CustomTreeTable';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

//test import
import { sampleData, sampleData2, sampleData3 } from './testData';

const IntegratedDataList = () => {
  const [searchLayout, setSearchLayout] = useState(false);

  const tableData = useMemo(() => sampleData, [sampleData]);

  const filterByColumn = useCallback((row, _columnId, filterValue) => {
    return searchValueInColumn(row?.original, _columnId, filterValue);
  }, []);

  // const {
  //   data
  //   // isLoading: ChartDataLoading,
  //   // isError,
  //   // error,
  //   // refetch
  // } = useGET(API.ALL_INTEGRATED_DATA);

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
        // filterFn: filterByColumn
      },
      // {
      //   header: 'GL Code',
      //   accessorKey: 'accountNo',
      //   filterFn: filterByColumn
      // },
      // {
      //   header: 'GL Type',
      //   accessorKey: 'accTypeName',
      //   enableColumnFilter: true,
      //   filterFn: filterByColumn
      // },
      // {
      //   header: 'Currency',
      //   accessorKey: 'currencyCode',
      //   enableColumnFilter: true,
      //   filterFn: filterByColumn
      // },
      // {
      //   header: 'Parent GL Code',
      //   accessorKey: 'accParent',
      //   filterFn: filterByColumn
      // },
      // {
      //   accessorKey: 'accStatus',
      //   enableColumnFilter: true,
      //   filterFn: filterByColumn,
      //   header: 'Status',
      //   cell: (info) => {
      //     let value = info.getValue();
      //     if (value) {
      //       return '🟢 Active';
      //     } else {
      //       return '🔴 In Active';
      //     }
      //   }
      // },
      // {
      //   header: 'Action',
      //   cell: ({ row }) => (
      //     <TreeTableActions
      //       showAction={row?.original?.accParent}
      //       actionIcons={actionIcons}
      //       data={row?.original}
      //     />
      //   )
      // }
    ],
    []
  );

  // const layer0Columns = [
  //   { header: 'ID', accessorKey: 'id' },
  //   {
  //     header: 'Name',
  //     accessorKey: 'name',
  //     cell: (info) => info.getValue() ?? 'N/A'
  //   }
  // ];

  // const layer1Columns = [
  //   { header: 'Operation Name', accessorKey: 'operationName' },
  //   {
  //     header: 'Voucher Name',
  //     accessorKey: 'voucherName',
  //     cell: (info) => info.getValue() ?? 'N/A'
  //   }
  // ];

  // const layer2Columns = [
  //   { header: 'Voucher Name', accessorKey: 'voucherName' },
  //   {
  //     header: 'Operation Name',
  //     accessorKey: 'operationName',
  //     cell: (info) => info.getValue() ?? 'N/A'
  //   }
  // ];

  // const getLayer = (node) => {
  //   if (node?.children) return 1;
  //   if (node?.chartOfAccountTrees) return 2;
  //   // Add more checks for deeper layers if needed
  //   return 0; // Default to layer 0
  // };

  // const selectColumns = (node) => {
  //   console.log(node);
  //   const layer = getLayer(node);
  //   switch (layer) {
  //     case 1:
  //       console.log(1);
  //       return layer1Columns;
  //     case 2:
  //       console.log(2);
  //       return layer2Columns;
  //     default:
  //       console.log(0);
  //       return layer0Columns;
  //   }
  // };

  return (
    <>
      <PageTitle
        activeMenu={BREADCRUMB_TEXT?.otaIntegration.ALL_IN_ONE}
        motherMenu={BREADCRUMB_TEXT?.otaIntegration.INTEGRATION_TITLE_TXT}
      />

      <CommonCardHeader
        title={BREADCRUMB_TEXT?.otaIntegration.ALL_IN_ONE_LIST}
        // enableExport
        disabledAdd
        // handleExport={handleExport}
        // excelIsLoading={isLoading}
        setSearchLayout={setSearchLayout}
        searchlayout={searchLayout}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              <Suspense fallback>
                <CustomTreeTable
                  columns={columns}
                  data={tableData}
                  showColumnFilters={searchLayout}
                />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default IntegratedDataList;

