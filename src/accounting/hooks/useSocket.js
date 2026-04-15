const useSocket = (jobId) => {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    if (!jobId) return;

    const ws = new WebSocket(`wss://your-api/ws?jobId=${jobId}`);

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.jobId === jobId) {
        setProgress(data.progress);
        setStatus(data.status);
      }
    };

    return () => ws.close();
  }, [jobId]);

  return { progress, status };
};
