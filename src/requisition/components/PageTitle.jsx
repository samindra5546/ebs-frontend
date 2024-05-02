import React from 'react';
import { Helmet } from 'react-helmet-async';
import { IoMdArrowRoundBack } from 'react-icons/io';
import { BsFiletypePdf } from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';
import CommonTooltip from '../../accounting/components/common/CommonTooltip';

const PageTitle = ({
  motherMenu,
  activeMenu,
  subMenus = [],
  isBack = false,
  isPdf = false,
  downloadPdf
}) => {
  const navigate = useNavigate();
  let headerTitle = `${activeMenu} - ${motherMenu}`;

  if (subMenus?.length) {
    subMenus?.reverse()?.forEach((menu) => {
      headerTitle = `${menu} - ${headerTitle}`;
    });
  }

  return (
    <>
      <Helmet>
        <title>{headerTitle} - FirstTrip - Admin</title>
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
                <li key={i} className="breadcrumb-item">
                  {menu}
                </li>
              ))}
          </ol>

          <div className="d-flex gap-3">
            {isPdf && (
              <CommonTooltip text={'PDF'}>
                <BsFiletypePdf
                  className="text-primary cursor-pointer"
                  style={{ fontSize: '26px', cursor: 'pointer' }}
                  onClick={() => downloadPdf()}
                />
              </CommonTooltip>
            )}

            {isBack && (
              <CommonTooltip text={'Back'}>
                <IoMdArrowRoundBack
                  className="text-primary cursor-pointer"
                  style={{ fontSize: '26px', cursor: 'pointer' }}
                  onClick={() => navigate(-1)}
                />
              </CommonTooltip>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default PageTitle;
