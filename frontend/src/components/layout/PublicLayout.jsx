import { Outlet } from 'react-router-dom';
import PublicNavbar from './PublicNavbar';
import LiveBackground from '../ui/LiveBackground';

const PublicLayout = () => (
  <div className="relative isolate min-h-screen bg-background">
    <LiveBackground />
    <PublicNavbar />
    <div className="relative z-10">
      <Outlet />
    </div>
  </div>
);

export default PublicLayout;
