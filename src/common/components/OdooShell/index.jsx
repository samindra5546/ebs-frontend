import BranchProvider from '../../../accounting/context/BranchProvider';
import MenuProvider from '../../../context/MenuProvider';
import OdooNavbar from './OdooNavbar';

// Odoo-pattern shell chrome. Mounts the exact same two providers the old
// `NavigationPanels` did (MenuProvider + BranchProvider) so every reused
// systray component (ProfileMenu, BranchSwitchModal, NotificationToggle)
// finds the context it expects.
const OdooShell = () => (
  <MenuProvider>
    <BranchProvider>
      <OdooNavbar />
    </BranchProvider>
  </MenuProvider>
);

export default OdooShell;
