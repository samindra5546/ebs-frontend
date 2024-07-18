import React from 'react';
import { ON_PRODUCTION } from '../../../constants/envVariables';
import DevelopmentErrorMessage from '../../components/ErrorComponents/DevelopmentErrorMessage';
import ProductionErrorMessage from '../../components/ErrorComponents/ProductionErrorMessage';

const ErrorComponent = () => {
  return ON_PRODUCTION ? (
    <ProductionErrorMessage />
  ) : (
    <DevelopmentErrorMessage />
  );
};

export default ErrorComponent;
