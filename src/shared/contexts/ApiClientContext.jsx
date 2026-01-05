import React, { useContext, useMemo } from 'react';
import tourBackEnd from '../../tour/tour-api/tourAxiosInstance';
import visaBackEnd from '../../visa/visa-api/visaAxiosInstance';
import hotelBackEnd from '../../hotel/api/hotelAxiosInstance';
import { createAxiosInstance } from '../api/AxiosInstance';

export const ApiClientContext = React.createContext({
  axiosInstance: createAxiosInstance()
});

const ApiProvider = ({ children, module }) => {
    const axiosInstance = useMemo(() => {
      return module === 'tour'
        ? tourBackEnd
        : module === 'visa'
          ? visaBackEnd
          : hotelBackEnd;
    }, [module]);

  return (
    <ApiClientContext.Provider value={{axiosInstance : axiosInstance}}>
      {children}
    </ApiClientContext.Provider>
  );
};
export const useApiContext = () => {
  const context = useContext(ApiClientContext);
  if (!context) {
    throw new Error('Api Context must be used within an ApiProvider');
  }
  return context;
};

export default ApiProvider;
