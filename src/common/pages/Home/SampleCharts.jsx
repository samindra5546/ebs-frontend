import React from 'react';
import { Col, Row } from 'react-bootstrap';
import TotalNetRevenue from '../../../adminPanel/components/Overview/TotalNetRevenue';
import GMVWiseRatio from '../../../adminPanel/components/Overview/GMVWiseRatio';
import BookingWiseRatio from '../../../adminPanel/components/Overview/BookingWiseRatio';
import GMVTarget from '../../../adminPanel/components/Overview/GMVTarget';
import TripTypesDonutCharts from '../../../adminPanel/components/Overview/VerticalInsightsTabs/FlightVerticalInsightsComponents/TripTypesDonutCharts';
import TopRoutesBarChart from '../../../adminPanel/components/Overview/VerticalInsightsTabs/FlightVerticalInsightsComponents/TopRoutesBarChart';
import TopAirlinesBarChart from '../../../adminPanel/components/Overview/VerticalInsightsTabs/FlightVerticalInsightsComponents/TopAirlinesBarChart';
import SalesConversion from '../../../adminPanel/components/Overview/SalesConversion';

const SampleCharts = () => {
  return (
    <div>
      {/* Row 1: Three metric donut cards */}
      <Row className="g-3 mb-3">
        <Col xs={12} md={4}>
          <div style={{ backgroundColor: '#fff' }} className="p-3 h-100">
            <TotalNetRevenue
              data={{
                total: 1850000,
                domestic: 58,
                international: 42,
                domesticNetAmount: 1073000,
                internationalNetAmount: 777000
              }}
            />
          </div>
        </Col>

        <Col xs={12} md={4}>
          <div style={{ backgroundColor: '#fff' }} className="p-3 h-100">
            <GMVWiseRatio
              data={{
                total: 4250000,
                domestic: 65,
                international: 35,
                domesticNetAmount: 2762500,
                internationalNetAmount: 1487500
              }}
            />
          </div>
        </Col>

        <Col xs={12} md={4}>
          <div style={{ backgroundColor: '#fff' }} className="p-3 h-100">
            <BookingWiseRatio
              data={{
                total: 3120,
                domestic: 72,
                international: 28,
                domesticTotalTickets: 2246,
                internationalTotalTickets: 874
              }}
            />
          </div>
        </Col>
      </Row>

      {/* Row 2: Gauge + Trip-type donuts */}
      <Row className="g-3 mb-3">
        <Col xs={12} md={5}>
          <div
            style={{ backgroundColor: '#fff', overflow: 'auto' }}
            className="p-3 h-100">
            <GMVTarget />
          </div>
        </Col>

        <Col xs={12} md={7}>
          <TripTypesDonutCharts
            insightData={{
              oneWayTicket: 1840,
              roundTripTicket: 950,
              multiCityTicket: 330,
              oneWayGMV: 2100000,
              roundTripGMV: 1450000,
              multiCityGMV: 700000,
              domesticTicket: 2246,
              internationalTicket: 874,
              domesticGMV: 2762500,
              internationalGMV: 1487500
            }}
          />
        </Col>
      </Row>

      {/* Row 3: Two bar charts */}
      <Row className="g-3 mb-3">
        <Col xs={12} md={6}>
          <TopRoutesBarChart
            data={[
              { routeName: 'DAC-CGP', totalRoute: 420 },
              { routeName: 'DAC-CXB', totalRoute: 380 },
              { routeName: 'DAC-ZYL', totalRoute: 310 },
              { routeName: 'DAC-JSR', totalRoute: 275 },
              { routeName: 'DAC-RJH', totalRoute: 240 },
              { routeName: 'DAC-SPD', totalRoute: 195 },
              { routeName: 'DAC-BZL', totalRoute: 160 }
            ]}
          />
        </Col>

        <Col xs={12} md={6}>
          <TopAirlinesBarChart
            data={[
              {
                airlineCode: 'BG',
                domesticTicket: 580,
                internationalTicket: 210
              },
              {
                airlineCode: 'BS',
                domesticTicket: 420,
                internationalTicket: 95
              },
              {
                airlineCode: 'EK',
                domesticTicket: 0,
                internationalTicket: 340
              },
              {
                airlineCode: 'QR',
                domesticTicket: 0,
                internationalTicket: 275
              },
              {
                airlineCode: 'TK',
                domesticTicket: 0,
                internationalTicket: 190
              },
              {
                airlineCode: '6E',
                domesticTicket: 310,
                internationalTicket: 60
              },
              {
                airlineCode: 'AI',
                domesticTicket: 140,
                internationalTicket: 115
              }
            ]}
          />
        </Col>
      </Row>

      {/* Row 4: Wide sales conversion area chart */}
      <Row className="g-3 mb-3">
        <Col xs={12}>
          <div style={{ backgroundColor: '#fff' }} className="p-3">
            <SalesConversion />
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default SampleCharts;

