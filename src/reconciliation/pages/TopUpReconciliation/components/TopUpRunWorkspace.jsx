// --- local ---
import { isRunUploaded } from '../utils/topUpRun';
import TopUpAgentCheck from './TopUpAgentCheck';
import TopUpBucketTabs from './TopUpBucketTabs';
import TopUpRunCard from './TopUpRunCard';
import TopUpRunWorkflow from './TopUpRunWorkflow';
import TopUpUploadedLines from './TopUpUploadedLines';

const TopUpRunWorkspace = ({ run, onCancelled }) => {
  if (!run) return null;

  return (
    <>
      <TopUpRunCard run={run} onCancelled={onCancelled} />
      {isRunUploaded(run) ? (
        <>
          <TopUpAgentCheck run={run} />
          <div className="mt-4">
            <h5 className="mb-2">Uploaded Lines</h5>
            <TopUpUploadedLines run={run} />
          </div>
        </>
      ) : (
        <>
          <TopUpBucketTabs run={run} />
          <TopUpRunWorkflow run={run} />
        </>
      )}
    </>
  );
};

export default TopUpRunWorkspace;
