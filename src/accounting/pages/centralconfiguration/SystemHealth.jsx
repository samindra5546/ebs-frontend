// --- third-party packages ---
import { useEffect, useState } from 'react';
import { MdViewAgenda, MdViewList } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @accounting module ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import SetupProgressCard from '@accounting/systemSetup/components/SetupProgressCard';
import { stepAnchorId } from '@accounting/systemSetup/components/setupStatusMeta';
import SetupStepCard from '@accounting/systemSetup/components/SetupStepCard';
import SetupStepTable from '@accounting/systemSetup/components/SetupStepTable';
import { useSystemSetupStatus } from '@accounting/systemSetup/SystemSetupStatusProvider';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';

const { CONFIG_TITLE_TXT } = BREADCRUMB_TEXT.config;

const VIEW = { DETAILS: 'details', SUMMARY: 'summary' };

// System Health: whether the configuration a transaction needs is in place.
// Everything on this page - which steps, their order, rules, instructions -
// comes from src/accounting/systemSetup/systemSetupConfig.js.
const SystemHealth = () => {
  const navigate = useNavigate();
  const { isActionValidForUser } = useUserContext();
  const {
    config,
    steps,
    summary,
    isLedgerInUse,
    isResolved,
    isFetching,
    isStatusError,
    lastSettledAt,
    refresh
  } = useSystemSetupStatus();

  const [view, setView] = useState(
    config.statusPage.defaultView === VIEW.SUMMARY ? VIEW.SUMMARY : VIEW.DETAILS
  );

  // The shared model can be minutes old; this page always shows a fresh one.
  useEffect(() => {
    void refresh();
  }, []);

  // Same check AuthorizedOutlet applies, so a button never leads to the
  // Unauthorized page. Takes a step or a strict blocker - both carry
  // `primaryRoute`.
  const canOpenStep = (target) =>
    Boolean(target?.primaryRoute) &&
    isActionValidForUser(`/${target.primaryRoute}`);

  const openStep = (target) => navigate(`/${target.primaryRoute}`);

  const selectStep = (step) =>
    document
      .getElementById(stepAnchorId(step.key))
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const views = [
    {
      key: VIEW.DETAILS,
      label: 'Detailed view',
      icon: <MdViewAgenda size="1.15em" />,
      isActive: view === VIEW.DETAILS,
      onClick: () => setView(VIEW.DETAILS)
    },
    {
      key: VIEW.SUMMARY,
      label: 'Summary view',
      icon: <MdViewList size="1.15em" />,
      isActive: view === VIEW.SUMMARY,
      onClick: () => setView(VIEW.SUMMARY)
    }
  ];

  return (
    <>
      <AccPageTitle
        motherMenu={CONFIG_TITLE_TXT}
        activeMenu={config.statusPage.title}
        views={views}
      />

      <div data-testid="system-health">
        <SetupProgressCard
          steps={steps}
          summary={summary}
          isResolved={isResolved}
          isFetching={isFetching}
          isStatusError={isStatusError}
          isLedgerInUse={isLedgerInUse}
          lastSettledAt={lastSettledAt}
          onRefresh={refresh}
          onSelectStep={selectStep}
          onOpenStep={openStep}
          canOpenStep={canOpenStep}
        />

        {view === VIEW.SUMMARY ? (
          <SetupStepTable
            steps={steps}
            canOpenStep={canOpenStep}
            onOpenStep={openStep}
          />
        ) : (
          steps.map((step) => (
            <SetupStepCard
              key={step.key}
              step={step}
              canOpenStep={canOpenStep}
              onOpenStep={openStep}
            />
          ))
        )}
      </div>
    </>
  );
};

export default SystemHealth;
