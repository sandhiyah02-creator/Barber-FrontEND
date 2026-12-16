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
import EventNoteIcon from "@mui/icons-material/EventNote";
import ContentCutIcon from "@mui/icons-material/ContentCut";
import PeopleIcon from "@mui/icons-material/People";
import MiscellaneousServicesIcon from "@mui/icons-material/MiscellaneousServices";
import LogoutIcon from "@mui/icons-material/Logout";

import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/store";
import { logoutAuth } from "../../redux/authSlice";

const menuItems = [
  {
    title: "Dashboard",
    path: "/admin/dashboard",
    icon: <DashboardIcon />,
  },
  {
    title: "Appointments",
    path: "/admin/appointments",
    icon: <EventNoteIcon />,
  },
  {
    title: "Manage Barbers",
    path: "/admin/barbers",
    icon: <ContentCutIcon />,
  },
  {
    title: "Manage Customers",
    path: "/admin/customers",
    icon: <PeopleIcon />,
  },
  {
    title: "Manage Services",
    path: "/admin/services",
    icon: <MiscellaneousServicesIcon />,
  },
];

interface AdminSidebarProps {
  onNavigate?: () => void;
  inDrawer?: boolean;
}

const AdminSidebar = ({ onNavigate, inDrawer = false }: AdminSidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const authSession = useSelector((state: RootState) => state.auth.session);
  const adminName =
    authSession?.role === "Admin" && authSession.name
      ? authSession.name
      : "Salon Admin";
  const adminSubtitle =
    authSession?.role === "Admin" && authSession.email
      ? authSession.email
      : "Full Access";
  const adminInitial = adminName[0]?.toUpperCase() || "A";

  const handleLogout = () => {
    dispatch(logoutAuth());
    navigate("/admin/login");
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
            label="Admin Suite"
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

      {/* Admin Profile + Logout */}
      <Divider sx={{ borderColor: "#262626", mb: 2 }} />

      <Stack
        direction="row"
        spacing={1.25}
        sx={{
          alignItems: "center",
          p: 1.25,
          mb: 1.25,
          borderRadius: 2,
          bgcolor: "#1F1F1F",
          border: "1px solid #2A2A2A",
        }}
      >
        <Avatar
          sx={{
            width: 34,
            height: 34,
            bgcolor: "#30291D",
            color: "#D6A84F",
            fontSize: 14,
            fontWeight: 700,
            border: "1px solid rgba(214, 168, 79, 0.45)",
          }}
        >
          {adminInitial}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            noWrap
            sx={{ fontSize: 13, fontWeight: 700, color: "#fff" }}
          >
            {adminName}
          </Typography>
          <Typography noWrap sx={{ fontSize: 11, color: "#888" }}>
            {adminSubtitle}
          </Typography>
        </Box>
      </Stack>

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

export default AdminSidebar;
