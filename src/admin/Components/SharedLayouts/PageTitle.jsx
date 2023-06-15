import React from "react";
import { Helmet } from "react-helmet-async";

const PageTitle = ({ motherMenu, activeMenu, pageContent }) => {
  return (
    <>
      <Helmet>
        <title>
          {activeMenu} - {motherMenu} - FirstTrip - Admin
        </title>
        <link rel="canonical" href="https://www.tacobell.com/" />
      </Helmet>
      <div className="row page-titles mx-0">
        <ol className="breadcrumb">
          <li className="breadcrumb-item active">
            {motherMenu}
            {/* <Link to={`/${path[path.length - 1]}`}>{motherMenu}</Link> */}
          </li>
          <li className="breadcrumb-item  ">
            {/* <Link to={`/${path[path.length - 1]}`}>{activeMenu}</Link> */}
            {activeMenu}
          </li>
        </ol>
      </div>
    </>
  );
};

export default PageTitle;
