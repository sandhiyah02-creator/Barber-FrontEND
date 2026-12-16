
import { Box, Typography, Button, Avatar, Stack } from "@mui/material";

import DashboardIcon from "@mui/icons-material/Dashboard";
import ContentCutIcon from "@mui/icons-material/ContentCut";
import PeopleIcon from "@mui/icons-material/People";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import EventIcon from "@mui/icons-material/Event";
import LogoutIcon from "@mui/icons-material/Logout";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/store";
import { logoutAuth } from "../../redux/authSlice";

const menuItems = [
  {
    label: "Dashboard",
    icon: <DashboardIcon />,
    path:"/"
  },
  {
    label: "Services",
    icon: <ContentCutIcon />,
    path:"/services"
  },
  {
    label: "Barbers",
    icon: <PeopleIcon />,
    path:"/barbers"
  },
  {
    label: "Booking",
    icon: <CalendarMonthIcon />,
    path:"/booking"
  },
  {
    label: "My Appointments",
    icon: <EventIcon />,
    path:"/my-appointments"
  },
];

interface CustomerSidebarProps {
  onNavigate?: () => void;
  inDrawer?: boolean;
}

function CustomerSidebar({ onNavigate, inDrawer = false }: CustomerSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const authSession = useSelector((state: RootState) => state.auth.session);
  const displayName =
    authSession?.role === "Customer" && authSession.name
      ? authSession.name
      : "Sathish";
  const displaySubtitle =
    authSession?.role === "Customer" && authSession.email
      ? authSession.email
      : "Customer Account";
  const avatarChar = displayName[0]?.toUpperCase() || "S";
  return (
    <Box
      sx={{
        width: 250,
        minWidth: 250,
        flexShrink: 0,
        position: inDrawer ? "static" : "sticky",
        top: 0,
        height: inDrawer ? "100%" : "100vh",
        overflowY: "auto",
        bgcolor: "#191919",
        borderRight: inDrawer ? "none" : "1px solid #303030",
        p: 3,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Logo */}
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 5 }}>
        <Avatar sx={{ bgcolor: "#D6A84F", color: "#111" }}>
          <ContentCutIcon />
        </Avatar>

        <Typography variant="h6" color="#fff" sx={{ fontWeight: 700 }}>
          StyleCraft
        </Typography>
      </Stack>

      {/* Navigation Items */}
      <Stack spacing={1}>
        {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return(
          <Button
            key={item.label}
            startIcon={item.icon}
            onClick={() => {
              navigate(item.path);
              onNavigate?.();
            }}
            fullWidth
            sx={{
              justifyContent: "flex-start",
              textTransform: "none",
              p: 1.5,
              borderRadius: 2,
              color: isActive ? "#D6A84F" : "#aaa",
              bgcolor: isActive ? "#30291D" : "transparent",
              "&:hover": {
                bgcolor: "#30291D",
                color: "#D6A84F",
              },
            }}
          >
            {item.label}
          </Button>
        );
        })}
      </Stack>

      {/* User Profile + Logout */}
      <Box sx={{ mt: "auto" }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 1.5 }}>
          <Avatar sx={{ bgcolor: "#444" }}>{avatarChar}</Avatar>

          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap color="#fff" sx={{ fontSize: 13, fontWeight: 600 }}>
              {displayName}
            </Typography>

            <Typography noWrap color="#888" sx={{ fontSize: 11 }}>
              {displaySubtitle}
            </Typography>
          </Box>
        </Stack>

        <Button
          fullWidth
          startIcon={<LogoutIcon fontSize="small" />}
          onClick={() => {
            dispatch(logoutAuth());
            navigate("/login");
            onNavigate?.();
          }}
          sx={{
            justifyContent: "flex-start",
            textTransform: "none",
            fontWeight: 600,
            fontSize: 13,
            px: 1.5,
            py: 1,
            borderRadius: 2,
            color: "#F87171",
            border: "1px solid rgba(248, 113, 113, 0.25)",
            "&:hover": {
              bgcolor: "rgba(248, 113, 113, 0.12)",
              borderColor: "#F87171",
            },
          }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );
}

export default CustomerSidebar;
