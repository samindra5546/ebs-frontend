import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useState } from "react";
import {
  getAccessToken,
  getB2CAccessToken,
  setB2CAccessToken,
} from "../../utilities/localStorage";
import { FLIGHT_BASE_URL } from "../Helpers/flightAPI";

const useSignalRB2C = ({ endpoint = "/signalr/push-notification" } = {}) => {
  const [connectionRef, setConnection] = useState();

  function createHubConnection() {
    const con = new HubConnectionBuilder()
      .withUrl(`${FLIGHT_BASE_URL}${endpoint}`, {
        accessTokenFactory: () => getB2CAccessToken(),
        withCredentials: false,
      })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.None)
      .build();

    setConnection(con);
  }

  const { data: { data: b2cTokens } = {} } = useQuery(
    ["b2c-token-login"],
    () =>
      axios.post(`${FLIGHT_BASE_URL}/api/Login/LoginAdmin`, {
        jwtToken: getAccessToken(),
      }),
    {
      enabled: !getB2CAccessToken(),
      retry: false,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
    },
  );

  useEffect(() => {
    if (b2cTokens?.data?.accessToken) {
      setB2CAccessToken(b2cTokens?.data?.accessToken);
      createHubConnection();
    }
  }, [b2cTokens]);

  useEffect(() => {
    createHubConnection();
  }, []);

  useEffect(() => {
    if (connectionRef && !!getB2CAccessToken()) {
      connectionRef?.start();
    }

    return () => {
      connectionRef?.stop();
    };
  }, [connectionRef]);

  return connectionRef;
};

export default useSignalRB2C;
