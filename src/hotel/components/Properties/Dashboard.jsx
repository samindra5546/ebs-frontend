import React, { Fragment } from 'react';
import { useForm } from 'react-hook-form';
import { CustomDatePicker } from '../../../shared/hook-form-components';
import Counter from '../../../shared/components/Counter';

const Dashboard = () => {
  const { control } = useForm();

  /**
   * [
  "2024-01-01T17:25:44",
  "2024-01-02T17:25:44"
]
   */

  return (
    <Fragment>
      <section className="d-flex justify-content-end align-items-center">
        <div style={{ maxWidth: '215px' }}>
          <CustomDatePicker
            control={control}
            name="dateFilter"
            placeholder="Start date - End date"
            isRangePicker
            hideLabel
          />
        </div>
      </section>
      <section className="py-3">
        <div className="row">
          <div className="col-lg-3">
            <Counter
              title="Total Booking"
              value={100}
              icon="fa-solid fa-calendar-days"
            />
          </div>
          <div className="col-lg-3">
            <Counter
              title="Total Booking"
              value={100}
              icon="fa-solid fa-calendar-days"
            />
          </div>
          <div className="col-lg-3">
            <Counter
              title="Total Booking"
              value={100}
              icon="fa-solid fa-calendar-days"
            />
          </div>
          <div className="col-lg-3">
            <Counter
              title="Total Booking"
              value={100}
              icon="fa-solid fa-calendar-days"
            />
          </div>
        </div>
      </section>
      <section>
        <div className="row">
          <div className="col-lg-8">
            <div className="card">
              <div className="card-body">Graph</div>
            </div>
          </div>
          <div className="col-lg-4">
            <div className="card">
              <div className="card-body">Graph</div>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="card">
              <div className="card-body">Graph</div>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="card">
              <div className="card-body">Graph</div>
            </div>
          </div>
        </div>
      </section>
    </Fragment>
  );
};

export default Dashboard;

