import { HashLoader } from 'react-spinners';

const CustomLoading = ({ fullscreen = true }) => {
  return (
    <div
      id="custom-loader"
      className={`d-flex justify-content-center align-items-center ${
        fullscreen ? 'vh-100' : 'p-5'
      }`}>
      <HashLoader color={'var(--secondary)'} size={40} loading={true} />
    </div>
  );
};

export default CustomLoading;
