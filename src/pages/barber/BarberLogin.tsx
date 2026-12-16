import ContentCutIcon from "@mui/icons-material/ContentCut";
import PortalLogin, { type AuthMode } from "../../components/common/PortalLogin";

function BarberLogin({ initialMode }: { initialMode?: AuthMode }) {
  return (
    <PortalLogin
      role="Barber"
      badge="Barber Studio"
      title="Stylist Sign In"
      subtitle="Sign in to view your queue, availability, and client bookings"
      icon={<ContentCutIcon sx={{ fontSize: 15 }} />}
      demoName="Arun"
      demoEmail="arun@stylecraft.com"
      demoPassword="barber123"
      redirectTo="/barber/dashboard"
      initialMode={initialMode}
    />
  );
}

export default BarberLogin;
