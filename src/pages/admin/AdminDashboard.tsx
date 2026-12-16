import { useEffect, useMemo } from "react";

import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Stack,
  Chip,
  Button,
  Avatar,
} from "@mui/material";

import EventNoteIcon from "@mui/icons-material/EventNote";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ContentCutIcon from "@mui/icons-material/ContentCut";
import SpaIcon from "@mui/icons-material/Spa";
import StarIcon from "@mui/icons-material/Star";
import MiscellaneousServicesIcon from "@mui/icons-material/MiscellaneousServices";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import PersonIcon from "@mui/icons-material/Person";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../redux/store";
import {
  fetchAdminAppointmentsThunk,
  type Appointment,
} from "../../redux/appointmentSlice";
import {
  fetchBarbersThunk,
  getBarberAverageRating,
} from "../../redux/barberSlice";
import { BARBER_AVATARS } from "../../utils/constants";
import { fetchServicesThunk } from "../../redux/serviceSlice";

const statusStyles: Record<
  Appointment["status"],
  { accent: string; bg: string; border: string; text: string }
> = {
  Confirmed: {
    accent: "#4ADE80",
    bg: "rgba(74, 222, 128, 0.14)",
    border: "rgba(74, 222, 128, 0.35)",
    text: "#86EFAC",
  },
  Pending: {
    accent: "#FBBF24",
    bg: "rgba(251, 191, 36, 0.14)",
    border: "rgba(251, 191, 36, 0.35)",
    text: "#FDE68A",
  },
  Completed: {
    accent: "#60A5FA",
    bg: "rgba(96, 165, 250, 0.14)",
    border: "rgba(96, 165, 250, 0.35)",
    text: "#93C5FD",
  },
  Cancelled: {
    accent: "#F87171",
    bg: "rgba(248, 113, 113, 0.14)",
    border: "rgba(248, 113, 113, 0.35)",
    text: "#FCA5A5",
  },
};

const AdminDashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const appointments = useSelector(
    (state: RootState) => state.appointments.appointments
  );
  const services = useSelector((state: RootState) => state.services.services);
  const liveBarbers = useSelector((state: RootState) => state.barbers.barbers);
  const availabilityMap = useSelector(
    (state: RootState) => state.barbers.availabilityMap
  );

  useEffect(() => {
    dispatch(fetchAdminAppointmentsThunk());
    dispatch(fetchServicesThunk());
    dispatch(fetchBarbersThunk());
  }, [dispatch]);

  const serviceLookup = useMemo(
    () => Object.fromEntries(services.map((s) => [s.name, s])),
    [services]
  );
  const barberAvatars = useMemo(
    () => ({
      ...BARBER_AVATARS,
      ...Object.fromEntries(
        liveBarbers.filter((b) => b.avatar).map((b) => [b.name, b.avatar])
      ),
    }),
    [liveBarbers]
  );

  const totalAppointments = appointments.length;
  const pendingAppointments = appointments.filter(
    (item) => item.status === "Pending"
  ).length;
  const confirmedAppointments = appointments.filter(
    (item) => item.status === "Confirmed"
  ).length;
  const completedAppointments = appointments.filter(
    (item) => item.status === "Completed"
  ).length;
  const cancelRequestCount = appointments.filter(
    (item) =>
      item.status === "Confirmed" && item.cancelRequest?.status === "Pending"
  ).length;

  const totalRevenue = appointments
    .filter((item) => item.status === "Completed")
    .reduce((total, item) => total + item.price, 0);

  const availableBarbersCount = liveBarbers.filter(
    (barber) =>
      barber.isAvailable !== false &&
      availabilityMap[barber.name] !== false &&
      !appointments.some(
        (a) =>
          a.barber === barber.name &&
          (a.status === "Pending" || a.status === "Confirmed")
      )
  ).length;

  const stats = [
    {
      title: "Total Appointments",
      value: totalAppointments,
      subtitle: `${confirmedAppointments} confirmed active`,
      icon: <EventNoteIcon />,
      color: "#D6A84F",
      tint: "rgba(214, 168, 79, 0.14)",
      path: "/admin/appointments",
    },
    {
      title: "Pending Requests",
      value: pendingAppointments,
      subtitle: "Awaiting confirmation",
      icon: <PendingActionsIcon />,
      color: "#FBBF24",
      tint: "rgba(251, 191, 36, 0.14)",
      path: "/admin/appointments",
    },
    {
      title: "Completed Services",
      value: completedAppointments,
      subtitle: "Finished sessions",
      icon: <CheckCircleIcon />,
      color: "#4ADE80",
      tint: "rgba(74, 222, 128, 0.14)",
      path: "/admin/appointments",
    },
    {
      title: "Total Revenue",
      value: `₹${totalRevenue}`,
      subtitle: "From completed bookings",
      icon: <CurrencyRupeeIcon />,
      color: "#60A5FA",
      tint: "rgba(96, 165, 250, 0.14)",
      path: "/admin/services",
    },
  ];

  const recentAppointments = [...appointments].reverse().slice(0, 5);

  return (
    <Box>
      {/* Hero Salon Command Banner */}
      <Card
        sx={{
          mb: 3.5,
          background:
            "linear-gradient(135deg, #2B2214 0%, #1B1812 52%, #141414 100%)",
          border: "1px solid rgba(214, 168, 79, 0.32)",
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={3}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", md: "center" },
            }}
          >
            <Box>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1 }}>
                <Chip
                  size="small"
                  icon={<TrendingUpIcon sx={{ fontSize: 15, color: "#D6A84F" }} />}
                  label="Salon Operations Live"
                  sx={{
                    bgcolor: "rgba(214, 168, 79, 0.14)",
                    color: "#D6A84F",
                    border: "1px solid rgba(214, 168, 79, 0.35)",
                    fontWeight: 700,
                    fontSize: 11,
                  }}
                />
                <Chip
                  size="small"
                  label={`${availableBarbersCount}/${liveBarbers.length} Barbers Free`}
                  sx={{
                    bgcolor: "rgba(74, 222, 128, 0.14)",
                    color: "#86EFAC",
                    border: "1px solid rgba(74, 222, 128, 0.35)",
                    fontWeight: 600,
                    fontSize: 11,
                  }}
                />
                {cancelRequestCount > 0 && (
                  <Chip
                    size="small"
                    onClick={() => navigate("/admin/appointments")}
                    label={`${cancelRequestCount} Cancel Request${cancelRequestCount > 1 ? "s" : ""}`}
                    sx={{
                      cursor: "pointer",
                      bgcolor: "rgba(251, 191, 36, 0.16)",
                      color: "#FDE68A",
                      border: "1px solid rgba(251, 191, 36, 0.4)",
                      fontWeight: 700,
                      fontSize: 11,
                    }}
                  />
                )}
              </Stack>

              <Typography variant="h5" sx={{ fontWeight: 700, color: "#fff" }}>
                Welcome back, Salon Manager
              </Typography>

              <Typography sx={{ color: "#B8B2A6", mt: 0.5, fontSize: 14 }}>
                {services.length} curated services active ·{" "}
                {pendingAppointments + confirmedAppointments} active bookings in queue
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.5} sx={{ flexWrap: "wrap", gap: 1 }}>
              <Button
                variant="contained"
                startIcon={<MiscellaneousServicesIcon />}
                onClick={() => navigate("/admin/services")}
                sx={{
                  bgcolor: "#D6A84F",
                  color: "#111",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: 2,
                  px: 2.25,
                  "&:hover": { bgcolor: "#E7BC69" },
                }}
              >
                Manage Services
              </Button>

              <Button
                variant="outlined"
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate("/admin/appointments")}
                sx={{
                  color: "#D6A84F",
                  borderColor: "rgba(214, 168, 79, 0.55)",
                  fontWeight: 600,
                  textTransform: "none",
                  borderRadius: 2,
                  px: 2.25,
                  "&:hover": {
                    borderColor: "#D6A84F",
                    bgcolor: "rgba(214, 168, 79, 0.1)",
                  },
                }}
              >
                All Bookings
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* KPI Stat Cards */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {stats.map((stat) => (
          <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={stat.title}>
            <Card
              onClick={() => navigate(stat.path)}
              sx={{
                cursor: "pointer",
                background: "linear-gradient(160deg, #1E1E1E 0%, #151515 100%)",
                border: "1px solid #2A2A2A",
                borderRadius: 3,
                transition: "all 0.25s ease",
                "&:hover": {
                  borderColor: "#D6A84F",
                  transform: "translateY(-4px)",
                  boxShadow: "0 12px 28px rgba(214, 168, 79, 0.12)",
                },
              }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Stack
                  direction="row"
                  sx={{ justifyContent: "space-between", alignItems: "flex-start" }}
                >
                  <Box>
                    <Typography sx={{ fontSize: 13, color: "#9E9E9E", fontWeight: 500 }}>
                      {stat.title}
                    </Typography>

                    <Typography
                      variant="h4"
                      sx={{ fontWeight: 700, mt: 1, color: "#fff" }}
                    >
                      {stat.value}
                    </Typography>

                    <Typography sx={{ fontSize: 12, color: stat.color, mt: 0.75 }}>
                      {stat.subtitle}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      width: 46,
                      height: 46,
                      borderRadius: 2.5,
                      bgcolor: stat.tint,
                      border: `1px solid ${stat.color}44`,
                      color: stat.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {stat.icon}
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Lower Two-Column Dashboard Grid */}
      <Grid container spacing={3}>
        {/* Recent Appointments */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <Stack
            direction="row"
            sx={{ justifyContent: "space-between", alignItems: "center", mb: 2 }}
          >
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Recent Appointments
              </Typography>
              <Typography sx={{ fontSize: 12, color: "#888" }}>
                Latest customer bookings across all stylists
              </Typography>
            </Box>

            <Button
              size="small"
              endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
              onClick={() => navigate("/admin/appointments")}
              sx={{ color: "#D6A84F", textTransform: "none", fontWeight: 600 }}
            >
              View All
            </Button>
          </Stack>

          {recentAppointments.length === 0 ? (
            <Card
              sx={{
                background: "linear-gradient(160deg, #1E1E1E 0%, #151515 100%)",
                border: "1px dashed #333",
                borderRadius: 3,
              }}
            >
              <CardContent sx={{ py: 5, textAlign: "center" }}>
                <Typography color="text.secondary">
                  No appointments booked yet. Customer bookings will appear here.
                </Typography>
              </CardContent>
            </Card>
          ) : (
            <Stack spacing={1.75}>
              {recentAppointments.map((item) => {
                const badge = statusStyles[item.status];
                const serviceMeta = serviceLookup[item.service];

                return (
                  <Card
                    key={item.id}
                    sx={{
                      position: "relative",
                      overflow: "hidden",
                      background:
                        "linear-gradient(160deg, #1D1D1D 0%, #151515 100%)",
                      border: "1px solid #2A2A2A",
                      borderRadius: 2.5,
                      transition: "all 0.2s ease",
                      "&::before": {
                        content: '""',
                        position: "absolute",
                        top: 0,
                        bottom: 0,
                        left: 0,
                        width: 4,
                        bgcolor: badge.accent,
                      },
                      "&:hover": { borderColor: "#D6A84F" },
                    }}
                  >
                    <CardContent sx={{ p: 2, pl: 2.5, "&:last-child": { pb: 2 } }}>
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={2}
                        sx={{
                          justifyContent: "space-between",
                          alignItems: { xs: "flex-start", sm: "center" },
                        }}
                      >
                        <Stack direction="row" spacing={1.75} sx={{ alignItems: "center" }}>
                          <Avatar
                            variant="rounded"
                            src={serviceMeta?.coverImage}
                            alt={item.service}
                            sx={{
                              width: 48,
                              height: 48,
                              borderRadius: 2,
                              bgcolor: "#30291D",
                              color: "#D6A84F",
                              border: "1px solid rgba(214, 168, 79, 0.3)",
                            }}
                          >
                            {serviceMeta?.gender === "Women" ? (
                              <SpaIcon fontSize="small" />
                            ) : (
                              <ContentCutIcon fontSize="small" />
                            )}
                          </Avatar>

                          <Box>
                            <Typography sx={{ fontWeight: 700, fontSize: 15 }}>
                              {item.service}
                            </Typography>

                            <Stack
                              direction="row"
                              spacing={1.5}
                              useFlexGap
                              sx={{
                                flexWrap: "wrap",
                                alignItems: "center",
                                mt: 0.4,
                              }}
                            >
                              <Stack
                                direction="row"
                                spacing={0.6}
                                sx={{ alignItems: "center" }}
                              >
                                <Avatar
                                  src={barberAvatars[item.barber]}
                                  sx={{ width: 18, height: 18 }}
                                >
                                  <PersonIcon sx={{ fontSize: 12 }} />
                                </Avatar>
                                <Typography sx={{ fontSize: 12, color: "#BDBDBD" }}>
                                  {item.barber}
                                </Typography>
                              </Stack>

                              <Stack
                                direction="row"
                                spacing={0.5}
                                sx={{ alignItems: "center" }}
                              >
                                <CalendarMonthIcon
                                  sx={{ fontSize: 13, color: "#D6A84F" }}
                                />
                                <Typography sx={{ fontSize: 12, color: "#999" }}>
                                  {item.date}
                                </Typography>
                              </Stack>

                              <Stack
                                direction="row"
                                spacing={0.5}
                                sx={{ alignItems: "center" }}
                              >
                                <AccessTimeIcon
                                  sx={{ fontSize: 13, color: "#D6A84F" }}
                                />
                                <Typography sx={{ fontSize: 12, color: "#999" }}>
                                  {item.time}
                                </Typography>
                              </Stack>
                            </Stack>
                          </Box>
                        </Stack>

                        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                          <Typography
                            sx={{ fontWeight: 700, color: "#D6A84F", fontSize: 16 }}
                          >
                            ₹{item.price}
                          </Typography>

                          <Chip
                            size="small"
                            label={item.status}
                            sx={{
                              bgcolor: badge.bg,
                              color: badge.text,
                              border: `1px solid ${badge.border}`,
                              fontWeight: 700,
                              fontSize: 11,
                            }}
                          />
                        </Stack>
                      </Stack>
                    </CardContent>
                  </Card>
                );
              })}
            </Stack>
          )}
        </Grid>

        {/* Barber Live Status Panel */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <Stack
            direction="row"
            sx={{ justifyContent: "space-between", alignItems: "center", mb: 2 }}
          >
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Stylist Availability
              </Typography>
              <Typography sx={{ fontSize: 12, color: "#888" }}>
                Real-time chair status from active bookings
              </Typography>
            </Box>

            <Button
              size="small"
              endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
              onClick={() => navigate("/admin/barbers")}
              sx={{ color: "#D6A84F", textTransform: "none", fontWeight: 600 }}
            >
              Manage
            </Button>
          </Stack>

          <Card
            sx={{
              background: "linear-gradient(160deg, #1E1E1E 0%, #151515 100%)",
              border: "1px solid #2A2A2A",
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 2.25 }}>
              {liveBarbers.length === 0 ? (
                <Box
                  sx={{
                    p: 3,
                    textAlign: "center",
                    borderRadius: 2,
                    bgcolor: "#141414",
                    border: "1px dashed #2E2E2E",
                  }}
                >
                  <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
                    No barbers registered yet
                  </Typography>
                  <Typography sx={{ fontSize: 12, color: "#888", mt: 0.5, mb: 1.5 }}>
                    Add barbers in Manage Barbers to view live availability.
                  </Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => navigate("/admin/barbers")}
                    sx={{
                      color: "#D6A84F",
                      borderColor: "#D6A84F",
                      textTransform: "none",
                      fontWeight: 600,
                    }}
                  >
                    Go to Manage Barbers
                  </Button>
                </Box>
              ) : (
              <Stack spacing={1.5}>
                {liveBarbers.map((barber) => {
                  const isOnline =
                    barber.isAvailable !== false &&
                    availabilityMap[barber.name] !== false;
                  const activeCount = appointments.filter(
                    (a) =>
                      a.barber === barber.name &&
                      (a.status === "Pending" || a.status === "Confirmed")
                  ).length;
                  const busy = activeCount > 0;

                  return (
                    <Stack
                      key={barber.id}
                      direction="row"
                      sx={{
                        justifyContent: "space-between",
                        alignItems: "center",
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: "#141414",
                        border: "1px solid #262626",
                      }}
                    >
                      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                        <Avatar
                          src={barber.avatar}
                          alt={barber.name}
                          sx={{
                            width: 44,
                            height: 44,
                            bgcolor: "#30291D",
                            color: "#D6A84F",
                            border: "2px solid rgba(214, 168, 79, 0.5)",
                          }}
                        >
                          <PersonIcon fontSize="small" />
                        </Avatar>
                        <Box>
                          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                            <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                              {barber.name}
                            </Typography>
                            <Stack
                              direction="row"
                              spacing={0.25}
                              sx={{ alignItems: "center" }}
                            >
                              <StarIcon sx={{ fontSize: 13, color: "#D6A84F" }} />
                              <Typography sx={{ fontSize: 12, color: "#D6A84F", fontWeight: 600 }}>
                                {
                                  getBarberAverageRating(
                                    barber.name,
                                    barber.rating,
                                    appointments
                                  ).rating
                                }
                              </Typography>
                            </Stack>
                          </Stack>
                          <Typography sx={{ fontSize: 12, color: "#888" }}>
                            {barber.specialization || barber.role}
                            {busy ? ` · ${activeCount} active` : ""}
                          </Typography>
                        </Box>
                      </Stack>

                      <Stack
                        direction="row"
                        spacing={0.75}
                        sx={{
                          alignItems: "center",
                          px: 1.25,
                          py: 0.45,
                          borderRadius: 99,
                          bgcolor: !isOnline
                            ? "rgba(248, 113, 113, 0.14)"
                            : busy
                              ? "rgba(255, 255, 255, 0.06)"
                              : "rgba(74, 222, 128, 0.14)",
                          border: !isOnline
                            ? "1px solid rgba(248, 113, 113, 0.35)"
                            : busy
                              ? "1px solid rgba(255, 255, 255, 0.14)"
                              : "1px solid rgba(74, 222, 128, 0.35)",
                        }}
                      >
                        <Box
                          sx={{
                            width: 7,
                            height: 7,
                            borderRadius: "50%",
                            bgcolor: !isOnline
                              ? "#F87171"
                              : busy
                                ? "#A1A1AA"
                                : "#4ADE80",
                            boxShadow:
                              !isOnline || busy ? "none" : "0 0 8px #4ADE80",
                          }}
                        />
                        <Typography
                          sx={{
                            fontSize: 11,
                            fontWeight: 600,
                            color: !isOnline
                              ? "#FCA5A5"
                              : busy
                                ? "#D4D4D8"
                                : "#86EFAC",
                          }}
                        >
                          {!isOnline
                            ? "Unavailable"
                            : busy
                              ? "Busy"
                              : "Available"}
                        </Typography>
                      </Stack>
                    </Stack>
                  );
                })}
              </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminDashboard;
