import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import React from 'react';

const ConfigurationContext = React.createContext();

const ConfigurationProvider = ({ children }) => {
  const {
    data: configuration = {
      ImageConfiguration: {
        TopAirlineImageUrlWidth: '250',
        TopAirlineImageUrlHeight: '100',
        BannerImageUrlWidth: '650',
        BannerImageUrlHeight: '200',
        PaymentMethodImageUrlWidth: '50',
        PaymentMethodImageUrlHeight: '50',
        HeroBannerImageUrlWidthForWeb: '2000',
        HeroBannerImageUrlHeightForWeb: '500',
        HeroBannerImageUrlWidthForMobile: '2000',
        HeroBannerImageUrlHeightForMobile: '500',
        HeroBannerAdsUrlWidth: '650',
        HeroBannerAdsUrlHeight: '200',
        B2CServiceIconUrlImageUrlWidth: '50',
        B2CServiceIconUrlImageUrlHeight: '50',
        B2CServiceBackgroundUrlImageUrlWidth: '80',
        B2CServiceBackgroundUrlImageUrlHeight: '80',
        HotDealImageWidth: '300',
        HotDealImageWidthHeight: '200',
        CompanyImageWidth: '650',
        CompanyImageWidthHeight: '200',
        SpecialOfferImageWidth: '300',
        SpecialOfferImageHeight: '200',
        HolidayPackageImageWidth: '650',
        HolidayPackageImageHeight: '200'
      }
    }
  } = useQuery(
    ['configuration'],
    async () => {
      const { data } = await axios('/configuration.json');
      return data;
    },
    {
      retry: false,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false
    }
  );

  return (
    <ConfigurationContext.Provider value={configuration}>
      {children}
    </ConfigurationContext.Provider>
  );
};

export const useConfigurationContext = () =>
  React.useContext(ConfigurationContext);

export default ConfigurationProvider;
