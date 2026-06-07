import { useEffect, useState } from 'react';
import * as signalR from '@microsoft/signalr';
import { SOCKET_ACCOUNTING_BASE_URL } from '../../constants/ServerEndpoints';

function useUploadSocket(sessionId, accessToken, startConnection) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);
  const [isFailed, setIsFailed] = useState(false);
  const [errorLogId, setErrorLogId] = useState(null);

  useEffect(() => {
    if (!startConnection) return;
    if (!sessionId) return;

    let connection;

    const connect = async () => {
      connection = new signalR.HubConnectionBuilder()
        .withUrl(`${SOCKET_ACCOUNTING_BASE_URL}/hubs/import`, {
          accessTokenFactory: () => accessToken
        })
        .withAutomaticReconnect()
        .build();

      connection.on('ReceiveProgress', (payload) => {
        if (payload?.sessionId !== sessionId) return;

        console.log(payload);

        setProgress(payload?.progress ?? 0);
        setStatus(payload?.step ?? '');

        if (payload?.isCompleted) {
          setIsCompleted(true);
        }

        if (payload?.isFailed) {
          setIsFailed(true);
          setErrorLogId(payload?.errorLogId);
        }
      });

      await connection.start();

      //   console.log('SignalR Connected');

      await connection.invoke('JoinGroup', sessionId);
    };

    connect().catch(console.error);

    return () => {
      if (connection) {
        connection.stop();
      }
    };
  }, [sessionId, accessToken, startConnection]);

  return {
    progress,
    status,
    isCompleted,
    isFailed,
    errorLogId
  };
}

export default useUploadSocket;
