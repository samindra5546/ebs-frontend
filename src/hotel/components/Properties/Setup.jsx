import React, { useState } from 'react';
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';
import GeneralSetup from './GeneralSetup';
import { RoomSetup } from './RoomSetup';
import { PhotoSetup } from './PhotoSetup';
import { DashboardComp, FacilitiesSetupComp } from '.';
import { CustomAdvanceSelect } from '../../../shared/hook-form-components';
import { useForm } from 'react-hook-form';
import { PolicySetup } from './PolicySetup';
import { useGetQuery } from '../../../shared/api/Mutations';

const Setup = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [isEditMode, setIsEditMode] = useState(false);
  const [properties, setProperties] = useState([]);

  const defaultValues = {
    hotelName: properties[0]
  };

  const { data } = useGetQuery(['propertiesData'], '/property/dropdown', {
    onSuccess: (res) => {
      setProperties(res);
    }
  });

  const {
    handleSubmit,
    setValue,
    control,
    getValues,
    reset,
    trigger,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    defaultValues
  });

  const handlePropertyChange = (value, action, handler) => {
    setIsEditMode(false);

    if (action.action === 'create') {
      setProperties((prevState) => [...prevState, value]);
    }
    handler(value);
  };

  const hotelName = watch('hotelName');
  return (
    <div>
      <div className="row">
        <div className="col-lg-4 p-2 mb-2" style={{ height: '80px' }}>
          <CustomAdvanceSelect
            control={control}
            name="hotelName"
            defaultValue={properties[0]}
            options={properties}
            onChange={handlePropertyChange}
            customStyles={{ padding: 5, fontWeight: 'bold', fontSize: 20 }}
            hideLabel
            isCreatable
          />
          {/* {isEditMode ? (
          ) : (
            <div
              className="d-flex align-items-center justify-content-between border gap-2 ps-2 border-2 border-primary rounded"
              onClick={() => setIsEditMode(true)}>
              <h3 className="fs-3 fw-bold m-0">{hotelName?.label}</h3>
              <div className="bg-primary-light h-100 p-2 d-flex justify-content-center align-items-center">
                <i className="material-icons text-light fs-2 fw-bold">search</i>
              </div>
            </div>
          )} */}
        </div>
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
              <GeneralSetup property={hotelName} />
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

