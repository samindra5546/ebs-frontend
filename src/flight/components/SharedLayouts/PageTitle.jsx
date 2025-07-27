import { Helmet } from 'react-helmet-async';
import { IoMdArrowRoundBack } from 'react-icons/io';
import { useNavigate } from 'react-router-dom';

const PageTitle = ({
  motherMenu,
  activeMenu,
  subMenus = [],
  isBack,
  isBackCallback = null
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

  return (
    <>
      <Helmet>
        <title>{headerTitle} - Firsttrip - Admin</title>
      </Helmet>
      <div className="row page-titles mx-0">
        <div className="d-flex justify-content-between align-items-center">
          <ol className="breadcrumb">
            <li className="breadcrumb-item active">
              {motherMenu}
              {/* <Link to={`/${path[path.length - 1]}`}>{motherMenu}</Link> */}
            </li>
            <li className="breadcrumb-item  ">
              {/* <Link to={`/${path[path.length - 1]}`}>{activeMenu}</Link> */}
              {activeMenu}
            </li>
            {!!subMenus?.length &&
              subMenus?.map((menu, i) => (
                <li key={i + 1} className="breadcrumb-item">
                  {menu}
                </li>
              ))}
          </ol>
          <div
            className="d-flex align-items-center text-primary"
            style={{ gap: '8px', fontSize: '20px', cursor: 'pointer' }}
            onClick={handleNavigateBack}>
            {(!!isBack || !!isBackCallback) && (
              <>
                <IoMdArrowRoundBack style={{ fontSize: '26px' }} />
                <span>Back</span>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default PageTitle;
