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

const SpecialCouponList = () => {
  const { data, isLoading, refetch } = useGetQuery(
    ['special_coupons_list'],
    `/specialCoupon`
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
      key: 'code',
      header: () => <span>Code</span>
    },
    {
      key: 'discountRate',
      header: () => <span>Discount rate</span>
    },
    {
      key: 'maximumDiscountAmount',
      header: () => <span>Max discount</span>
    },
    {
      key: 'validFrom',
      header: () => <span>Reservation from</span>
      // cell: (p) => dateFormatterWithTime(p.getValue())
    },
    {
      key: 'validTo',
      header: () => <span>Reservation to</span>
      // cell: (p) => dateFormatterWithTime(p.getValue())
    },
    {
      key: 'activationStart',
      header: () => <span>Check In From</span>
      // cell: (p) => dateFormatterWithTime(p.getValue())
    },
    {
      key: 'activationEnd',
      header: () => <span>Check In To</span>
      // cell: (p) => dateFormatterWithTime(p.getValue())
    },
    {
      key: 'isAllowWithCoupon',
      header: () => <span>Coupon Allowed</span>,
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

      <CreateOrBackToList path={'/hotel-special-coupon/create'} type="create" />

      <CustomTable
        isLoading={isLoading}
        columns={columnData}
        data={data}
        title="Special Coupon List"
      />
    </Fragment>
  );
};

export default SpecialCouponList;
