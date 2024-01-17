import React, { useEffect, useState } from 'react';
import { TOUR_BASE_URL } from '../../tour/tour-api/tourApi';
import { VISA_BASE_URL } from '../../visa/visa-api/visaApi';
import { HOTEL_BASE_URL } from '../../hotel/api/hotelApi';

export const ModuleContext = React.createContext({
  baseURL: ''
});

const ModuleContextProvider = ({ children, module }) => {
  const [baseURL, setBaseUrl] = useState('');
  const handleChangeBaseUrl = (url) => {
    setBaseUrl(url);
  };

  const moduleCtxValue = {
    baseURL: baseURL
  };

  useEffect(() => {
    if (!module) return;

    switch (module) {
      case 'tour':
        handleChangeBaseUrl(TOUR_BASE_URL);
        break;
      case 'visa':
        handleChangeBaseUrl(VISA_BASE_URL);
        break;
      case 'hotel':
        handleChangeBaseUrl(HOTEL_BASE_URL);
        break;

      default:
        break;
    }
  }, [module]);

  return (
    <ModuleContext.Provider value={moduleCtxValue}>
      {children}
    </ModuleContext.Provider>
  );
};

ModuleContext.Consumer;

export default ModuleContextProvider;

