import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { useEffect, useState } from "react";
import { getAccessToken } from "../../utilities/localStorage";
import { FLIGHT_ADMIN_BASE_URL } from "../helpers/flightAPI";

const useSignalR = ({
  host = FLIGHT_ADMIN_BASE_URL,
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
