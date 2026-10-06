// --- third-party packages ---
import { useCallback, useEffect, useRef, useState } from 'react';
import * as signalR from '@microsoft/signalr';

// --- other modules ---
import { SOCKET_ACCOUNTING_BASE_URL } from '@/constants/ServerEndpoints';

const CONNECTION_FAILED_MESSAGE =
  'Could not connect to the upload progress service. Uploads will not report their result on this page - please refresh and try again.';

const CONNECTION_LOST_MESSAGE =
  'Lost connection to the upload progress service. An upload in progress may still be processing on the server - check the uploaded data before uploading again.';

function useUploadSocket(sessionId, accessToken, startConnection) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [socketMessage, setSocketMessage] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);
  const [isFailed, setIsFailed] = useState(false);
  const [errorLogId, setErrorLogId] = useState(null);
  const [connectionError, setConnectionError] = useState(null);

  // Read through a ref rather than being an effect dependency. As a dependency,
  // a token refresh during an upload tore the connection down and rebuilt it,
  // and any progress sent in that gap - including the final frame - was lost.
  // The ref also means a reconnect authenticates with the CURRENT token, not
  // the one captured when the page mounted.
  const accessTokenRef = useRef(accessToken);
  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);

  useEffect(() => {
    if (!startConnection) return;
    if (!sessionId) return;

    // Set by the cleanup. stop() during start() rejects start(), and closing
    // fires onclose - neither is a real failure when the page is unmounting.
    let disposed = false;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${SOCKET_ACCOUNTING_BASE_URL}/hubs/import`, {
        accessTokenFactory: () => accessTokenRef.current
      })
      .withAutomaticReconnect()
      .build();

    const joinGroup = () => connection.invoke('joinGroup', sessionId);

    connection.onclose((err) => {
      console.log('SignalR closed', err);
      if (disposed) return;
      // With automatic reconnect on, onclose only fires once reconnecting has
      // given up - no further progress for this session can arrive.
      setConnectionError(CONNECTION_LOST_MESSAGE);
    });

    connection.onreconnecting((err) => {
      console.log('SignalR reconnecting', err);
    });

    connection.onreconnected((connectionId) => {
      console.log('SignalR reconnected', connectionId);
      // Group membership belongs to a connection id, and a reconnect gets a new
      // one. Without re-joining, the connection comes back but nothing for this
      // session is delivered to it again.
      joinGroup().catch((err) => {
        console.error(err);
        if (!disposed) setConnectionError(CONNECTION_LOST_MESSAGE);
      });
    });

    connection.on('ReceiveProgress', (payload) => {
      if (payload?.sessionId !== sessionId) return;

      setProgress(payload?.progress ?? 0);
      setStatus(payload?.step ?? '');
      setSocketMessage(payload?.message ?? '');

      if (payload?.isCompleted) {
        setIsCompleted(true);
      }

      if (payload?.isFailed) {
        setIsFailed(true);
        setErrorLogId(payload?.errorLogId);
      }
    });

    connection
      .start()
      .then(joinGroup)
      .catch((err) => {
        console.error(err);
        if (!disposed) setConnectionError(CONNECTION_FAILED_MESSAGE);
      });

    return () => {
      disposed = true;
      connection.stop();
    };
  }, [sessionId, startConnection]);

  // Every value above latches for the life of the page (sessionId is created
  // once per mount), so without this a second upload inherited the first one's
  // isCompleted / isFailed / errorLogId. Call it when a new server run starts.
  // connectionError is deliberately kept - it describes the connection, not
  // a run.
  const resetProgress = useCallback(() => {
    setProgress(0);
    setStatus('');
    setSocketMessage('');
    setIsCompleted(false);
    setIsFailed(false);
    setErrorLogId(null);
  }, []);

  return {
    progress,
    status,
    socketMessage,
    isCompleted,
    isFailed,
    errorLogId,
    connectionError,
    resetProgress
  };
}

export default useUploadSocket;
