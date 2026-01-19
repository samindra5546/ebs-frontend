import CallLogo from '../../../../../images/invoice/call.svg';
import FanLogo from '../../../../../images/invoice/fan.svg';
import LocationLogo from '../../../../../images/invoice/location.svg';
import BrandLogo from '../../../../../images/invoice/logo.svg';
import MailLogo from '../../../../../images/invoice/mail.svg';
import { dateFormatter } from '../../../../../utilities/dateFormatter';

const HeaderInfo = ({ reportName, invoiceData = {} }) => {
  return (
    <div>
      <div className="row">
        <div className="col-4">
          <div className="brand-logo-container">
            <img src={BrandLogo} alt="brand-logo" />
          </div>
        </div>
        <div className="col-4 d-flex align-items-center justify-content-center">
          <h2 className="text-accent fw-bold">{reportName}</h2>
        </div>
        <div className="col-4">
          <div className="company-information-container">
            <div className="information-icon-container">
              <img src={FanLogo} alt="Fan" />
            </div>
            <div className="information-text-container">
              <p>US-Bangla Airlines Ltd</p>
            </div>
          </div>
          <div className="company-information-container">
            <div className="information-icon-container">
              <img src={LocationLogo} alt="Fan" />
            </div>
            <div className="information-text-container">
              <p>
                House - 77, Sohrawardi Avenue, Baridhara <br />
                Diplomatic Zone, Dhaka-1212 Bangladesh
              </p>
            </div>
          </div>
          <div className="company-information-container">
            <div className="information-icon-container">
              <img src={CallLogo} alt="Fan" />
            </div>
            <div className="information-text-container">
              <p>09613713605</p>
            </div>
          </div>
          <div className="company-information-container">
            <div className="information-icon-container">
              <img src={MailLogo} alt="Fan" />
            </div>
            <div className="information-text-container">
              <p>info@usbair.com</p>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-4 row">
          <div className="col-5">
            <p className="fw-bold">Date</p>
          </div>
          <div className="col-7">
            <p>{dateFormatter(invoiceData?.date)}</p>
          </div>
        </div>
        <div className="col-8 row">
          <div className="col-3">
            <p className="fw-bold">Booking ID</p>
          </div>
          <div className="col-9">
            <p>{invoiceData?.bookingCode}</p>
          </div>
        </div>
        <div className="col-4 row">
          <div className="col-5">
            <p className="fw-bold">Invoice ID</p>
          </div>
          <div className="col-7">
            <p>{invoiceData?.invoiceCode}</p>
          </div>
        </div>
        <div className="col-8 row">
          <div className="col-3">
            <p className="fw-bold">Airline PNR</p>
          </div>
          <div className="col-9">
            <p>{invoiceData?.airlinePNR}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeaderInfo;
