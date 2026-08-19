import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';

import { API } from '@accounting/api/endpoints';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useGET from '@accounting/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

import DimensionItemMappingForm from './DimensionItemMappingForm';

const MAPPING_LIST_ROUTE = '/dimension-item-mapping';

const DimensionItemMappingModify = () => {
  const { CONFIG_TITLE_TXT, DIM_ITEM_MAP_TXT, DIM_ITEM_MAP_MODIFY } =
    BREADCRUMB_TEXT.config;

  const { CompanyDimensionItemsMapping } = API;

  const navigate = useNavigate();

  const { hasViewPermission, hasAddPermission, hasUpdatePermission } =
    useAccessPermission();

  // One PATCH replaces the whole mapping, so create and update are the same
  // action - either permission is enough to use this screen.
  const canEditMapping = hasAddPermission || hasUpdatePermission;

  // Fetched here rather than handed over in router state, so a deep link or a
  // refresh still prefills. Same query key as the list, so arriving from there
  // is served from cache.
  const { data: mappingResponse, isLoading } = useGET(
    CompanyDimensionItemsMapping,
    null,
    hasViewPermission
  );

  const mappingTree = useMemo(
    () => mappingResponse?.data ?? [],
    [mappingResponse]
  );

  // accountingQueryClient runs refetchOnMount, so the list reloads the saved
  // mapping on its own once we land back on it.
  const goBack = () => navigate(MAPPING_LIST_ROUTE);

  return (
    <>
      <AccPageTitle
        motherMenu={CONFIG_TITLE_TXT}
        activeMenu={DIM_ITEM_MAP_TXT}
        subMenus={[DIM_ITEM_MAP_MODIFY]}
        isBack
        isBackCallback={goBack}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={DIM_ITEM_MAP_MODIFY}
              disabledFilter
              disabledAdd
            />

            <div className="card-body">
              {hasViewPermission && canEditMapping ? (
                <DimensionItemMappingForm
                  existingTree={mappingTree}
                  isTreeLoading={isLoading}
                  onSaved={goBack}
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

export default DimensionItemMappingModify;
