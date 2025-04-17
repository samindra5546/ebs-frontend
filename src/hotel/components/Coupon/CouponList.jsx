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
  TableCellLargeText,
  WithToolTip
} from '../../../shared/components/table/CustomTableActions';
import useTableColumn from '../../../shared/hooks/useTableColumn';
import {
  dateFormatterWithoutTime,
  dateFormatterWithTime
} from '../../../shared/utils/dateFormatter';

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

        return (
          <div className="text-wrap">
            <TableCellLargeText cellValue={cellValue} />
          </div>
        );
      }
    },
    {
      key: 'discountRate',
      header: () => <span>Discount rate</span>,
      cell: (p) => (
        <div className="d-flex justify-content-center"> {p.getValue()} </div>
      )
    },
    {
      key: 'maximumDiscountAmount',
      header: () => <span>Max discount</span>,
      cell: (p) => (
        <div className="d-flex justify-content-center"> {p.getValue()} </div>
      )
    },
    {
      key: 'minimumBasePrice',
      header: () => <span>Min Base Price</span>,
      cell: (p) => (
        <div className="d-flex justify-content-center"> {p.getValue()} </div>
      )
    },
    {
      key: 'activation',
      header: () => <span>Reservation From/ Reservation To</span>,
      cell: ({ row }) => {
        return (
          <div>
            <div>
              <WithToolTip text="Reservation From">
                <div className="d-flex gap-2 align-items-center justify-content-center">
                  {row?.original?.activationStart && (
                    <>
                      <i className="fa-regular fa-calendar text-secondary"></i>
                      <span>
                        {dateFormatterWithTime(row.original.activationStart)}
                      </span>
                    </>
                  )}
                </div>
              </WithToolTip>
            </div>
            <div className="mt-2">
              <WithToolTip text="Reservation To">
                <div className="d-flex gap-2 align-items-center justify-content-center">
                  {row?.original?.activationEnd && (
                    <>
                      <i className="text-secondary fa-solid fa-calendar"></i>

                      <span>
                        {dateFormatterWithTime(row.original.activationEnd)}
                      </span>
                    </>
                  )}
                </div>
              </WithToolTip>
            </div>
          </div>
        );
      }
    },
    {
      key: 'valid',
      header: () => <span>Check-in from/ Check-in To</span>,
      cell: ({ row }) => {
        return (
          <div>
            <div>
              <WithToolTip text="Check-in from">
                <div className="d-flex gap-2 align-items-center justify-content-center">
                  {row?.original?.validFrom && (
                    <>
                      <i className="fa-regular fa-calendar text-secondary"></i>
                      <span>
                        {dateFormatterWithoutTime(row.original.validFrom)}
                      </span>
                    </>
                  )}
                </div>
              </WithToolTip>
            </div>
            <div className="mt-2">
              <WithToolTip text="Check-in To">
                <div className="d-flex gap-2 align-items-center justify-content-center">
                  {row?.original?.validTo && (
                    <>
                      <i className="text-secondary fa-solid fa-calendar"></i>

                      <span>
                        {dateFormatterWithoutTime(row.original.validTo)}
                      </span>
                    </>
                  )}
                </div>
              </WithToolTip>
            </div>
          </div>
        );
      }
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
