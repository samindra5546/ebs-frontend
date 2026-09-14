import { Helmet } from 'react-helmet-async';
import { IoMdArrowRoundBack } from 'react-icons/io';
import { useNavigate } from 'react-router-dom';

const AccPageTitle = ({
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
        <title>{headerTitle} - USB-Matrix</title>
      </Helmet>
      <div className="row page-titles mx-0">
        <div className="d-flex justify-content-between align-items-center">
          <ol className="breadcrumb">
            {/* No inline colour: _ui-breadcrumb.scss owns this via
                --breadcrumb-active-text, themed per light/dark. The inline
                var(--on-secondary) that used to sit here only looked right
                while that token was undefined (an invalid var() on an
                inherited property falls back to `inherit`); once it was
                defined it resolved to white on the white page-titles bar. */}
            <li className="breadcrumb-item active">
              {motherMenu}
              {/* <Link to={`/${path[path.length - 1]}`}>{motherMenu}</Link> */}
            </li>
            <li className="breadcrumb-item">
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
          <div>
            {(!!isBack || !!isBackCallback) && (
              <IoMdArrowRoundBack
                className="text-secondary"
                size={26}
                style={{ cursor: 'pointer' }}
                onClick={handleNavigateBack}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AccPageTitle;

