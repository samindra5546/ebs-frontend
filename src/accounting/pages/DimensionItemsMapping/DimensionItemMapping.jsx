import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import DimensionBreakdownTable from '@accounting/components/common/DimensionBreakdownTable';

import { API } from '@accounting/api/endpoints';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useGET from '@accounting/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// Every node in this tree - roots included - is a dimension item, so the root
// level goes into its own dimension column instead of a separate label column.
const getMappingLabel = (row) =>
  row?.code ? `${row?.name} (${row?.code})` : row?.name;

const DimensionItemMapping = () => {
  const { CONFIG_TITLE_TXT, DIM_ITEM_MAP_TXT } = BREADCRUMB_TEXT.config;

  const { CompanyDimensionItemsMapping } = API;

  const navigate = useNavigate();

  const { hasViewPermission, hasAddPermission, hasUpdatePermission } =
    useAccessPermission();

  // No manual refresh control on this page (the filter is disabled, and
  // accountingQueryClient's refetchOnMount reloads the saved mapping whenever
  // the user comes back from the modify screen), so `refetch` is not taken.
  const { data: mappingResponse, isLoading } = useGET(
    CompanyDimensionItemsMapping,
    null,
    hasViewPermission
  );

  const mappingTree = useMemo(
    () => mappingResponse?.data ?? [],
    [mappingResponse]
  );

  // One PATCH replaces the whole mapping, so create and update are the same
  // action - either permission is enough to reach the modify screen.
  const canEditMapping = hasAddPermission || hasUpdatePermission;

  return (
    <>
      <AccPageTitle
        activeMenu={DIM_ITEM_MAP_TXT}
        motherMenu={CONFIG_TITLE_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={DIM_ITEM_MAP_TXT}
              handleAdd={() => navigate('modify')}
              disabledFilter
              disabledAdd={!canEditMapping}
            />

            <div className="card-body">
              {hasViewPermission ? (
                <DimensionBreakdownTable
                  data={mappingTree}
                  isLoading={isLoading}
                  includeRootInDimensions
                  getLabel={getMappingLabel}
                  defaultAllExpanded
                  emptyMessage="No dimension item mapping found"
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DimensionItemMapping;
