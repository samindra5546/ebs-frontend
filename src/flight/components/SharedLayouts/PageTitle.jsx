import { useNavigate } from 'react-router-dom';
import OdooControlPanel from '../../../accounting/components/common/OdooControlPanel';

// Same public props as before (`motherMenu`, `activeMenu`, `subMenus`,
// `isBack`, `isBackCallback`), re-implemented on top of the redesign's single
// control panel so flight/asset-management call sites keep compiling
// untouched. Kept as its own component (rather than re-exporting
// AccPageTitle) because the two live in different module trees and are
// imported independently across ~213 files.
const PageTitle = ({
  motherMenu,
  activeMenu,
  subMenus = [],
  isBack,
  isBackCallback = null,
  primaryAction,
  actions,
  search,
  pager,
  views,
  children
}) => {
  const navigate = useNavigate();
  let headerTitle = `${activeMenu} - ${motherMenu}`;

  if (subMenus?.length) {
    subMenus?.toReversed()?.forEach((menu) => {
      headerTitle = `${menu} - ${headerTitle}`;
    });
  }

  const handleNavigateBack = () => {
    if (isBackCallback) {
      isBackCallback();
    } else {
      navigate(-1);
    }
  };

  const hasBack = !!isBack || !!isBackCallback;

  // Crumbs are LABELS ONLY. `motherMenu` / `activeMenu` / `subMenus` are plain
  // strings that carry no route, so there is no destination to navigate to.
  // Omitting `onClick` makes OdooControlPanel render them as plain text (its
  // `!isLast && crumb.onClick` branch), which is the original pre-redesign
  // behaviour. Wiring them to `navigate(-1)` made every non-last crumb a
  // history-back button, which ejected deep-linked users to about:blank.
  // Back navigation stays where it always was: the `isBack` arrow below.
  const breadcrumb = [
    { label: motherMenu },
    { label: activeMenu },
    ...(subMenus ?? []).map((menu) => ({ label: menu }))
  ];

  return (
    <OdooControlPanel
      documentTitle={`${headerTitle} - USB-Matrix`}
      breadcrumb={breadcrumb}
      onBack={hasBack ? handleNavigateBack : undefined}
      primaryAction={primaryAction}
      actions={actions}
      search={search}
      pager={pager}
      views={views}>
      {children}
    </OdooControlPanel>
  );
};

export default PageTitle;
