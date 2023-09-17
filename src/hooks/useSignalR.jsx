import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { useEffect, useState } from "react";
import { BASE_URL } from "../helper/API";
import { getAccessToken } from "../helper/localStorage";

const useSignalR = ({
  host = BASE_URL,
  endpoint = "/signalr/push-notification",
} = {}) => {
  const [connectionRef, setConnection] = useState();

  function createHubConnection() {
    const con = new HubConnectionBuilder()
      .withUrl(`${host}${endpoint}`, {
        accessTokenFactory: () => getAccessToken(),
        withCredentials: false,
      })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.None)
      .build();

    setConnection(con);
  }

  useEffect(() => {
    createHubConnection();
  }, []);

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

export default useSignalR;
