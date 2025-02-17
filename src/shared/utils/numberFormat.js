const defaultOptions = { method: 'ceil', format: 'en-IN', fractionDigits: 2 };

export const numberFormat = (value, options = {}) => {
  const opt = { ...defaultOptions, ...options };
  const v = typeof value != 'number' ? Number(value) : value;

  if (opt.method === 'NA') {
    return v?.toLocaleString(opt.format, {
      minimumFractionDigits: opt.fractionDigits,
      maximumFractionDigits: opt?.maxFractionDigits
    });
  }

  return Math[opt.method](v)?.toLocaleString(opt.format, {
    minimumFractionDigits: opt.fractionDigits,
    maximumFractionDigits: opt?.maxFractionDigits
  });
};

/**
 * Formats a given amount using the `numberFormat` function.
 *
 * @param {number} amount - The amount to format.
 * @returns {string | null} The formatted amount as a string, or `null` if the input is falsy.
 */
export function formatAmount(amount) {
  if (!amount) return null;

  return numberFormat(amount, {
    method: 'NA',
    fractionDigits: 0,
    maxFractionDigits: 2
  });
}

