import React, { useState } from "react";
import CouponPaymentMethodTable from "./CouponPaymentMethodTable";
import CouponPaymentMethodForm from "./CouponPaymentMethodForm";
import { useQuery } from "@tanstack/react-query";
import { set } from "nprogress";

const CouponPaymentMethodContainer = () => {
  const [payLoad, setPayLoad] = useState([]);

  const [paymentMethodId, setPaymentMethodId] = useState("");
  const [paymentMethodCardInformationId, setPaymentMethodCardInformationId] =
    useState("");
  const [cardTypeId, setCardTypeId] = useState("");
  const [brandTypeId, setBrandTypeId] = useState("");

  //.........getting  payment Method Type data.........//
  const {
    data: { data: paymentMethodTypeData = [] } = {},
    isLoading: paymentMethodTypeLoading,
  } = useQuery(["/api/PaymentMethod/DropdownForPaymentMethods"]);

  //.........getting  payment Method Type details data.........//
  const { data: { data: paymentMethodTypeDetails = {} } = {} } = useQuery(
    [`/api/PaymentMethod/Get/${paymentMethodId}`, paymentMethodId],
    { cacheTime: 0, enabled: !!paymentMethodId }
  );

  //.........getting  payment Method card information data.........//
  const { data: { data: paymentMethodCardInforData = [] } = {} } = useQuery(
    [
      `/api/PaymentMethodCardInformation/DropdownForPaymentMethods?paymentMethodId=${paymentMethodId}`,
      paymentMethodId,
    ],
    { cacheTime: 0, enabled: !!paymentMethodTypeDetails?.isCard }
  );

  //.........getting brandType data.........//
  const { data: { data: brandType = [] } = {} } = useQuery(
    ["/api/CommonDropdown/DropdownForBrandTypes"],
    { cacheTime: 0, enabled: !!paymentMethodTypeDetails?.isCard }
  );

  //.........getting cardType data.........//
  const { data: { data: cardType = [] } = {} } = useQuery(
    ["/api/CommonDropdown/DropdownForCardTypes"],
    { cacheTime: 0, enabled: !!paymentMethodTypeDetails?.isCard }
  );

  // coupon method form submit handler
  const CouponPaymentMethodFormSubmit = () => {
    const remainPaymentMethod = paymentMethodTypeData.find(
      (item) => item.id === parseInt(paymentMethodId)
    );
    const remainPaymentMethodCard = paymentMethodCardInforData.find(
      (item) => item.id === parseInt(paymentMethodCardInformationId)
    );
    const remainBrandType = brandType.find(
      (item) => item.id === parseInt(brandTypeId)
    );
    const remainCardType = cardType.find(
      (item) => item.id === parseInt(cardTypeId)
    );

    // setPayLoad([
    //   ...payLoad,
    //   remainPaymentMethod,
    //   remainPaymentMethodCard,
    //   remainBrandType,
    //   remainCardType,
    // ]);
  };
  return (
    <div className="row">
      <div className="col-xl-12">
        <CouponPaymentMethodForm
          payLoad={payLoad}
          setPayLoad={setPayLoad}
          CouponPaymentMethodFormSubmit={CouponPaymentMethodFormSubmit}
          paymentMethodId={paymentMethodId}
          setPaymentMethodId={setPaymentMethodId}
          paymentMethodCardInformationId={paymentMethodCardInformationId}
          setPaymentMethodCardInformationId={setPaymentMethodCardInformationId}
          brandTypeId={brandTypeId}
          setBrandTypeId={setBrandTypeId}
          cardTypeId={cardTypeId}
          setCardTypeId={setCardTypeId}
          paymentMethodTypeData={paymentMethodTypeData}
          paymentMethodTypeDetails={paymentMethodTypeDetails}
          paymentMethodCardInforData={paymentMethodCardInforData}
          brandType={brandType}
          cardType={cardType}
        />
      </div>
      <div className="col-xl-12">
        <CouponPaymentMethodTable
          payLoad={payLoad}
          paymentMethodTypeData={paymentMethodTypeData}
          paymentMethodTypeDetails={paymentMethodTypeDetails}
          paymentMethodCardInforData={paymentMethodCardInforData}
          brandType={brandType}
          cardType={cardType}
        />
      </div>
    </div>
  );
};

export default CouponPaymentMethodContainer;
