// --- local ---
import CopyrightNotice from '../CopyrightNotice';

const Footer = () => {
  return (
    <div className="footer out-footer">
      <div className="copyright">
        <CopyrightNotice showVersion />
      </div>
    </div>
  );
};

export default Footer;
