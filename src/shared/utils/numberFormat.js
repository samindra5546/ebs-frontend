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

