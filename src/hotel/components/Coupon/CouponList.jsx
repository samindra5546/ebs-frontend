import { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetQuery } from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction,
  TableCellLargeText
} from '../../../shared/components/table/CustomTableActions';
import useTableColumn from '../../../shared/hooks/useTableColumn';

// import { dateFormatterWithTime } from '../../../shared/utils/dateFormatter';

const CouponList = () => {
  const { data, isLoading, refetch } = useGetQuery(
    ['coupons_list'],
    `/coupons`
  );

  const couponActionFn = (tableInstance) => {
    const navigate = useNavigate();

    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/hotel-coupon/create', {
                state: tableInstance?.row?.original
              });
            }}
          />

          <DeleteAction
            title="Coupon"
            apiEndpoint={`/coupons`}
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
      key: 'paymentOptions',
      header: () => <span>Coupon Payment Method</span>,
      cell: (p) => {
        const paymentMethods = p.getValue()?.map((payment_type, idx) => {
          return (
            <span className="badge badge-pill badge-primary m-1" key={idx + 1}>
              {payment_type?.name}
            </span>
          );
        });

        const cellValue =
          paymentMethods?.length > 0 &&
          paymentMethods.reduce((prev, curr) => [prev, '', curr]);

        return <TableCellLargeText cellValue={cellValue} />;
      }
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
      key: 'description',
      header: () => <span>Description</span>,
      cell: (p) => <TableCellLargeText cellValue={p.getValue()} />
    },
    {
      key: 'isActive',
      header: () => <span>Status</span>,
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
      <PageTitle activeMenu={'Coupon List'} motherMenu="Coupon" />

      <CreateOrBackToList path={'/hotel-coupon/create'} type="create" />

      <CustomTable
        isLoading={isLoading}
        columns={columnData}
        data={data}
        title="Coupon List"
      />
    </Fragment>
  );
};

export default CouponList;
