/**
 * @typedef {Object} PaymentValues
 * @property {Number} packageCostPrice - Total package cost price
 * @property {Number} currentMarkup - Current markup
 * @property {Number} discount - Discount applicable
 * @property {Number} defaultMarkup - Default markup
 */

/**
 * @typedef {Object} InputReturnValue
 * @property {Number} packageCostPrice - package cost price
 * @property {Number} currentMarkup - current markup
 * @property {Number} defaultMarkup - default markup
 * @property {Number} discount - discount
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
 * @param {('markup' | 'discount')} params.operationType - determines if the operation is a markup or discount
 * @param {Number} params.mainValue - the value to perform operation on
 * @param {Number} params.operationValue - the value to use when performing operation
 */
function markupOrDiscountCalculator(params) {
  if (params.valueType === 1) {
    if (params.operationType === 'markup') {
      return params.mainValue + params.operationValue;
    } else {
      return params.mainValue - params.operationValue;
    }
  } else {
    if (params.operationType === 'markup') {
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
 * @param {Object} params.data.packageCostPrice - Total package cost price
 * @param {Object} params.data.packagePriceAfterBothMarkups - Package sales price after applying either the defaultMarkup or the currentMarkup
 * @param {Object} params.data.discount - Discount applicable
 * @param {*} params.getValues - the react hook form getValues method
 * @param {*} params.setValue - the react hook form setValue method
 */
function handleDiscountChange(params) {
  const { getValues, setValue } = params;

  const { packageCostPrice, packagePriceAfterBothMarkups, discount } =
    params.data || {};

  // Setting the package price after applying discount
  const totalPackageSalesPriceAfterDiscount = discount
    ? markupOrDiscountCalculator({
        mainValue: packagePriceAfterBothMarkups,
        operationValue: discount,
        operationType: 'discount',
        valueType: parseInt(getValues('discountType'))
      })
    : packagePriceAfterBothMarkups;

  setValue(
    'totalPackageSalesPriceAfterDiscount',
    maxTwoDigitsAfterDecimal(totalPackageSalesPriceAfterDiscount)
  );

  const totalPaid = getValues('totalPaid');

  const totalDue = totalPaid
    ? totalPackageSalesPriceAfterDiscount - totalPaid
    : totalPackageSalesPriceAfterDiscount;

  // Setting the total due
  setValue('totalDue', maxTwoDigitsAfterDecimal(totalDue));

  // Setting the gross margin
  setValue(
    'grossMargin',
    maxTwoDigitsAfterDecimal(
      totalPackageSalesPriceAfterDiscount - packageCostPrice
    )
  );

  // if (totalPackageSalesPriceAfterDiscount < 0) {
  //   if (!showNegativeSalesPriceWarning) {
  //     setShowNegativeSalesPriceWarning(true);
  //   }
  // } else {
  //   if (showNegativeSalesPriceWarning) {
  //     setShowNegativeSalesPriceWarning(false);
  //   }
  // }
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
    discount
  } = params.data || {};

  // Setting the package price after current markup
  const packagePriceAfterCurrentMarkup = markupOrDiscountCalculator({
    mainValue: packageCostPrice,
    operationValue: currentMarkup,
    operationType: 'markup',
    valueType: parseInt(getValues('currentMarkupType'))
  });

  // If current markup exists, then only apply current markup to package price
  const packagePriceAfterBothMarkups = currentMarkup
    ? packagePriceAfterCurrentMarkup
    : packagePriceAfterDefaultMarkup;
  setValue(
    'totalPackageSalesPrice',
    maxTwoDigitsAfterDecimal(packagePriceAfterBothMarkups)
  );

  handleDiscountChange({
    data: {
      discount,
      packageCostPrice,
      packagePriceAfterBothMarkups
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
    const { packageCostPrice, currentMarkup, discount, defaultMarkup } =
      inputValueAccessor({
        getValues,
        names: [
          'packageCostPrice',
          'currentMarkup',
          'discount',
          'defaultMarkup'
        ]
      });
    data = {
      packageCostPrice,
      defaultMarkup,
      currentMarkup,
      discount
    };
  } else {
    data = params?.data;
  }

  const { packageCostPrice, defaultMarkup, currentMarkup, discount } =
    data || {};

  if (packageCostPrice && packageCostPrice > 0) {
    // Setting the package price after default markup
    const packagePriceAfterDefaultMarkup = markupOrDiscountCalculator({
      mainValue: packageCostPrice,
      operationValue: defaultMarkup,
      operationType: 'markup',
      valueType: parseInt(getValues('defaultMarkupType'))
    });
    console.log(
      '🚀 ~ handleTotalPackageCostPriceChange ~ packagePriceAfterDefaultMarkup:',
      packagePriceAfterDefaultMarkup
    );

    setValue(
      'packagePriceAfterDefaultMarkup',
      maxTwoDigitsAfterDecimal(packagePriceAfterDefaultMarkup)
    );

    handleCurrentMarkupChange({
      data: {
        currentMarkup,
        discount,
        packageCostPrice,
        packagePriceAfterDefaultMarkup
      },
      getValues,
      setValue
    });
  } else {
    setValue('packagePriceAfterDefaultMarkup', '');
    setValue('totalPackageSalesPrice', '');
    setValue('totalPackageSalesPriceAfterDiscount', '');
    setValue('totalDue', '');
    setValue('grossMargin', '');
  }
}

export function maxTwoDigitsAfterDecimal(number) {
  return number
    ? // numberFormat(number, {
      //     method: 'NA',
      //     maxFractionDigits: 2
      //   })
      number?.toFixed(2)
    : '';
}

