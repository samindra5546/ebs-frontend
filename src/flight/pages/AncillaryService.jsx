import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import { convertToTitleCase } from '../../utilities/helperUtils';
import { validateAmount, validateNumber } from '../../utilities/validationUtils';
import SupplierAncillaryFields from '../components/AncillaryConfigFields.jsx/SupplierAncillaryFields';
import TravelAncillaryFields from '../components/AncillaryConfigFields.jsx/TravelAncillaryFields';
import TripAddAncillaryFields from '../components/AncillaryConfigFields.jsx/TripAddAncillaryFields';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import useFlightUpdate from '../hooks/useFlightUpdate';

const AncillaryService = () => {
  const inputFormRef = useRef(null);
  const [ancillaryServiceConfigurationId, setAncillaryServiceConfigurationId] =
    useState(null);
  const { ImageConfiguration = {} } = useConfigurationContext();
  const { page, size, searchParam } = useUrlPagination();

  const SUPPLIER_ADDONS_ANCILLARY_TYPE = 1;
  const TRAVEL_INSURANCE__ANCILLARY_TYPE = 2;
  const NOTIFICATION_ANCILLARY_TYPE = 3;
  const MOBILE_CATEGORY_ANCILLARY_TYPE = 4;

  const TravelInsuranceImageUrlWidth =
    ImageConfiguration?.TravelInsuranceImageUrlWidth;
  const TravelInsuranceImageUrlHeight =
    ImageConfiguration?.TravelInsuranceImageUrlHeight;

  const {
    data: ancillaryConfigurationData = {},
    isLoading: isAncillaryConfigurationDataLoading,
    refetch
  } = useQuery([
    `/api/AncillaryConfiguration/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}`
  ]);

  //getting ancillary types
  const { data: { data: allAncillaryTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAncillaryServiceTypes'
  ]);

  //getting suppliers
  const { data: { data: allCommonSuppliers = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCommonSuppliers'
  ]);

  const { data: { data: insuranceTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForInsuranceType'
  ]);

  // get all common supplier
  const { data: { data: suppliers = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForSuppliers'
  ]);

  //POST Add travel insurance
  const {
    isLoading: isAddAncillaryServiceLoading,
    mutate: addAncillaryServiceMutation
  } = useFlightCreate({
    endpoint: '/api/AncillaryConfiguration/Add',
    isMultiPart: true,
    onSuccess: () => {
      reset();
      refetch();
    }
  });

  const {
    isLoading: isAncillaryServiceUpdateLoading,
    mutate: updateAncillaryServiceMutation
  } = useFlightUpdate({
    endpoint: '/api/AncillaryConfiguration/Update',
    isMultiPart: true,
    onSuccess: () => {
      setAncillaryServiceConfigurationId(null);
      refetch();
      reset();
    }
  });

  const { mutate: deleteMutation } = useFlightDelete({
    endpoint: '/api/AncillaryConfiguration/Delete',
    onSuccess: () => {
      refetch();
    }
  });

  const { data: { data: singleData = {} } = {} } = useQuery(
    [`/api/AncillaryConfiguration/Get/${ancillaryServiceConfigurationId}`],
    {
      enabled: !!ancillaryServiceConfigurationId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setAncillaryServiceConfigurationId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // common required schema 
  const required = ({ schema, name }) => schema.required(`${name} is required`);

  // helper for conditional field based on ancillaryServiceTypeId
  const whenAncillaryType = (typeIds, schema, name) =>
    yup.mixed().when('ancillaryServiceTypeId', {
      is: (value) => Array.isArray(typeIds) ? typeIds.includes(value) : value === typeIds,
      then: (s) => (name ? required({ schema: schema || s, name }) : (schema || s).required()),
      otherwise: (s) => (schema || s).notRequired()
    });

  const ancillaryServiceConfigSchema = yup.object().shape({
    ancillaryServiceTypeId: yup
      .number()
      .typeError('Ancillary service type is required.')
      .required('Ancillary Service Type is required.'),
    ancillaryServiceCoverageTypeId: yup
      .number()
      .typeError('Ancillary coverage type is required.')
      .required('Ancillary coverage type is required.'),
    commonSupplierId: yup
      .number()
      .typeError('Common supplier is required.')
      .required('Common supplier is required.'),
    // supplier-addons
    code: whenAncillaryType(
      [SUPPLIER_ADDONS_ANCILLARY_TYPE],
      yup.string().max(50, 'Code should not be more than 50 characters'),
      // .matches(/^[a-zA-Z0-9]+$/, 'Code should not contain special characters')
      'Code'
    ),
    amount: whenAncillaryType(
      SUPPLIER_ADDONS_ANCILLARY_TYPE,
      validateAmount(),
      'Amount'
    ),
    shortDescription: whenAncillaryType(
      SUPPLIER_ADDONS_ANCILLARY_TYPE,
      yup
        .string()
        .max(500, 'Short Description should not be more than 500 characters'),
      'Short Description'
    ),
    fullDescription: whenAncillaryType(
      SUPPLIER_ADDONS_ANCILLARY_TYPE,
      yup
        .string()
        .max(1000, 'Full Description should not be more than 1000 characters'),
      'Full Description'
    ),
    // travel-insurance
    productModel: whenAncillaryType(
      TRAVEL_INSURANCE__ANCILLARY_TYPE,
      yup
        .string()
        .max(200, "Product Model length can't be greater than 200 Characters"),
      'Product Model'
    ),
    flightTypeId: whenAncillaryType(
      TRAVEL_INSURANCE__ANCILLARY_TYPE,
      validateNumber(),
      'Flight Type'
    ),
    // trip-add
    Currency: whenAncillaryType(
      [NOTIFICATION_ANCILLARY_TYPE, MOBILE_CATEGORY_ANCILLARY_TYPE],
      yup.number(),
      'Currency'
    ),
    conversionRate: whenAncillaryType(
      [NOTIFICATION_ANCILLARY_TYPE, MOBILE_CATEGORY_ANCILLARY_TYPE],
      validateAmount(),
      'Conversion Rate'
    ),
    purchasePriceForeign: whenAncillaryType(
      [NOTIFICATION_ANCILLARY_TYPE, MOBILE_CATEGORY_ANCILLARY_TYPE],
      validateAmount(),
      'Purchase Price Foreign'
    ),
    sellingPriceForeign: whenAncillaryType(
      [NOTIFICATION_ANCILLARY_TYPE, MOBILE_CATEGORY_ANCILLARY_TYPE],
      validateAmount(),
      'Selling Price Foreign'
    ),
    bundledPurchasePriceForeign: whenAncillaryType(
      [NOTIFICATION_ANCILLARY_TYPE, MOBILE_CATEGORY_ANCILLARY_TYPE],
      validateAmount(),
      'Bundled Purchase Price Foreign'
    ),
    bundledSellingPriceForeign: whenAncillaryType(
      [NOTIFICATION_ANCILLARY_TYPE, MOBILE_CATEGORY_ANCILLARY_TYPE],
      validateAmount(),
      'Bundled Selling Price Foreign'
    ),
    bundledPurchasePriceBDT: whenAncillaryType(
      [NOTIFICATION_ANCILLARY_TYPE, MOBILE_CATEGORY_ANCILLARY_TYPE],
      validateAmount(),
      'Bundle Purchase Price BDT'
    ),
    bundledSellingPriceBDT: whenAncillaryType(
      [NOTIFICATION_ANCILLARY_TYPE, MOBILE_CATEGORY_ANCILLARY_TYPE],
      validateAmount(),
      'Bundle Selling Price BDT'
    ),
    // shared
    name: whenAncillaryType(
      [
        TRAVEL_INSURANCE__ANCILLARY_TYPE,
        NOTIFICATION_ANCILLARY_TYPE,
        MOBILE_CATEGORY_ANCILLARY_TYPE
      ],
      yup.string().trim(),
      'Name'
    ),
    purchasePriceBDT: whenAncillaryType(
      [
        NOTIFICATION_ANCILLARY_TYPE,
        MOBILE_CATEGORY_ANCILLARY_TYPE,
        TRAVEL_INSURANCE__ANCILLARY_TYPE
      ],
      validateAmount(),
      'Purchase Price BDT'
    ),
    sellingPriceBDT: whenAncillaryType(
      [
        NOTIFICATION_ANCILLARY_TYPE,
        MOBILE_CATEGORY_ANCILLARY_TYPE,
        TRAVEL_INSURANCE__ANCILLARY_TYPE
      ],
      validateAmount(),
      'Selling Price BDT'
    )
  });

  //Travel Insurance create schema
  const travelInsurance_schema = yup
    .object()
    .shape({
      productModel: yup
        .string()
        .trim()
        .max(200, "Product Model length can't be greater than 200 Characters")
        .required('Product Model is required'),
      commonSupplierId: yup
        .number()
        .typeError('Common Supplier is required')
        .required('Common Supplier is required'),
      flightTypeId: yup
        .number()
        .typeError('Fligth Type is required')
        .required('Fligth Type is required'),
      purchasePrice: yup.string().trim().required('Purchase Price is required'),
      sellingPrice: yup.string().trim().required('Selling Price is required'),
      insuranceType: validateNumber().required('Insurance Type is required'),
      imageUrl: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Image is required');
        } else {
          return yup.string().trim().required('Image is required');
        }
      }),
      mobileImageUrl: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Mobile Image is required');
        } else {
          return yup.string().trim().required('Mobile Image is required');
        }
      })
    })
    .required();

  //Travel Insurance update schema
  const travelInsurance_update_schema = yup
    .object()
    .shape({
      name: yup.string().trim().required('Travel Insurance name is required'),
      productModel: yup
        .string()
        .trim()
        .max(200, "Product Model length can't be greater than 200 Characters")
        .required('Product Model is required'),
      commonSupplierId: yup
        .number()
        .typeError('Common Supplier is required')
        .required('Common Supplier is required'),
      flightTypeId: yup
        .number()
        .typeError('Fligth Type is required')
        .required('Fligth Type is required'),
      purchasePrice: yup.string().trim().required('Purchase Price is required'),
      sellingPrice: yup.string().trim().required('Selling Price is required'),
      insuranceType: validateNumber().required('Insurance Type is required'),
      imageUrl: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Mobile Image is required');
        } else {
          return yup.string().trim().notRequired();
        }
      }),
      mobileImageUrl: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Mobile Image is required');
        } else {
          return yup.string().trim().notRequired();
        }
      })
    })
    .required();

  // hook form
  const { handleSubmit, setValue, setFocus, control, reset, watch, formState : { errors } } =
    useForm({
      mode: 'onChange',
      resolver: yupResolver(
        ancillaryServiceConfigSchema),
      // resolver: yupResolver(
      //   ancillaryServiceConfigurationId ? travelInsurance_update_schema : travelInsurance_schema
      // ),
      defaultValues: {
        currency: 1,
        imageUrl: null,
        mobileImageUrl: null,
        bundledPurchasePriceBDT: 0,
        bundledSellingPriceBDT: 0,
        purchasePriceBDT: 0,
        sellingPriceBDT: 0,
        IsForeignCurrency: true
      },
      values: {
        currency: 1,
        isBundledPrice: false
      }
    });

    console.log("Errors: ", errors);
    

  const onSubmit = (data) => {
    console.log('data: ', data);

    const payload = {
      ...(selectedAncillaryTypeId === SUPPLIER_ADDONS_ANCILLARY_TYPE
        ? {
          ...data,
            purchasePriceBDT: data?.amount,
            sellingPriceBDT: data?.amount
          }
        : data),
      webImageUrl:
        typeof data.webImageUrl === 'object' ? data.webImageUrl : null,
      mobileImageUrl:
        typeof data.mobileImageUrl === 'object' ? data.mobileImageUrl : null
    };

    console.log('payload', payload);

    if (ancillaryServiceConfigurationId) {
      payload.id = ancillaryServiceConfigurationId;
      updateAncillaryServiceMutation(payload);
    } else {
      addAncillaryServiceMutation(payload);
    }
  };

  const setFormValues = (data) => {
    reset();
    console.log('data< ', data);

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    travelAncillaryFormInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });
    // setValue('mobileImageUrl', data['mobileImageFileName'] || null);
    // setValue('webImageUrl', data['webImageFileName'] || null);

    supplierAncillaryFormInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    TripAddAncillaryFormInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });
    setValue('mobileImageUrl', data['mobileImageFileName'] || null);
    setValue('webImageUrl', data['webImageFileName'] || null);

    setValue('amount', data['purchasePriceBDT']);
    setValue('amount', data['sellingPriceBDT']);

    setFocus('airlineId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 100
    });
  };

  const handleFormReset = () => {
    reset();
    setAncillaryServiceConfigurationId(null);
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    handleFormReset();
  };

  // other depended api-calling
  const selectedAncillaryTypeId = useWatch({
    control,
    name: 'ancillaryServiceTypeId'
  });

  const isForeignCurrencyEnabled = watch('isForeignCurrency');
  const conversionRate = watch('conversionRate');
  const purchasePriceForeign = watch('purchasePriceForeign');
  const sellingPriceForeign = watch('sellingPriceForeign');
  const bundledPurchasePriceForeign = watch('bundledPurchasePriceForeign');
  const bundledSellingPriceForeign = watch('bundledSellingPriceForeign');

  //getting ancillary coverage types
  const { data: { data: allAncillaryCoverageTypes = [] } = {} } = useQuery(
    [
      `/api/CommonDropdown/DropdownForAncillaryServiceCoverageTypes?Id=${selectedAncillaryTypeId}`
    ],
    {
      enabled: !!selectedAncillaryTypeId
    }
  );

  const formInputs = [
    {
      name: 'ancillaryServiceTypeId',
      label: 'Ancillary Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: allAncillaryTypes
      }
    },
    {
      name: 'ancillaryServiceCoverageTypeId',
      label: 'Coverage Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: allAncillaryCoverageTypes
      }
    },
    {
      name: 'commonSupplierId',
      label: 'Common Supplier',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: allCommonSuppliers
      }
    },
    {
      name: 'isActive',
      label: 'Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    }
  ];

  const travelAncillaryFormInputs = [
    {
      name: 'name',
      label: 'Name',
      required: true
    },
    {
      name: 'productModel',
      label: 'Product Model',
      required: true
    },
    {
      name: 'purchasePriceBDT',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'sellingPriceBDT',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'webImageUrl',
      label: 'Web Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        width: TravelInsuranceImageUrlWidth,
        height: TravelInsuranceImageUrlHeight,
        aspectRatio:
          TravelInsuranceImageUrlWidth / TravelInsuranceImageUrlHeight,
        recommendation: `(Recommended size: Width: ${TravelInsuranceImageUrlWidth}px X Height: ${TravelInsuranceImageUrlHeight}px)`
      }
    },
    {
      name: 'mobileImageUrl',
      label: 'Mobile Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        width: TravelInsuranceImageUrlWidth,
        height: TravelInsuranceImageUrlHeight,
        aspectRatio:
          TravelInsuranceImageUrlWidth / TravelInsuranceImageUrlHeight,
        recommendation: `(Recommended size: Width: ${TravelInsuranceImageUrlWidth}px X Height: ${TravelInsuranceImageUrlHeight}px)`
      }
    },
    {
      name: 'flightTypeId',
      label: 'Flight Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: [
          { id: 1, name: 'Domestic' },
          { id: 2, name: 'International' }
        ]
      }
    }
  ];

  const supplierAncillaryFormInputs = [
    {
      name: 'code',
      required: true
    },
    {
      name: 'amount',
      label: 'Amount',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'shortDescription',
      label: 'Short Description',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 3
      }
    },
    {
      name: 'fullDescription',
      label: 'Full Description',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 3
      }
    }
  ];

  const TripAddAncillaryFormInputs = [
    {
      name: 'webImageUrl',
      label: 'Web Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        width: TravelInsuranceImageUrlWidth,
        height: TravelInsuranceImageUrlHeight,
        aspectRatio:
          TravelInsuranceImageUrlWidth / TravelInsuranceImageUrlHeight,
        recommendation: `(Recommended size: Width: ${TravelInsuranceImageUrlWidth}px X Height: ${TravelInsuranceImageUrlHeight}px)`
      }
    },
    {
      name: 'mobileImageUrl',
      label: 'Mobile Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        width: TravelInsuranceImageUrlWidth,
        height: TravelInsuranceImageUrlHeight,
        aspectRatio:
          TravelInsuranceImageUrlWidth / TravelInsuranceImageUrlHeight,
        recommendation: `(Recommended size: Width: ${TravelInsuranceImageUrlWidth}px X Height: ${TravelInsuranceImageUrlHeight}px)`
      }
    },
    {
      name: 'name',
      label: 'Name',
      required: true
    },
    {
      name: 'isForeignCurrency',
      label: 'Foreign Currency',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Enabled',
        inactiveText: 'Disabled'
      }
    },
    {
      name: 'currency',
      label: 'Currency',
      controller: ReactSelectInputController,
      inputProps: {
        readOnly: !isForeignCurrencyEnabled,
        options: [{ id: 1, name: 'USD' }]
      }
    },
    {
      name: 'conversionRate',
      required: true,
      inputProps: {
        readOnly: !isForeignCurrencyEnabled,
        type: 'number'
      }
    },
    {
      name: 'purchasePriceForeign',
      label: `Purchase Price${isForeignCurrencyEnabled ? ' USD' : ''}`,
      required: true,
      inputProps: {
        placeholder: `Enter Purchase Price in${isForeignCurrencyEnabled ? ' USD' : ''}`,
        readOnly: !isForeignCurrencyEnabled,
        type: 'number'
      }
    },
    {
      name: 'purchasePriceBDT',
      required: true,
      inputProps: {
        placeholder: '',
        readOnly: true,
        type: 'number'
      }
    },
    {
      name: 'sellingPriceForeign',
      label: `Selling Price${isForeignCurrencyEnabled ? ' USD' : ''}`,
      required: true,
      inputProps: {
        placeholder: `Enter Selling Price in${isForeignCurrencyEnabled ? ' USD' : ''}`,
        readOnly: !isForeignCurrencyEnabled,
        type: 'number'
      }
    },
    {
      name: 'sellingPriceBDT',
      required: true,
      inputProps: {
        placeholder: '',
        readOnly: true,
        type: 'number'
      }
    },
    {
      name: 'bundledPurchasePriceForeign',
      label: `Bundled Purchase Price${isForeignCurrencyEnabled ? ' USD' : ''}`,
      required: true,
      inputProps: {
        placeholder: `Enter Bundled Purchase Price in${isForeignCurrencyEnabled ? ' USD' : ''}`,
        readOnly: !isForeignCurrencyEnabled,
        type: 'number'
      }
    },
    {
      name: 'bundledPurchasePriceBDT',
      required: true,
      inputProps: {
        placeholder: '',
        readOnly: true,
        type: 'number'
      }
    },
    {
      name: 'bundledSellingPriceForeign',
      label: `Bundled Selling Price${isForeignCurrencyEnabled ? ' USD' : ''}`,
      required: true,
      inputProps: {
        placeholder: `Enter Bundled Selling Price in${isForeignCurrencyEnabled ? ' USD' : ''}`,
        readOnly: !isForeignCurrencyEnabled,
        type: 'number'
      }
    },
    {
      name: 'bundledSellingPriceBDT',
      required: true,
      inputProps: {
        placeholder: '',
        readOnly: true,
        type: 'number'
      }
    }
  ];

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'ancillaryServiceTypeName',
      headerName: 'Service Type'
    },
    {
      field: 'ancillaryServiceCoverageTypeName',
      headerName: 'Insurance Type',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'name'
    },
    {
      field: 'code'
    },
    {
      field: 'commonSupplierName',
      headerName: 'Common Supplier',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'flightTypeName',
      headerName: 'Flight Type'
    },
    {
      field: 'webImageFileName',
      headerName: 'Web Image',
      renderCell: ({ value }) =>
        value ? (
          <img
            height={50}
            src={value}
            alt={value}
            className="text-wrap word-break"
          />
        ) : null
    },
    {
      field: 'mobileImageFileName',
      headerName: 'Mobile Image',
      renderCell: ({ value }) =>
        value ? (
          <img
            height={50}
            src={value}
            alt={value}
            className="text-wrap word-break"
          />
        ) : null
    },
    {
      field: 'productModel',
      renderCell: ({ value }) => (
        <p title={value?.toString() || ''}>
          {`${value?.toString()?.length > 50 ? `${value?.slice(0, 50)}...` : value || ''}`}
        </p>
      )
    },
    {
      field: 'currencyName'
    },
    {
      field: 'PurchasePriceBDT'
    },
    {
      field: 'sellingPriceBDT'
    },
    {
      field: 'purchasePriceForeign'
    },
    {
      field: 'sellingPriceForeign'
    },
    {
      field: 'bundledPurchasePriceBDT'
    },
    {
      field: 'bundledPurchasePriceForeign'
    },
    {
      field: 'bundledSellingPriceBDT'
    },
    {
      field: 'bundledSellingPriceForeign'
    },
    {
      field: 'shortDescription'
    },
    {
      field: 'fullDescription'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={FlightComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={ancillaryServiceConfigurationId === row?.id}
                onClick={() => setAncillaryServiceConfigurationId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={FlightComponentCode.Delete}>
              <button
                onClick={() => handleDelete(row?.id)}
                className="btn btn-danger shadow btn-xs sharp"
                title="Delete">
                <i className="fas fa-trash"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  useEffect(() => {
    if (selectedAncillaryTypeId) {
      const convertedPurchasedBDT = conversionRate * purchasePriceForeign || '';
      const convertedSellingBDT = conversionRate * sellingPriceForeign || '';
      const convertedBundledPurchasedBDT =
        conversionRate * bundledPurchasePriceForeign || '';
      const convertedBundledSellingBDT =
        conversionRate * bundledSellingPriceForeign || '';

      setValue('purchasePriceBDT', convertedPurchasedBDT);
      setValue('sellingPriceBDT', convertedSellingBDT);
      setValue('bundledPurchasePriceBDT', convertedBundledPurchasedBDT);
      setValue('bundledSellingPriceBDT', convertedBundledSellingBDT);
    }
  }, [
    conversionRate,
    purchasePriceForeign,
    sellingPriceForeign,
    bundledPurchasePriceForeign,
    bundledSellingPriceForeign
  ]);

  return (
    <div>
      <PageTitle activeMenu="Ancillary Service" motherMenu="Add Ons" />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          // isUpdating={!!ancillaryServiceConfigurationId}
        >
          <div className="col-lg-12">
            <div ref={inputFormRef} />
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {ancillaryServiceConfigurationId ? 'Update' : 'Create'}{' '}
                  Ancillary Service
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    encType="multipart/form-data"
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />

                    {selectedAncillaryTypeId ===
                      TRAVEL_INSURANCE__ANCILLARY_TYPE && (
                      <TravelAncillaryFields
                        control={control}
                        formInputs={travelAncillaryFormInputs}
                      />
                    )}

                    {selectedAncillaryTypeId ===
                      SUPPLIER_ADDONS_ANCILLARY_TYPE && (
                      <SupplierAncillaryFields
                        control={control}
                        formInputs={supplierAncillaryFormInputs}
                      />
                    )}

                    {(selectedAncillaryTypeId ===
                      MOBILE_CATEGORY_ANCILLARY_TYPE ||
                      selectedAncillaryTypeId ===
                        NOTIFICATION_ANCILLARY_TYPE) && (
                      <TripAddAncillaryFields
                        control={control}
                        formInputs={TripAddAncillaryFormInputs}
                      />
                    )}

                    <SimpleFormActions
                      onFormReset={handleFormReset}
                      onUpdateReset={() => setFormValues(singleData)}
                      isUpdating={!!ancillaryServiceConfigurationId}
                      isLoading={
                        isAddAncillaryServiceLoading ||
                        isAncillaryServiceUpdateLoading
                      }
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>

        <PermissionWrapper componentCode={FlightComponentCode?.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-block">
                <div className="d-flex justify-content-between gap-2">
                  <h4 className="card-title">Ancillary Service List</h4>
                  <div className="d-flex gap-2 align-items-center">
                    <TableSearchBar placeholderText="Name" />
                  </div>
                </div>
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  columns={tableColumns}
                  data={ancillaryConfigurationData?.data?.data}
                  tableLoading={isAncillaryConfigurationDataLoading}
                />

                <TablePagination
                  totalPages={ancillaryConfigurationData?.data?.totalPages}
                  totalRecords={ancillaryConfigurationData?.data?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </div>
  );
};

export default AncillaryService;




