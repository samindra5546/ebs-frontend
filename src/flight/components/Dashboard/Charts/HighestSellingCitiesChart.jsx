import React, { useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import { infoColorCode } from '../../../../utilities/colorCode';

const HighestSellingCitiesChart = ({ cData }) => {
  const [chartData, setChartData] = useState({
    series: [
      {
        name: 'City',
        data: cData?.map((item = {}, idx) => item.sellingAmount)
      }
    ],
    options: {
      chart: {
        type: 'bar',
        height: 230,
        toolbar: {
          show: false
        }
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '40px',
          dataLabels: {
            position: 'top'
          }
        }
      },
      colors: [infoColorCode],
      legend: {
        show: false,
        position: 'top',
        horizontalAlign: 'left'
      },
      dataLabels: {
        enabled: false,
        offsetX: -6,
        style: {
          fontSize: '12px'
          // colors: ["#fff"],
        }
      },
      stroke: {
        show: false
      },
      yaxis: {
        lines: {
          show: false
        }
      },
      xaxis: {
        show: false,
        categories: cData?.map((item = {}, idx) => item.cityName)
      }
    }
  });
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <h4 className="text-uppercase">
            Highest Selling <span className="text-info">Cities</span>
          </h4>
        </div>
      </div>
      <div className="card-body">
        <div id="chart" className="line-chart-style bar-chart">
          <ReactApexChart
            options={chartData?.options}
            series={chartData?.series}
            type="bar"
            height={300}
          />
        </div>
      </div>
    </div>
  );
};

export default HighestSellingCitiesChart;
