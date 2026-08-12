import { useEffect, useState } from 'react';
import { SOCKET_ACCOUNTING_BASE_URL } from '../../constants/ServerEndpoints';

function useUploadSocket_(sessionId, accessToken, startConnection) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);
  const [isFailed, setIsFailed] = useState(false);
  const [errorLogId, setErrorLogId] = useState(null);

  useEffect(() => {
    if (!startConnection) return;
    if (!sessionId) return;

    const ws = new WebSocket(
      `${SOCKET_ACCOUNTING_BASE_URL}/hubs/import?access_token=${accessToken}`
    );

    ws.onopen = () => {
      // console.log('Connected');

      // handshaking
      ws.send(
        JSON.stringify({
          protocol: 'json',
          version: 1
        }) + '\x1E'
      );

      // Join group
      ws.send(
        JSON.stringify({
          type: 1,
          target: 'joinGroup',
          arguments: [sessionId]
        }) + '\x1E'
      );
    };

    ws.onmessage = (event) => {
      const messages = event.data.split('\x1E').filter(Boolean);

      messages.forEach((msg) => {
        const data = JSON.parse(msg);

        if (data.target === 'ReceiveProgress') {
          const payload = data.arguments[0];

          if (payload?.sessionId !== sessionId) return;

          setProgress(payload?.progress);
          setStatus(payload?.step);

          if (payload?.isCompleted) setIsCompleted(true);

          if (payload?.isFailed) {
            setIsFailed(true);
            setErrorLogId(payload?.errorLogId);
          }
        }
      });
    };

    ws.onclose = () => console.log('Disconnected');

    return () => ws.close();
  }, [sessionId, accessToken, startConnection]);

  return { progress, status, isCompleted, isFailed, errorLogId };
}

export default useUploadSocket_;
