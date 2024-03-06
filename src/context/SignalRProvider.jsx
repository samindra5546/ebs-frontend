import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { FLIGHT_ADMIN_BASE_URL } from '../constants/ServerEndpoints';
import { getAccessToken } from '../utilities/localStorage';

const SignalRContext = createContext();

const SignalRProvider = ({ children }) => {
  const [connectionRef, setConnection] = useState();

  const createAndStartConnection = async () => {
    const newConn = new HubConnectionBuilder()
      .withUrl(`${FLIGHT_ADMIN_BASE_URL}/signalr/push-notification`, {
        accessTokenFactory: () => getAccessToken(),
        withCredentials: false
      })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.None)
      .build();

    setConnection(newConn);
  };

  useEffect(() => {
    createAndStartConnection();
  }, []);

  useEffect(() => {
    if (!connectionRef?.connectionId) {
      connectionRef?.start();
    }

    return () => {
      connectionRef?.stop();
    };
  }, [connectionRef]);

  return (
    <SignalRContext.Provider value={connectionRef}>
      {children}
    </SignalRContext.Provider>
  );
};

export const useSignalRConnection = () => useContext(SignalRContext);

export default SignalRProvider;
