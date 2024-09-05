import React from 'react';
import { Link } from 'react-router-dom';
import data from "../../../../../helpers/eTicketNotice.json";

const NoticeForTravellers = () => {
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
    </div>
  );
};

export default NoticeForTravellers;
