import { useMemo } from 'react';

import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import Loading from '@accounting/components/common/Loading';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

import ReleaseCard from './ReleaseCard';
import { sortByNewest } from './releaseHelpers';
import releaseSample from './releaseSample.json';

/**
 * TEMPORARY (endpoint not built yet): render the committed sample payload
 * instead of calling GetReleasedVersions, so the page can be reviewed before
 * the backend exists.
 *
 * REVERT when the endpoint is live: set this to false, then delete the flag,
 * the `releaseSample` import and releaseSample.json. Nothing else changes -
 * the request below is already wired and its params are correct.
 *
 * This is the same shape of stand-in that was just removed from
 * FinancialReportPreview after outliving its purpose. While it is on the query
 * is disabled, so nothing hits the network; once the flag is false the JSON
 * tree-shakes out of the production bundle. It will not remove itself though -
 * it needs deleting, not just switching off.
 */
const USE_SAMPLE_DATA = true;

const { CONFIG_TITLE_TXT, RELEASED_VERSIONS_TXT } = BREADCRUMB_TEXT.config;

/**
 * Released Versions - the deployed release history, newest first.
 *
 * Read-only by design: the feed is repository tags and their release notes,
 * authored in GitLab, so there is nothing to create or edit here.
 */
const ReleasedVersions = () => {
  const { hasViewPermission } = useAccessPermission();

  // isFetching, not isLoading: React Query v4 keeps isLoading true forever on
  // a disabled query with nothing cached, which would strand the page in a
  // spinner for a user without view permission.
  const { data, isFetching, isError, error } = useGET(
    API.GetReleasedVersions,
    null,
    // Not requested at all while the sample stands in for it.
    hasViewPermission && !USE_SAMPLE_DATA
  );

  // Sorted here rather than trusting the API's order - see sortByNewest.
  const releases = useMemo(
    () => sortByNewest(USE_SAMPLE_DATA ? releaseSample : (data?.data ?? [])),
    [data]
  );

  if (!hasViewPermission) {
    return (
      <>
        <AccPageTitle
          activeMenu={RELEASED_VERSIONS_TXT}
          motherMenu={CONFIG_TITLE_TXT}
          pageContent={RELEASED_VERSIONS_TXT}
        />
        <UnauthorizedError />
      </>
    );
  }

  return (
    <>
      <AccPageTitle
        activeMenu={RELEASED_VERSIONS_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={RELEASED_VERSIONS_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              {isFetching && <Loading />}

              {!isFetching && isError && (
                <div className="text-center text-danger py-5">
                  {error?.message || 'Could not load the release history.'}
                </div>
              )}

              {!isFetching && !isError && releases.length === 0 && (
                <div className="text-center text-muted py-5">
                  No released versions have been published yet.
                </div>
              )}

              {!isFetching &&
                !isError &&
                releases.map((tag, index) => (
                  <ReleaseCard
                    // `name` is the tag and is unique per repository; the index
                    // is only a fallback for a malformed row.
                    key={tag?.name ?? tag?.target ?? index}
                    tag={tag}
                    isLatest={index === 0}
                  />
                ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReleasedVersions;
