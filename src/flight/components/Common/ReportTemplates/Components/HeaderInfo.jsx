import moment from 'moment';
import {
  FaDiceD20,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhoneAlt
} from 'react-icons/fa';
import BrandLogo from '../../../../../images/logo/logo-full.svg';

const HeaderInfo = ({ reportName, invoiceData = {} }) => {
  return (
    <div className="row">
      <div className="col-4">
        <div className="pb-1">
          <img src={BrandLogo} alt="brand-logo" />
        </div>
        <div className="mt-3 header-left-text">
          <p className="mb-0">
            <b className="me-2">Date</b>
            <small>
              {moment(invoiceData?.generatedOn).format('ddd, DD MMM, YYYY')}
            </small>
          </p>
          <p className="mb-0">
            <b className="me-2 text-nowrap">Booking ID</b>
            <small>{invoiceData?.bookingCode}</small>
          </p>
        </div>
      </div>
      <div className="col-4">
        <h2 className="text-center mt-3">{reportName}</h2>

        <div className="mt-2  header-left-text">
          <p className="mb-0 ps-4">
            <b className="me-2">Invoice ID</b>
            <small>{invoiceData?.invoiceCode}</small>
          </p>
          <p className="mb-0 ps-4">
            <b className="me-2">Airline PNR</b>
            <small>{invoiceData?.airlinePNR}</small>
          </p>
        </div>
      </div>
      <div className="col-4 header-right-text">
        <p className="fw-bold margin-bottom">
          <FaDiceD20 /> &nbsp;&nbsp;FirstTrip LTD - WC
        </p>
        <p className="fw-bold margin-bottom">
          <FaMapMarkerAlt />
          &nbsp;&nbsp;Sharif Plaza (Level-3), 39 Kemal Ataturk Avenue, Banani,
          Dhaka 1213
        </p>
        <p className="fw-bold margin-bottom">
          <FaPhoneAlt /> 01777707577
        </p>
        <p className="fw-bold margin-bottom">
          <FaEnvelope /> &nbsp;&nbsp;reservation@firsttrip.com
        </p>
      </div>
    </div>
  );
};

export default HeaderInfo;
