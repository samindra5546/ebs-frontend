import moment from "moment";
import {
  FaDiceD20,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhoneAlt,
} from "react-icons/fa";
import BrandLogo from "../../../../../images/logo/logo-full.svg";

const HeaderInfo = ({ reportName, invoiceData = {} }) => {
  return (
    <div className="row">
      <div className="col-md-4 px-4">
        <div className="pb-1">
          <img src={BrandLogo} alt="brand-logo" />
        </div>
        <div className="mt-3 header-left-text">
          <p className="mb-0">
            <b>
              Date
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            </b>{" "}
            {moment(invoiceData?.generatedOn).format("ddd, DD MMM, YYYY")}
          </p>
          <p className="mb-0">
            <b>Invoice ID &nbsp;&nbsp;&nbsp;</b> {invoiceData?.invoiceCode}
          </p>
        </div>
      </div>
      <div className="col-md-4">
        <h2 className="text-center mt-3">{reportName}</h2>

        <div className="mt-2  header-left-text">
          <p className="mb-0">
            <b>
              Booking ID
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            </b>{" "}
            {invoiceData?.bookingCode}
          </p>
          <p className="mb-0">
            <b>
              Airline PNR &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
              &nbsp;
            </b>{" "}
            {invoiceData?.airlinePNR}
          </p>
        </div>
      </div>
      <div className="col-md-4 header-right-text">
        {" "}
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
