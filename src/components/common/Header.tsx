import { useEffect, useMemo, useState, type MouseEvent, type ReactNode } from "react";

import {
  Avatar,
  Badge,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  Popover,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";

import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import MenuIcon from "@mui/icons-material/Menu";

import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/store";
import { logoutAuth, setAuthSession } from "../../redux/authSlice";
import { setActiveBarber } from "../../redux/barberSlice";
import type {
  NotificationItem,
  NotificationRole,
} from "../../types/user.types";
import { formatCancelledByLabel } from "../../utils/helpers";
import {
  loadReadNotificationIds as loadReadIds,
  saveReadNotificationIds as saveReadIds,
  syncCurrentUserProfile,
} from "../../services/authService";

const toneColors: Record<
  NotificationItem["tone"],
  { color: string; bg: string }
> = {
  success: { color: "#4ADE80", bg: "rgba(74, 222, 128, 0.14)" },
  warning: { color: "#FBBF24", bg: "rgba(251, 191, 36, 0.14)" },
  error: { color: "#F87171", bg: "rgba(248, 113, 113, 0.14)" },
  info: { color: "#60A5FA", bg: "rgba(96, 165, 250, 0.14)" },
};

function toneIcon(tone: NotificationItem["tone"]): ReactNode {
  switch (tone) {
    case "success":
      return <CheckCircleIcon sx={{ fontSize: 18 }} />;
    case "error":
      return <CancelOutlinedIcon sx={{ fontSize: 18 }} />;
    case "warning":
      return <AccessTimeIcon sx={{ fontSize: 18 }} />;
    default:
      return <EventAvailableIcon sx={{ fontSize: 18 }} />;
  }
}

const pageContent: Record<string, { title: string; subtitle: string }> = {
  "/": {
    title: "Dashboard",
    subtitle: "Manage your haircut appointments",
  },
  "/services": {
    title: "Our Services",
    subtitle: "Choose the perfect service for your style.",
  },
  "/barbers": {
    title: "Our Barbers",
    subtitle: "Meet our professional barbers.",
  },
  "/booking": {
    title: "Book Appointment",
    subtitle: "Choose your service and preferred time.",
  },
  "/my-appointments": {
    title: "My Appointments",
    subtitle: "View and manage your appointments.",
  },
  "/admin/dashboard": {
    title: "Admin Dashboard",
    subtitle: "Monitor bookings, revenue, and salon operations.",
  },
  "/admin/appointments": {
    title: "Manage Appointments",
    subtitle: "Review, confirm, complete, or cancel customer bookings.",
  },
  "/admin/barbers": {
    title: "Manage Barbers",
    subtitle: "Track stylist availability, ratings, and workload.",
  },
  "/admin/customers": {
    title: "Manage Customers",
    subtitle: "View registered salon members and status.",
  },
  "/admin/services": {
    title: "Manage Services",
    subtitle: "Curate treatments, pricing, and cover imagery.",
  },
  "/barber/dashboard": {
    title: "Barber Dashboard",
    subtitle: "Track your upcoming sessions and earnings.",
  },
  "/barber/appointments": {
    title: "My Appointments",
    subtitle: "Manage your assigned client appointments.",
  },
  "/barber/schedule": {
    title: "My Schedule",
    subtitle: "View your daily appointment timeline.",
  },
  "/barber/availability": {
    title: "Availability",
    subtitle: "Configure your working hours and breaks.",
  },
  "/barber/profile": {
    title: "My Profile",
    subtitle: "Manage your stylist profile details.",
  },
};

interface HeaderProps {
  onMenuClick?: () => void;
}

function Header({ onMenuClick }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const appointments = useSelector(
    (state: RootState) => state.appointments.appointments
  );
  const availabilityMap = useSelector(
    (state: RootState) => state.barbers.availabilityMap
  );
  const activeBarber = useSelector(
    (state: RootState) => state.barbers.activeBarber
  );
  const authSession = useSelector((state: RootState) => state.auth.session);
  const authToken = useSelector((state: RootState) => state.auth.token);

  useEffect(() => {
    if (!authToken) return;
    let active = true;

    syncCurrentUserProfile().then(({ session, unauthorized }) => {
      if (!active) return;
      if (unauthorized) {
        dispatch(logoutAuth());
        return;
      }
      if (session) {
        dispatch(setAuthSession(session));
        if (session.role === "Barber") {
          dispatch(setActiveBarber(session.name));
        }
      }
    });

    return () => {
      active = false;
    };
  }, [authToken, dispatch]);

  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [readMap, setReadMap] =
    useState<Record<NotificationRole, string[]>>(loadReadIds);

  const currentPage = pageContent[location.pathname] || pageContent["/"];
  const isAdmin = location.pathname.startsWith("/admin");
  const isBarber = location.pathname.startsWith("/barber");
  const role: NotificationRole = isAdmin
    ? "Admin"
    : isBarber
      ? "Barber"
      : "Customer";
  const matchedUser =
    authSession?.role === role && authSession.name ? authSession : null;
  const avatarInitial = matchedUser?.name
    ? matchedUser.name[0].toUpperCase()
    : isAdmin
      ? "A"
      : isBarber
        ? activeBarber[0] || "B"
        : "S";
  const avatarLabel = matchedUser
    ? `${matchedUser.name}${matchedUser.email ? ` (${matchedUser.email})` : ""}`
    : isAdmin
      ? "Salon Admin"
      : isBarber
        ? activeBarber
        : "Guest Customer";

  const notifications = useMemo<NotificationItem[]>(() => {
    const ordered = [...appointments].reverse();

    if (role === "Customer") {
      return ordered.map((a) => {
        const keyBase = `cust-${a.id}-${a.status}-${a.cancelRequest?.status ?? ""}`;
        if (a.status === "Confirmed") {
          if (a.cancelRequest?.status === "Pending") {
            return {
              id: keyBase,
              title: "Cancel Request Sent",
              message: `Waiting for Salon Admin review for ${a.service}.`,
              meta: `${a.date} · ${a.time}`,
              tone: "warning",
              link: "/my-appointments",
            };
          }
          if (a.cancelRequest?.status === "Rejected") {
            return {
              id: keyBase,
              title: "Cancel Request Declined",
              message: `Salon Admin declined cancellation for ${a.service}. Booking stays confirmed.`,
              meta: `${a.date} · ${a.time}`,
              tone: "error",
              link: "/my-appointments",
            };
          }
          return {
            id: keyBase,
            title: "Your Appointment is Confirmed!",
            message: `${a.service} with ${a.barber}${a.confirmedByName ? ` (Accepted by ${a.confirmedByName})` : ""}.`,
            meta: `${a.date} · ${a.time}`,
            tone: "success",
            link: "/my-appointments",
          };
        }

        if (a.status === "Cancelled") {
          return {
            id: keyBase,
            title: `Cancelled by ${formatCancelledByLabel(a, "Customer")}`,
            message: `${a.service}: ${a.cancellationReason || "No reason provided."}`,
            meta: a.cancelledAt || `${a.date} · ${a.time}`,
            tone: "error",
            link: "/my-appointments",
          };
        }

        if (a.status === "Completed") {
          return {
            id: keyBase,
            title: "Service Completed",
            message: `${a.service} with ${a.barber} is complete.`,
            meta: `${a.date} · ${a.time}`,
            tone: "info",
            link: "/my-appointments",
          };
        }

        return {
          id: keyBase,
          title: "Pending Confirmation",
          message: `${a.service} with ${a.barber} is waiting for approval.`,
          meta: `${a.date} · ${a.time}`,
          tone: "warning",
          link: "/my-appointments",
        };
      });
    }

    if (role === "Admin") {
      const items: NotificationItem[] = [];

      for (const a of ordered) {
        if (a.status === "Confirmed" && a.cancelRequest?.status === "Pending") {
          items.push({
            id: `admin-creq-${a.id}-${a.cancelRequest.requestedAt}`,
            title: "Customer Cancel Request",
            message: `${a.service} (${a.barber}): "${a.cancelRequest.reason}"`,
            meta: a.cancelRequest.requestedAt,
            tone: "warning",
            link: "/admin/appointments",
          });
        } else if (a.status === "Pending") {
          items.push({
            id: `admin-pend-${a.id}`,
            title: "New Booking Request",
            message: `${a.service} assigned to ${a.barber}.`,
            meta: `${a.date} · ${a.time}`,
            tone: "info",
            link: "/admin/appointments",
          });
        } else if (a.status === "Cancelled") {
          items.push({
            id: `admin-canc-${a.id}-${a.cancelledBy ?? ""}`,
            title: `Cancelled by ${formatCancelledByLabel(a, "Admin")}`,
            message: `${a.service}: ${a.cancellationReason || "No reason provided."}`,
            meta: a.cancelledAt || `${a.date} · ${a.time}`,
            tone: "error",
            link: "/admin/appointments",
          });
        }
      }

      for (const [name, online] of Object.entries(availabilityMap)) {
        if (!online) {
          items.push({
            id: `admin-offline-${name}`,
            title: `${name} is Offline`,
            message: `${name} paused booking availability.`,
            meta: "Chair Unavailable",
            tone: "warning",
            link: "/admin/barbers",
          });
        }
      }

      return items;
    }

    // Barber role
    const assigned = ordered.filter(
      (a) => a.barber === activeBarber || a.barber === "Any Available Barber"
    );
    return assigned.map((a) => {
      const id = `barber-${activeBarber}-${a.id}-${a.status}-${a.cancelRequest?.status ?? ""}`;
      if (a.status === "Pending") {
        return {
          id,
          title: "New Booking Waiting",
          message: `${a.service} for ${a.barber} awaits your confirmation.`,
          meta: `${a.date} · ${a.time}`,
          tone: "warning",
          link: "/barber/appointments",
        };
      }
      if (a.status === "Confirmed" && a.cancelRequest?.status === "Pending") {
        return {
          id,
          title: "Cancel Request Sent to Admin",
          message: `Customer asked to cancel ${a.service}: "${a.cancelRequest.reason}"`,
          meta: `${a.date} · ${a.time}`,
          tone: "warning",
          link: "/barber/appointments",
        };
      }
      if (a.status === "Cancelled") {
        return {
          id,
          title: `Cancelled by ${formatCancelledByLabel(a, "Barber")}`,
          message: `${a.service}: ${a.cancellationReason || "No reason provided."}`,
          meta: a.cancelledAt || `${a.date} · ${a.time}`,
          tone: "error",
          link: "/barber/appointments",
        };
      }
      return {
        id,
        title: `Appointment ${a.status}`,
        message: `${a.service} (${a.barber})`,
        meta: `${a.date} · ${a.time}`,
        tone: a.status === "Confirmed" ? "success" : "info",
        link: "/barber/appointments",
      };
    });
  }, [appointments, availabilityMap, activeBarber, role]);

  const readIds = readMap[role];
  const unreadCount = notifications.filter(
    (item) => !readIds.includes(item.id)
  ).length;

  const markAsRead = (ids: string[]) => {
    setReadMap((prev) => {
      const merged = Array.from(new Set([...prev[role], ...ids]));
      const next = { ...prev, [role]: merged };
      saveReadIds(next);
      return next;
    });
  };

  const handleOpen = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleItemClick = (item: NotificationItem) => {
    markAsRead([item.id]);
    handleClose();
    navigate(item.link);
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: { xs: 1.5, sm: 2 },
        flexWrap: "nowrap",
        pb: isAdmin || isBarber ? { xs: 2, md: 2.5 } : 0,
        borderBottom: isAdmin || isBarber ? "1px solid #222" : "none",
      }}
    >
      {/* Mobile Menu + Dynamic title and subtitle */}
      <Stack
        direction="row"
        spacing={1.5}
        sx={{ alignItems: "center", minWidth: 0, flex: 1 }}
      >
        {onMenuClick && (
          <IconButton
            aria-label="Open navigation menu"
            onClick={onMenuClick}
            sx={{
              display: { xs: "inline-flex", md: "none" },
              color: "#D6A84F",
              bgcolor: "#181818",
              border: "1px solid #2C2C2C",
              borderRadius: 2,
              flexShrink: 0,
              "&:hover": { borderColor: "#D6A84F", bgcolor: "#222" },
            }}
          >
            <MenuIcon fontSize="small" />
          </IconButton>
        )}

        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="h5"
            noWrap
            color="white"
            sx={{
              fontWeight: 700,
              fontSize: { xs: "1.125rem", sm: "1.4rem", md: "1.5rem" },
            }}
          >
            {currentPage.title}
          </Typography>

          <Typography
            variant="body2"
            noWrap
            color="text.secondary"
            sx={{ fontSize: { xs: 12, sm: 13 } }}
          >
            {currentPage.subtitle}
          </Typography>
        </Box>
      </Stack>

      {/* Search and profile */}
      <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1, sm: 1.5 }, flexShrink: 0 }}>
        {/* <TextField
          size="small"
          placeholder="Search..."
          sx={{
            "& .MuiOutlinedInput-root": {
              bgcolor: "#181818",
              borderRadius: 2,
              "& fieldset": { borderColor: "#2C2C2C" },
              "&:hover fieldset": { borderColor: "#D6A84F" },
            },
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "#888", fontSize: 19 }} />
                </InputAdornment>
              ),
            },
          }}
        /> */}

        <IconButton
          aria-label="Open notifications"
          onClick={handleOpen}
          sx={{
            color: unreadCount > 0 ? "#D6A84F" : "#DDD",
            bgcolor: "#181818",
            border: unreadCount > 0 ? "1px solid rgba(214, 168, 79, 0.45)" : "1px solid #2C2C2C",
            borderRadius: 2,
            "&:hover": { borderColor: "#D6A84F", color: "#D6A84F" },
          }}
        >
          <Badge
            badgeContent={unreadCount}
            color="error"
            max={9}
            sx={{
              "& .MuiBadge-badge": {
                fontSize: 10,
                fontWeight: 700,
                minWidth: 17,
                height: 17,
              },
            }}
          >
            <NotificationsNoneIcon fontSize="small" />
          </Badge>
        </IconButton>

        <Tooltip title={avatarLabel} arrow>
          <Avatar
            sx={{
              bgcolor: "#D6A84F",
              color: "#111",
              fontWeight: 700,
              border: "2px solid rgba(214, 168, 79, 0.45)",
            }}
          >
            {avatarInitial}
          </Avatar>
        </Tooltip>
      </Box>

      {/* Notifications Popover */}
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              width: { xs: "calc(100vw - 24px)", sm: 370 },
              maxWidth: 370,
              maxHeight: 440,
              bgcolor: "#1B1B1B",
              color: "#fff",
              border: "1px solid #333",
              borderRadius: 3,
              boxShadow: "0 18px 40px rgba(0, 0, 0, 0.55)",
              display: "flex",
              flexDirection: "column",
            },
          },
        }}
      >
        {/* Popover Header */}
        <Stack
          direction="row"
          sx={{
            px: 2.25,
            py: 1.75,
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Typography sx={{ fontWeight: 700, fontSize: 15 }}>
              Notifications
            </Typography>
            <Chip
              size="small"
              label={unreadCount > 0 ? `${unreadCount} new` : "All read"}
              sx={{
                height: 20,
                fontSize: 11,
                fontWeight: 700,
                bgcolor:
                  unreadCount > 0
                    ? "rgba(214, 168, 79, 0.16)"
                    : "rgba(255, 255, 255, 0.08)",
                color: unreadCount > 0 ? "#D6A84F" : "#AAA",
              }}
            />
          </Stack>

          {unreadCount > 0 && (
            <Button
              size="small"
              startIcon={<DoneAllIcon sx={{ fontSize: 14 }} />}
              onClick={() => markAsRead(notifications.map((n) => n.id))}
              sx={{
                color: "#D6A84F",
                textTransform: "none",
                fontWeight: 600,
                fontSize: 12,
              }}
            >
              Mark all read
            </Button>
          )}
        </Stack>

        <Divider sx={{ borderColor: "#2A2A2A" }} />

        {/* Notification List */}
        <Box sx={{ overflowY: "auto", p: 1.25 }}>
          {notifications.length === 0 ? (
            <Box sx={{ py: 4, px: 2, textAlign: "center" }}>
              <NotificationsNoneIcon
                sx={{ fontSize: 34, color: "#555", mb: 0.75 }}
              />
              <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
                You&apos;re all caught up
              </Typography>
              <Typography sx={{ fontSize: 12, color: "#888", mt: 0.35 }}>
                Appointment updates and alerts will appear here.
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1}>
              {notifications.slice(0, 12).map((item) => {
                const unread = !readIds.includes(item.id);
                const palette = toneColors[item.tone];

                return (
                  <Box
                    key={item.id}
                    onClick={() => handleItemClick(item)}
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      cursor: "pointer",
                      bgcolor: unread ? "#151515" : "transparent",
                      border: unread
                        ? "1px solid rgba(214, 168, 79, 0.3)"
                        : "1px solid #262626",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        bgcolor: "#222",
                        borderColor: "#D6A84F",
                      },
                    }}
                  >
                    <Stack direction="row" spacing={1.25} sx={{ alignItems: "flex-start" }}>
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: 1.5,
                          bgcolor: palette.bg,
                          color: palette.color,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          mt: 0.2,
                        }}
                      >
                        {toneIcon(item.tone)}
                      </Box>

                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Stack
                          direction="row"
                          sx={{
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 1,
                          }}
                        >
                          <Typography
                            noWrap
                            sx={{ fontSize: 13, fontWeight: 700, color: "#fff" }}
                          >
                            {item.title}
                          </Typography>

                          {unread && (
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                bgcolor: "#D6A84F",
                                flexShrink: 0,
                              }}
                            />
                          )}
                        </Stack>

                        <Typography
                          sx={{
                            fontSize: 12,
                            color: "#BDBDBD",
                            mt: 0.35,
                            lineHeight: 1.45,
                          }}
                        >
                          {item.message}
                        </Typography>

                        <Typography
                          sx={{ fontSize: 11, color: "#777", mt: 0.5 }}
                        >
                          {item.meta}
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>
                );
              })}
            </Stack>
          )}
        </Box>
      </Popover>
    </Box>
  );
}

export default Header;
