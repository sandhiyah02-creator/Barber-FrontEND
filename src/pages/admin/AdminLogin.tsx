import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import PortalLogin, { type AuthMode } from "../../components/common/PortalLogin";

function AdminLogin({ initialMode }: { initialMode?: AuthMode }) {
  return (
    <PortalLogin
      role="Admin"
      badge="Admin Suite"
      title="Salon Admin Sign In"
      subtitle="Sign in to manage services, barbers, customers, and bookings"
      icon={<AdminPanelSettingsIcon sx={{ fontSize: 15 }} />}
      demoName="Salon Admin"
      demoEmail="admin@stylecraft.com"
      demoPassword="admin123"
      redirectTo="/admin/dashboard"
      initialMode={initialMode}
    />
  );
}

export default AdminLogin;
