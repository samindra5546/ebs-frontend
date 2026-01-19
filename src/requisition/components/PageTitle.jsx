import React, { useState } from 'react';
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
  const [showInSinglePage, setShowInSinglePage] = useState('yes');

  if (subMenus?.length) {
    subMenus?.reverse()?.forEach((menu) => {
      headerTitle = `${menu} - ${headerTitle}`;
    });
  }

  return (
    <>
      <Helmet>
        <title>{headerTitle} - US-Bangla Airlines - Admin</title>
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
              <>
                <div className="d-flex justify-content-between gap-2">
                  <select
                    className="form-select"
                    id="is-all-content-in-single-page"
                    name="is-all-content-in-single-page"
                    onChange={(e) => setShowInSinglePage(e?.target?.value)}
                    value={showInSinglePage}
                    // disabled
                  >
                    <option value={'yes'}>One report per page</option>
                    <option value={'no'}>Multiple report per page</option>
                  </select>
                </div>

                <CommonTooltip text={'PDF'}>
                  <BsFiletypePdf
                    className="text-primary cursor-pointer"
                    style={{ fontSize: '28px', cursor: 'pointer' }}
                    onClick={() => downloadPdf(showInSinglePage)}
                  />
                </CommonTooltip>
              </>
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
