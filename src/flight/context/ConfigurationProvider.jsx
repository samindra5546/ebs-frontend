import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import React from 'react';

const ConfigurationContext = React.createContext();

const ConfigurationProvider = ({ children }) => {
  const {
    data: configuration = {
      ImageConfiguration: {
        TopAirlineImageUrlWidth: '240',
        TopAirlineImageUrlHeight: '88',
        BannerImageUrlWidth: '662',
        BannerImageUrlHeight: '200',
        PaymentMethodImageUrlWidth: '40',
        PaymentMethodImageUrlHeight: '40',
        HeroBannerImageUrlWidthForWeb: '1920',
        HeroBannerImageUrlHeightForWeb: '456',
        HeroBannerImageUrlWidthForMobile: '1920',
        HeroBannerImageUrlHeightForMobile: '456',
        HeroBannerAdsUrlWidth: '622',
        HeroBannerAdsUrlHeight: '200',
        B2CServiceIconUrlImageUrlWidth: '622',
        B2CServiceIconUrlImageUrlHeight: '200',
        B2CServiceBackgroundUrlImageUrlWidth: '622',
        B2CServiceBackgroundUrlImageUrlHeight: '200',
        HotDealImageWidth: '160',
        HotDealImageWidthHeight: '160',
        CompanyImageWidth: '622',
        CompanyImageWidthHeight: '200',
        SpecialOfferImageWidth: '294',
        SpecialOfferImageHeight: '180',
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
