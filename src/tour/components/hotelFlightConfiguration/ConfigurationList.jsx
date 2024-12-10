import { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetQuery } from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction
} from '../../../shared/components/table/CustomTableActions';
import useTableColumn from '../../../shared/hooks/useTableColumn';


// import { dateFormatterWithTime } from '../../../shared/utils/dateFormatter';

const ConfigurationList = () => {
  const { data, isLoading, refetch } = useGetQuery(
    ['property_configuration_list'],
    `/propertyConfiguration`
  );

  const couponActionFn = (tableInstance) => {
    const navigate = useNavigate();

    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/hotel-special-coupon/create', {
                state: tableInstance?.row?.original
              });
            }}
          />

          <DeleteAction
            title="Coupon"
            apiEndpoint={`/specialCoupon`}
            id={tableInstance?.row?.original?.id}
            refetch={refetch}
          />
        </div>
      </>
    );
  };

  const columnsData = [
    {
      key: 'propertyNameMappings',
      header: () => <span>Property Names</span>,
      cell: (p) => {
        const configurationDetails = p.row.original.configurationDetails[0];
        return (
          <div className="d-flex justify-content-center">
            {configurationDetails.propertyNameMappings
              ?.map((item) => item)
              ?.join(', ')}
          </div>
        );
      }
    },
    {
      key: 'vatTaxInclude',
      header: () => <span>Price Include VAT & Tax</span>,
      cell: () => <div>Joti</div>
      // cell: (p) => {
      //   const configurationDetails = p.row.original.configurationDetails[0]
      //   return (
      //      <ActiveInactive props={configurationDetails.vatTaxInclude} />
      //   )
      // }
      // cell: (p) => {
      //   console.log(p);

      //   const configurationDetails = p.row.original.configurationDetails[0];
      //   return (
      //     <div className="d-flex justify-content-center">
      //       {configurationDetails.propertyCategory}
      //     </div>
      //   );
      // }
    },
    {
      key: 'propertyCategory',
      header: () => <span>Category</span>,
      cell: (p) => {
        console.log(p);

        const configurationDetails = p.row.original.configurationDetails[0];
        return (
          <div className="d-flex justify-content-center">
            {configurationDetails.propertyCategory}
          </div>
        );
      }
    },
    {
      key: 'validFrom',
      header: () => <span>Valid From</span>,
      cell: (p) => {
        const configurationDetails = p.row.original.configurationDetails[0];
        return (
          <div className="d-flex justify-content-center">
            {configurationDetails.validFrom}
          </div>
        );
      }
    },
    {
      key: 'validTo',
      header: () => <span>Valid To</span>,
      cell: (p) => {
        const configurationDetails = p.row.original.configurationDetails[0];
        return (
          <div className="d-flex justify-content-center">
            {configurationDetails.validTo}
          </div>
        );
      }
    },
    {
      key: 'isActive',
      header: () => <span>Active</span>,
      cell: (p) => <ActiveInactive props={p} />
    },
    {
      key: 'id',
      header: () => <span>Actions</span>,
      cell: couponActionFn
    }
  ];

  const { columnData } = useTableColumn({ columnsData });

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Special Coupon List'}
        motherMenu="Special Coupon"
      />

      <CreateOrBackToList path={'/hf-configuration/create'} type="create" />

      <CustomTable
        isLoading={isLoading}
        columns={columnData}
        data={data}
        title="Hotel & Flight Configuration List"
      />
    </Fragment>
  );
};

export default ConfigurationList;
