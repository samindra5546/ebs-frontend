import React from 'react';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import IntegratedDataView from './IntegratedDataView';
import TableNoDataFound from '../../components/common/TableNoDataFound';
import AccTableLoaderSkeleton from '../../components/common/AccTableComponents/AccTableLoaderSkeleton';

//test import
// import { sampleData, sampleData2, sampleData3 } from './testData';

const IntegratedDataList = () => {
  // const [searchLayout, setSearchLayout] = useState(false);

  const {
    data,
    isLoading
    // isError,
    // error,
    // refetch
  } = useGET(API.ALL_INTEGRATED_DATA);

  return (
    <>
      <PageTitle
        activeMenu={BREADCRUMB_TEXT?.otaIntegration.ALL_IN_ONE}
        motherMenu={BREADCRUMB_TEXT?.otaIntegration.INTEGRATION_TITLE_TXT}
      />

      <CommonCardHeader
        title={BREADCRUMB_TEXT?.otaIntegration.ALL_IN_ONE_LIST}
        disabledAdd
        disabledFilter
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              {isLoading ? (
                <table className="table">
                  <AccTableLoaderSkeleton />
                </table>
              ) : data?.data?.length > 0 ? (
                <IntegratedDataView data={data?.data ?? []} />
              ) : (
                <table className="table">
                  <tbody>
                    <TableNoDataFound />
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default IntegratedDataList;

