import PersonIcon from "@mui/icons-material/Person";
import PortalLogin, { type AuthMode } from "../../components/common/PortalLogin";

function CustomerLogin({ initialMode }: { initialMode?: AuthMode }) {
  return (
    <PortalLogin
      role="Customer"
      badge="Customer Portal"
      title="Welcome to StyleCraft"
      subtitle="Sign in to book appointments and manage your grooming visits"
      icon={<PersonIcon sx={{ fontSize: 15 }} />}
      demoName="Sathish"
      demoEmail="sathish@gmail.com"
      demoPassword="customer123"
      redirectTo="/"
      initialMode={initialMode}
    />
  );
}

export default CustomerLogin;
