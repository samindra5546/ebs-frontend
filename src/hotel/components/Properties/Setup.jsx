import React, { useState } from 'react';
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';
import GeneralSetup from './GeneralSetup';
import { RoomSetup } from './RoomSetup';
import { PhotoSetup } from './PhotoSetup';
import { DashboardComp, FacilitiesSetupComp } from '.';
import { PolicySetup } from './PolicySetup';

const Setup = () => {
  const [activeTab, setActiveTab] = useState('general');
  return (
    <div>
      <div className="d-flex justify-content-between align-items-center">
        <h2>Inter Continental Dhaka</h2>
      </div>
      <Tabs
        activeKey={activeTab}
        defaultActiveKey={activeTab}
        id="hotel-property"
        onSelect={(k) => setActiveTab(k)}
        className="mb-3 custom-tab-1 custom-tab-primary"
        color="secondary">
        <Tab eventKey="dashboard" title="Dashboard">
          <DashboardComp />
        </Tab>
        <Tab eventKey="general" title="General">
          <div className="card">
            <div className="card-body">
              <GeneralSetup />
            </div>
          </div>
        </Tab>
        <Tab eventKey="facilities" title="Facilities">
          <FacilitiesSetupComp />
        </Tab>
        <Tab eventKey="rooms" title="Rooms">
          <RoomSetup />
        </Tab>
        <Tab eventKey="photos" title="Photos">
          <PhotoSetup />
        </Tab>
        <Tab eventKey="policies" title="Policies">
          <PolicySetup />
        </Tab>
      </Tabs>
    </div>
  );
};

export default Setup;
