import React, { useEffect, useLayoutEffect, useState } from 'react';
import { TOUR_BASE_URL } from '../../tour/tour-api/tourApi';
import { VISA_BASE_URL } from '../../visa/visa-api/visaApi';
import { HOTEL_BASE_URL } from '../../hotel/api/hotelApi';
import { createAxiosInstance } from '../api/AxiosInstance';

export const ModuleContext = React.createContext({
  baseURL: '',
  server: undefined
});

const ModuleContextProvider = ({ children, module }) => {
  const [server, setServer] = useState({
    baseURL: '',
    server: undefined
  });

  const handleChangeBaseUrl = (url) => {
    setServer({
      baseURL: url,
      server: createAxiosInstance(url)
    });
  };

  useLayoutEffect(() => {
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
    <ModuleContext.Provider value={server}>{children}</ModuleContext.Provider>
  );
};

ModuleContext.Consumer;

export default ModuleContextProvider;
