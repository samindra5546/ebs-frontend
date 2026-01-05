import React from 'react';
import { AppCardTitle } from './CardTitle';

export const AppCardHeader = ({ children, className, title, isRequired }) => {
  return (
    <div className={'card-header' + (className ? ' ' + className : '')}>
      <AppCardTitle text={title} isRequired={isRequired} />
      {children}
    </div>
  );
};

/**
 * Use as:
 * <AppCardHeader /> if there is no item to show on the right side
 * <AppCardHeader></AppCardHeader> and pass children if there is anything to show on the right side
 */

