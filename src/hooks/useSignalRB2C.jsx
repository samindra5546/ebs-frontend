import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useEffect, useState } from "react";
import { B2C_BASE_URL } from "../admin/helper/API";
import {
  getAccessToken,
  getB2CAccessToken,
} from "../admin/helper/localStorage";

const useSignalRB2C = ({ endpoint = "" }) => {
  const [connectionRef, setConnection] = useState();

  function createHubConnection() {
    const con = new HubConnectionBuilder()
      .withUrl(`${B2C_BASE_URL}${endpoint}`, {
        accessTokenFactory: () => getB2CAccessToken(),
        withCredentials: false,
      })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.None)
      .build();

    setConnection(con);
  }

  const { data: { data } = {} } = useQuery(
    ["b2c-token-login"],
    () =>
      axios.post(`${B2C_BASE_URL}/api/Login/LoginAdmin`, {
        jwtToken: getAccessToken(),
      }),
    {
      enabled: !getB2CAccessToken(),
      retry: false,
      refetchOnMount: true,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
    }
  );

  useEffect(() => {
    createHubConnection();
  }, [data]);

  useEffect(() => {
    if (connectionRef) {
      connectionRef?.start();
    }

    return () => {
      connectionRef?.stop();
    };
  }, [connectionRef]);

  return connectionRef;
};

export default useSignalRB2C;
