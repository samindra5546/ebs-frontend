import React from 'react';
import AccPageTitle from '../../components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { Row, Col } from 'react-bootstrap';

const DimensionSetup = () => {
  const { CONFIG_TITLE_TXT, DIM_TXT } = BREADCRUMB_TEXT.config;

  return (
    <>
      <AccPageTitle
        activeMenu={DIM_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={DIM_TXT}
      />

      <div className="card">This is the table</div>
    </>
  );
};

export default DimensionSetup;
