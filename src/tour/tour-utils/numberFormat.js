const defaultOptions = { method: 'ceil', format: 'en-IN', fractionDigits: 2 };

export const numberFormat = (value, options = {}) => {
  console.log({ value: value, type: typeof value });
  const opt = { ...defaultOptions, ...options };
  const v = typeof value != 'number' ? Number(value) : value;

  return Math[opt.method](v)?.toLocaleString(opt.format, {
    minimumFractionDigits: opt.fractionDigits
  });
};

