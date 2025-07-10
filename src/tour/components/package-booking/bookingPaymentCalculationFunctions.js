/**
 * @typedef {Object} PaymentValues
 * @property {Number} packageCostPrice - Total package cost price
 * @property {Number} currentMarkup - Current markup
 * @property {Number} discount - Discount applicable
 * @property {Number} defaultMarkup - Default markup
 * @property {Number} convenienceFee - Convenience Fee
 */

import {
  isNumber,
  maxTwoDigitsAfterDecimal
} from '../../tour-utils/helperUtils';

/**
 * @typedef {Object} InputReturnValue
 * @property {Number} packageCostPrice - package cost price
 * @property {Number} currentMarkup - current markup
 * @property {Number} defaultMarkup - default markup
 * @property {Number} discount - discount
 * @property {Number} convenienceFee - Convenience Fee
 */

/**
 * @param {Object} params
 * @param {('packageCostPrice' | 'currentMarkup' | 'discount' | 'defaultMarkup')[]} params.names - names of the inputs that we require value of
 * @param {*} params.getValues - the react hook form getValues method
 * @returns {InputReturnValue}
 */
function inputValueAccessor(params) {
  return params.names?.reduce((accumulator, currentValue) => {
    return {
      ...accumulator,
      [currentValue]: parseFloat(params.getValues(currentValue))
    };
  }, {});
}

/**
 * @param {Object} params
 * @param {(1 | 2)} params.valueType - determines if the value is amount (1) or percentage (2)
 * @param {('markup' | 'discount' | 'convenienceFee')} params.operationType - determines if the operation is a markup or discount
 * @param {Number} params.mainValue - the value to perform operation on
 * @param {Number} params.operationValue - the value to use when performing operation
 */
function calculatePriceAdjustment(params) {
  if (params.valueType === 1) {
    if (params.operationType === 'markup' || params.operationType === 'convenienceFee') {
      return params.mainValue + params.operationValue;
    } else {
      return params.mainValue - params.operationValue;
    }
  } else {
    if (params.operationType === 'markup' || params.operationType === 'convenienceFee') {
      return (
        params.mainValue + params.mainValue * (params.operationValue / 100)
      );
    } else {
      return (
        params.mainValue - params.mainValue * (params.operationValue / 100)
      );
    }
  }
}

/**
 * @param {Object} params
 * @param {Object} params.data
 * @param {Object} params.data.totalPackageSalesPriceAfterDiscount - Total package cost After discount
 * @param {Object} params.data.convenienceFee - Package's convenience fee
 * @param {*} params.getValues - the react hook form getValues method
 * @param {*} params.setValue - the react hook form setValue method
 */
function handleConvenienceFeeChange(params) {
  const { getValues, setValue } = params;
  const { totalPackageSalesPriceAfterDiscount, convenienceFee } =
    params.data || {};

  //Adding Convenience Fee here.
  const totalPackageSalesPriceAfterConvenienceFee = isNumber(convenienceFee)
    ? calculatePriceAdjustment({
      mainValue: totalPackageSalesPriceAfterDiscount,
      operationValue: convenienceFee,
      operationType: 'convenienceFee',
      valueType: parseInt(getValues('convenienceFeeType'))
    })
    : totalPackageSalesPriceAfterDiscount;

  setValue(
    'grandTotal',
    maxTwoDigitsAfterDecimal({
      number: totalPackageSalesPriceAfterConvenienceFee
    })
  );

  const totalPaid = getValues('totalPaid');

  //Setting total Due
  const totalDue = isNumber(totalPaid)
    ? totalPackageSalesPriceAfterConvenienceFee - totalPaid
    : totalPackageSalesPriceAfterConvenienceFee;

  // Setting the total due
  setValue('totalDue', maxTwoDigitsAfterDecimal({ number: totalDue }));
}

/**
 * @param {Object} params
 * @param {Object} params.data
 * @param {Object} params.data.packageCostPrice - Total package cost price
 * @param {Object} params.data.packagePriceAfterBothMarkups - Package sales price after applying either the defaultMarkup or the currentMarkup
 * @param {Object} params.data.discount - Discount applicable
 * @param {*} params.getValues - the react hook form getValues method
 * @param {*} params.setValue - the react hook form setValue method
 */
function handleDiscountChange(params) {
  const { getValues, setValue } = params;

  const { packageCostPrice, packagePriceAfterBothMarkups, discount, convenienceFee } =
    params.data || {};

  // Setting the package price after applying discount
  const totalPackageSalesPriceAfterDiscount = isNumber(discount)
    ? calculatePriceAdjustment({
      mainValue: packagePriceAfterBothMarkups,
      operationValue: discount,
      operationType: 'discount',
      valueType: parseInt(getValues('discountType'))
    })
    : packagePriceAfterBothMarkups;

  //setting Package Sales price after discount
  setValue('totalPackageSalesPriceAfterDiscount', maxTwoDigitsAfterDecimal({
    number: totalPackageSalesPriceAfterDiscount
  }))
  // Setting the gross margin
  setValue(
    'grossMargin',
    maxTwoDigitsAfterDecimal({
      number: totalPackageSalesPriceAfterDiscount - packageCostPrice
    })
  );

  //setting grand total & total Due
  handleConvenienceFeeChange({
    data: {
      totalPackageSalesPriceAfterDiscount, convenienceFee
    },
    getValues,
    setValue
  })
}

/**
 * @param {Object} params
 * @param {Object} params.data
 * @param {Object} params.data.packageCostPrice - Total package cost price
 * @param {Object} params.data.currentMarkup - Current markup
 * @param {Object} params.data.packagePriceAfterDefaultMarkup - Package sales price after applying the default markup
 * @param {Object} params.data.discount - Discount applicable
 * @param {*} params.getValues - the react hook form getValues method
 * @param {*} params.setValue - the react hook form setValue method
 */
function handleCurrentMarkupChange(params) {
  const { getValues, setValue } = params;

  const {
    packageCostPrice,
    currentMarkup,
    packagePriceAfterDefaultMarkup,
    discount,
    convenienceFee
  } = params.data || {};


  // Setting the package price after current markup
  const packagePriceAfterCurrentMarkup = calculatePriceAdjustment({
    mainValue: packageCostPrice,
    operationValue: currentMarkup,
    operationType: 'markup',
    valueType: parseInt(getValues('currentMarkupType'))
  });

  // If current markup exists, then only apply current markup to package price
  const packagePriceAfterBothMarkups = isNumber(currentMarkup)
    ? packagePriceAfterCurrentMarkup
    : packagePriceAfterDefaultMarkup;
  setValue(
    'totalPackageSalesPrice',
    maxTwoDigitsAfterDecimal({ number: packagePriceAfterBothMarkups })
  );

  handleDiscountChange({
    data: {
      discount,
      packageCostPrice,
      packagePriceAfterBothMarkups,
      convenienceFee
    },
    getValues,
    setValue
  });
}

/**
 * @param {Object} params
 * @param {('input' | 'api')} params.source - indicates which source to take data from
 * @param {PaymentValues} [params.data] - if params.source is 'api', then this will contain the data from the api, otherwise undefined
 * @param {*} params.getValues - the react hook form getValues method
 * @param {*} params.setValue - the react hook form setValue method
 */
export function handleTotalPackageCostPriceChange(params) {
  const { getValues, setValue } = params;

  /**
   * @type {PaymentValues}
   */
  let data = {};

  if (params.source === 'input') {
    const { packageCostPrice, currentMarkup, discount, defaultMarkup, convenienceFee } =
      inputValueAccessor({
        getValues,
        names: [
          'packageCostPrice',
          'currentMarkup',
          'discount',
          'defaultMarkup',
          'convenienceFee'
        ]
      });
    data = {
      packageCostPrice,
      defaultMarkup,
      currentMarkup,
      discount,
      convenienceFee
    };
  } else {
    data = params?.data;
  }

  const { packageCostPrice, defaultMarkup, currentMarkup, discount, convenienceFee } =
    data || {};

  if (packageCostPrice && packageCostPrice > 0) {
    // Setting the package price after default markup
    const packagePriceAfterDefaultMarkup = calculatePriceAdjustment({
      mainValue: packageCostPrice,
      operationValue: defaultMarkup,
      operationType: 'markup',
      valueType: parseInt(getValues('defaultMarkupType'))
    });

    setValue(
      'packagePriceAfterDefaultMarkup',
      maxTwoDigitsAfterDecimal({ number: packagePriceAfterDefaultMarkup })
    );

    handleCurrentMarkupChange({
      data: {
        currentMarkup,
        discount,
        packageCostPrice,
        packagePriceAfterDefaultMarkup,
        convenienceFee
      },
      getValues,
      setValue
    });
  } else {
    setValue('packagePriceAfterDefaultMarkup', '');
    setValue('totalPackageSalesPrice', '');
    setValue('grandTotal', '');
    setValue('totalDue', '');
    setValue('grossMargin', '');
  }
}

