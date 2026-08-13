export const HALF_COL = 'col-12 col-lg-6';
export const FIELD_COL = 'col-12 col-sm-6';

// The three Currency & Branch switches share one row - FIELD_COL's half-width
// would push the third onto a line of its own.
export const SWITCH_COL = 'col-12 col-sm-4';

export const CURRENCY_LOCKED_PREFIX = 'base currency';

export const IDENTITY_FIELDS = [
  {
    label: 'Company Name',
    name: 'name',
    placeholder: 'Enter company name',
    required: true
  },
  {
    label: 'Company Short Code',
    name: 'code',
    placeholder: 'Enter short code',
    required: true
  }
];

export const ADDRESS_TEXT_FIELDS = [
  {
    label: 'District',
    name: 'district',
    placeholder: 'District',
    required: true
  },
  { label: 'Division', name: 'division', placeholder: 'Division' }
];

export const LOGO_FORMATS = ['png', 'jpg', 'jpeg', 'webp'];
export const FAVICON_FORMATS = ['png', 'jpg', 'jpeg', 'webp', 'ico'];

export const IMAGE_UPLOAD_FIELDS = [
  {
    label: 'Logo',
    name: 'logo',
    formats: LOGO_FORMATS,
    maxSizeInMb: 5,
    recommendedSize: '420 × 140 px'
  },
  {
    label: 'Favicon',
    name: 'favicon',
    formats: FAVICON_FORMATS,
    maxSizeInMb: 1,
    recommendedSize: '32 × 32 px'
  }
];

export const CONTACT_FIELDS = [
  { label: 'Phone', name: 'phone', placeholder: 'Enter phone' },
  { label: 'Mobile', name: 'mobile', placeholder: 'Enter mobile' },
  { label: 'Email', name: 'email', placeholder: 'Enter email' },
  { label: 'Website', name: 'website', placeholder: 'https://www.company.com' },
  { label: 'TAX ID', name: 'taxId', placeholder: 'Enter TAX ID' },
  {
    label: 'VAT Registration No',
    name: 'vatRegistrationNo',
    placeholder: 'Enter VAT registration no'
  }
];

export const TEXT_FIELD_MAP = {
  Name: 'name',
  Code: 'code',
  Address: 'address',
  District: 'district',
  Division: 'division',
  Country: 'country',
  TaxId: 'taxId',
  VatRegistrationNo: 'vatRegistrationNo',
  Phone: 'phone',
  Mobile: 'mobile',
  Email: 'email',
  Website: 'website'
};

export const DEFAULT_VALUES = {
  name: '',
  code: '',
  logo: null,
  favicon: null,
  address: '',
  district: '',
  division: '',
  country: '',
  taxId: '',
  vatRegistrationNo: '',
  phone: '',
  mobile: '',
  email: '',
  website: '',
  isMultiCurrency: false,
  isMultiBranch: false,
  hasIATARate: false,
  baseCurrencyCode: '',
  reportingCurrencies: []
};
