import {
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Avatar,
  Stack,
  Chip,
  Button,
} from "@mui/material";

import DashboardIcon from "@mui/icons-material/Dashboard";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import PersonIcon from "@mui/icons-material/Person";
import ContentCutIcon from "@mui/icons-material/ContentCut";
import LogoutIcon from "@mui/icons-material/Logout";

import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../redux/store";
import { logoutAuth } from "../../redux/authSlice";

const menuItems = [
  {
    title: "Dashboard",
    path: "/barber/dashboard",
    icon: <DashboardIcon />,
  },
  {
    title: "My Appointments",
    path: "/barber/appointments",
    icon: <CalendarMonthIcon />,
  },
  {
    title: "Availability",
    path: "/barber/availability",
    icon: <EventAvailableIcon />,
  },
  {
    title: "My Profile",
    path: "/barber/profile",
    icon: <PersonIcon />,
  },
];

interface BarberSidebarProps {
  onNavigate?: () => void;
  inDrawer?: boolean;
}

const BarberSidebar = ({ onNavigate, inDrawer = false }: BarberSidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();

  const handleLogout = () => {
    dispatch(logoutAuth());
    navigate("/barber/login");
    onNavigate?.();
  };

  return (
    <Box
      sx={{
        width: 256,
        minWidth: 256,
        flexShrink: 0,
        position: inDrawer ? "static" : "sticky",
        top: 0,
        height: inDrawer ? "100%" : "100vh",
        overflowY: "auto",
        bgcolor: "#171717",
        color: "#FFFFFF",
        display: "flex",
        flexDirection: "column",
        borderRight: inDrawer ? "none" : "1px solid #2A2A2A",
        p: 2.5,
      }}
    >
      {/* Brand Logo */}
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 1.5 }}>
        <Avatar
          sx={{
            bgcolor: "#D6A84F",
            color: "#111",
            width: 40,
            height: 40,
            boxShadow: "0 4px 14px rgba(214, 168, 79, 0.3)",
          }}
        >
          <ContentCutIcon fontSize="small" />
        </Avatar>
        <Box>
          <Typography
            variant="h6"
            sx={{
              color: "#fff",
              fontWeight: 700,
              lineHeight: 1.15,
            }}
          >
            StyleCraft
          </Typography>
          <Chip
            size="small"
            label="Barber Studio"
            sx={{
              mt: 0.4,
              height: 20,
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: 0.5,
              bgcolor: "rgba(214, 168, 79, 0.14)",
              color: "#D6A84F",
              border: "1px solid rgba(214, 168, 79, 0.35)",
            }}
          />
        </Box>
      </Stack>

      <Divider sx={{ borderColor: "#262626", my: 2 }} />

      {/* Navigation */}
      <List sx={{ flexGrow: 1, p: 0 }}>
        {menuItems.map((item) => {
          const active = location.pathname === item.path;

          return (
            <ListItemButton
              key={item.path}
              selected={active}
              onClick={() => {
                navigate(item.path);
                onNavigate?.();
              }}
              sx={{
                borderRadius: 2,
                mb: 0.85,
                py: 1.15,
                px: 1.5,
                color: active ? "#D6A84F" : "#BDBDBD",
                border: active
                  ? "1px solid rgba(214, 168, 79, 0.35)"
                  : "1px solid transparent",
                "&.Mui-selected": {
                  bgcolor: "rgba(214, 168, 79, 0.12)",
                },
                "&.Mui-selected:hover": {
                  bgcolor: "rgba(214, 168, 79, 0.18)",
                },
                "&:hover": {
                  bgcolor: "#232323",
                  color: active ? "#D6A84F" : "#FFFFFF",
                },
              }}
            >
              <ListItemIcon
                sx={{
                  color: active ? "#D6A84F" : "#8E8E8E",
                  minWidth: 38,
                }}
              >
                {item.icon}
              </ListItemIcon>

              <ListItemText
                primary={item.title}
                slotProps={{
                  primary: {
                    sx: {
                      fontSize: 14,
                      fontWeight: active ? 700 : 500,
                    },
                  },
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      {/* Logout */}
      <Divider sx={{ borderColor: "#262626", mb: 2 }} />

      <Button
        fullWidth
        startIcon={<LogoutIcon fontSize="small" />}
        onClick={handleLogout}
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
          flexShrink: 0,
          "&:hover": {
            bgcolor: "rgba(248, 113, 113, 0.12)",
            borderColor: "#F87171",
          },
        }}
      >
        Logout
      </Button>
    </Box>
  );
};

export default BarberSidebar;
