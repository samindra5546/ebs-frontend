import React from 'react';
import { Link } from 'react-router-dom';
import data from "../../../../../helpers/eTicketNotice.json";

const NoticeForTravellers = () => {
  const noticeData = [
    {
      header: 'E-Ticket Notice:',
      content:
        'Carriage and other services provided by the carrier are subject to conditions of carriage which are here by incorporated by reference. These conditions may be obtained from the issuing carrier'
    },
    {
      header: 'Passport/Visa/Health:',
      content:
        'Please ensure that you have all the required travel documents for your entire journey - i.e. valid passport & necessary Visas - and that you have had the recommended vaccinations/immunizations for your destination(s).'
    },
    {
      header: 'Carry-on Baggage Allowance:',
      content:
        'LIMIT: 1 Carry-On bag per passenger / SIZE LIMIT: 22in x 15in x 8in (L+W+H=45 inches) / WEIGHT LIMIT: Max weight 7 kg / 15 lb.'
    },
    {
      header: 'Reporting Time:',
      content:
        'Flights open for check-in 1 hour before scheduled departure time on domestic flights and 3 hours before scheduled departure time on international flights. Passengers must check-in 1 hour before flight departure. Check-in counters close 30 minutes before flight departure for domestic, and 90 minutes before the scheduled departure for international flights.'
    }
  ];

  return (
    <div className="break-avoid">
      <div className="break-avoid mt-4">
        <h4 className="text-accent font-w600">
          Important Notice For Travellers
        </h4>
      </div>

      <article className="break-avoid mb-2">
        <p className="font-w600 lh-base">{data.eTicketNotice.title}:</p>
        <p>{data.eTicketNotice.content}</p>
      </article>

      <article className="break-avoid mb-2">
        <p className="font-w600 lh-base">
          {data.hazardousMaterialsPolicy.title}:
        </p>
        <p>{data.hazardousMaterialsPolicy.content}</p>
      </article>

      <article className="break-avoid mb-2">
        <p className="font-w600 lh-base">
          {data.cabinBaggageAllowances.title}:
        </p>
        <ul className="ps-2">
          {data.cabinBaggageAllowances.content.map((item, index) => (
            <li key={index + 1} className="">
              <span className="fs-4 d-inline">&bull;</span>{' '}
              <span className="d-inline ps-2 font-w600">{item.subTitle} </span>
              {item.subContent}
            </li>
          ))}
        </ul>
      </article>

      <article className="break-avoid">
        <p className="mb-2">
          <span className="font-w600 lh-base">{data.note.title}:</span>{' '}
          {data.note.content}
        </p>
      </article>

      <article className="break-avoid mb-2">
        <p className="font-w600 lh-base">
          {data.checkedBaggageNotification.title}:
        </p>
        <p>{data.checkedBaggageNotification.content}</p>
      </article>

      <article className="break-avoid mb-2">
        <p className="font-w600 lh-base">{data.requirements.title}:</p>
        <div className="pl-5">
          {data.requirements.content.map((item, index) => (
            <div key={index + 1} className="">
              <span className="fs-4 d-inline">&bull;</span>{' '}
              <span className="d-inline ps-2">{item} </span>
            </div>
          ))}
        </div>
      </article>

      <article className="break-avoid mb-2">
        <p className="font-w600 lh-base">
          {data.generalTermsAndConditions.title}:
        </p>
        <div className="pl-5">
          {data.generalTermsAndConditions.content.map((item, index) => (
            <div key={index + 1}>
              <span className="fs-4 d-inline">&bull;</span>
              {typeof item === 'object' ? (
                <>
                  <span className="d-inline ps-2">{item?.text}</span>
                  <Link
                    href={item.url}
                    target="_blank"
                    className="text-success">
                    {item.linkText}
                  </Link>
                </>
              ) : (
                <span className="d-inline ps-2">{item}</span>
              )}
            </div>
          ))}
        </div>
      </article>

      <article className="break-avoid text-danger">
        <p>
          <span className="font-w600 lh-base">
            {data.importantNotice.title}:
          </span>{' '}
          {data.importantNotice.content}
        </p>
      </article>
      {/* {noticeData.map((notice, index) => (
        <div key={notice?.header + index} className="mb-2">
          <p className="font-w600 lh-base">{notice?.header}</p>
          <p className="lh-base">{notice?.content}</p>
        </div>
      ))} */}
    </div>
  );
};

export default NoticeForTravellers;











