import { useEffect, useMemo } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Stack,
  Chip,
  Button,
  Avatar,
  Grid,
} from "@mui/material";

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ContentCutIcon from "@mui/icons-material/ContentCut";
import SpaIcon from "@mui/icons-material/Spa";
import StarIcon from "@mui/icons-material/Star";
import VerifiedIcon from "@mui/icons-material/Verified";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import PersonIcon from "@mui/icons-material/Person";
import PhoneIcon from "@mui/icons-material/Phone";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";

import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/store";
import {
  fetchBarberAppointmentsThunk,
  type Appointment,
} from "../../redux/appointmentSlice";
import {
  BARBER_ROSTER,
  fetchBarbersThunk,
  getBarberAverageRating,
} from "../../redux/barberSlice";
import { fetchServicesThunk } from "../../redux/serviceSlice";
import { useNavigate } from "react-router-dom";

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

const BarberDashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const authSession = useSelector((state: RootState) => state.auth.session);
  const activeBarber = useSelector(
    (state: RootState) => state.barbers.activeBarber
  );
  const liveBarbers = useSelector((state: RootState) => state.barbers.barbers);
  const barberName =
    authSession?.role === "Barber" && authSession.name
      ? authSession.name
      : activeBarber;
  const matchedRoster =
    liveBarbers.find((b) => b.name === barberName) ??
    BARBER_ROSTER.find((b) => b.name === barberName) ??
    BARBER_ROSTER[0];
  const currentBarber =
    authSession?.role === "Barber" && authSession.name
      ? {
          ...matchedRoster,
          name: authSession.name,
          email: authSession.email || matchedRoster.email,
          phone: authSession.mobile || matchedRoster.phone,
          experience: authSession.experience ?? matchedRoster.experience,
          specialization:
            authSession.specialization || matchedRoster.specialization,
        }
      : matchedRoster;

  useEffect(() => {
    dispatch(fetchBarberAppointmentsThunk());
    dispatch(fetchServicesThunk());
    dispatch(fetchBarbersThunk());
  }, [dispatch]);

  const appointments = useSelector(
    (state: RootState) => state.appointments.appointments
  );
  const services = useSelector((state: RootState) => state.services.services);
  const isChairAvailable = useSelector(
    (state: RootState) => state.barbers.availabilityMap[barberName] ?? true
  );
  const breakWindow = useSelector(
    (state: RootState) =>
      state.barbers.breakWindows[barberName] ?? "1:30 PM – 2:15 PM"
  );

  const serviceLookup = useMemo(
    () => Object.fromEntries(services.map((s) => [s.name, s])),
    [services]
  );

  const myAppointments = appointments.filter(
    (appointment) =>
      appointment.barber === barberName ||
      appointment.barber === "Any Available Barber"
  );

  const totalAppointments = myAppointments.length;
  const pendingAppointments = myAppointments.filter(
    (appointment) => appointment.status === "Pending"
  ).length;
  const completedAppointments = myAppointments.filter(
    (appointment) => appointment.status === "Completed"
  ).length;
  const upcomingAppointments = myAppointments.filter(
    (appointment) =>
      appointment.status === "Pending" ||
      appointment.status === "Confirmed"
  ).length;

  const earnedRevenue = myAppointments
    .filter((a) => a.status === "Completed")
    .reduce((sum, a) => sum + a.price, 0);
  const cancelRequestCount = myAppointments.filter(
    (a) => a.status === "Confirmed" && a.cancelRequest?.status === "Pending"
  ).length;

  const stats = [
    {
      title: "Total Appointments",
      value: totalAppointments,
      subtitle: "Assigned sessions",
      icon: <CalendarMonthIcon />,
      color: "#D6A84F",
      tint: "rgba(214, 168, 79, 0.14)",
    },
    {
      title: "Active Queue",
      value: upcomingAppointments,
      subtitle: "Confirmed & pending",
      icon: <AccessTimeIcon />,
      color: "#4ADE80",
      tint: "rgba(74, 222, 128, 0.14)",
    },
    {
      title: "Pending Approval",
      value: pendingAppointments,
      subtitle: "Awaiting confirmation",
      icon: <PendingActionsIcon />,
      color: "#FBBF24",
      tint: "rgba(251, 191, 36, 0.14)",
    },
    {
      title: "Completed Earnings",
      value: `₹${earnedRevenue}`,
      subtitle: `${completedAppointments} completed cuts`,
      icon: <CurrencyRupeeIcon />,
      color: "#60A5FA",
      tint: "rgba(96, 165, 250, 0.14)",
    },
  ];

  const recentAppointments = [...myAppointments].reverse().slice(0, 5);

  return (
    <Box>
      {/* Stylist Hero Welcome Banner */}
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
            <Stack direction="row" spacing={2.25} sx={{ alignItems: "center" }}>
              <Avatar
                src={currentBarber.avatar}
                alt={barberName}
                sx={{
                  width: 72,
                  height: 72,
                  border: "3px solid #D6A84F",
                  boxShadow: "0 8px 24px rgba(0, 0, 0, 0.45)",
                }}
              />

              <Box>
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: "center", flexWrap: "wrap", gap: 0.75, mb: 0.75 }}
                >
                  <Chip
                    size="small"
                    icon={<StarIcon sx={{ fontSize: 14, color: "#D6A84F" }} />}
                    label={`${
                      getBarberAverageRating(
                        currentBarber.name,
                        currentBarber.rating,
                        appointments
                      ).rating
                    } Rated`}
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
                    label={
                      !isChairAvailable
                        ? "Chair Paused"
                        : upcomingAppointments > 0
                          ? `${upcomingAppointments} In Queue`
                          : "Chair Ready"
                    }
                    sx={{
                      bgcolor: isChairAvailable
                        ? "rgba(74, 222, 128, 0.14)"
                        : "rgba(248, 113, 113, 0.14)",
                      color: isChairAvailable ? "#86EFAC" : "#FCA5A5",
                      border: isChairAvailable
                        ? "1px solid rgba(74, 222, 128, 0.35)"
                        : "1px solid rgba(248, 113, 113, 0.35)",
                      fontWeight: 600,
                      fontSize: 11,
                    }}
                  />
                  {cancelRequestCount > 0 && (
                    <Chip
                      size="small"
                      onClick={() => navigate("/barber/appointments")}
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

                <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: "#fff" }}>
                    Welcome back, {barberName}
                  </Typography>
                  <VerifiedIcon sx={{ fontSize: 20, color: "#D6A84F" }} />
                </Stack>

                <Typography sx={{ color: "#B8B2A6", mt: 0.4, fontSize: 14 }}>
                  {currentBarber.role} · {currentBarber.specialization} ·{" "}
                  {currentBarber.experience} Years Experience
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1.5} sx={{ flexWrap: "wrap", gap: 1 }}>
              <Button
                variant="contained"
                startIcon={<CalendarMonthIcon />}
                onClick={() => navigate("/barber/appointments")}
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
                My Queue
              </Button>

              <Button
                variant="outlined"
                startIcon={<EventAvailableIcon />}
                onClick={() => navigate("/barber/availability")}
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
                Availability
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {stats.map((stat) => (
          <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={stat.title}>
            <Card
              onClick={() => navigate("/barber/appointments")}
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

      {/* Lower Two-Column Grid */}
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
                Bookings assigned to your chair
              </Typography>
            </Box>

            <Button
              size="small"
              endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
              onClick={() => navigate("/barber/appointments")}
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
              <CardContent sx={{ textAlign: "center", py: 5 }}>
                <ContentCutIcon
                  sx={{ fontSize: 42, color: "#D6A84F", mb: 1.5 }}
                />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  No Appointments Yet
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                  Your assigned customer appointments will appear here.
                </Typography>
              </CardContent>
            </Card>
          ) : (
            <Stack spacing={1.75}>
              {recentAppointments.map((appointment) => {
                const badge = statusStyles[appointment.status];
                const serviceMeta = serviceLookup[appointment.service];

                return (
                  <Card
                    key={appointment.id}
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
                            alt={appointment.service}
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
                              {appointment.service}
                            </Typography>

                            <Stack
                              direction="row"
                              spacing={2}
                              useFlexGap
                              sx={{ mt: 0.4, flexWrap: "wrap" }}
                            >
                              <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                                <PersonIcon sx={{ color: "#D6A84F", fontSize: 14 }} />
                                <Typography sx={{ fontSize: 12, color: "#CFCFCF" }}>
                                  {appointment.customerName || "Customer"}
                                </Typography>
                              </Stack>

                              {appointment.customerPhone && (
                                <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                                  <PhoneIcon sx={{ color: "#D6A84F", fontSize: 13 }} />
                                  <Typography
                                    component="a"
                                    href={`tel:${appointment.customerPhone}`}
                                    sx={{
                                      fontSize: 12,
                                      color: "#CFCFCF",
                                      textDecoration: "none",
                                      "&:hover": { color: "#D6A84F" },
                                    }}
                                  >
                                    +91 {appointment.customerPhone}
                                  </Typography>
                                </Stack>
                              )}

                              <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                                <CalendarMonthIcon
                                  sx={{ color: "#D6A84F", fontSize: 14 }}
                                />
                                <Typography sx={{ fontSize: 12, color: "#999" }}>
                                  {appointment.date}
                                </Typography>
                              </Stack>

                              <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                                <AccessTimeIcon
                                  sx={{ color: "#D6A84F", fontSize: 14 }}
                                />
                                <Typography sx={{ fontSize: 12, color: "#999" }}>
                                  {appointment.time}
                                </Typography>
                              </Stack>
                            </Stack>

                            {appointment.status === "Confirmed" &&
                              appointment.cancelRequest?.status === "Pending" && (
                                <Typography
                                  sx={{
                                    fontSize: 11.5,
                                    color: "#FDE68A",
                                    mt: 0.5,
                                    fontWeight: 600,
                                  }}
                                >
                                  Cancel request raised to Admin:{" "}
                                  {appointment.cancelRequest.reason} (Read-only)
                                </Typography>
                              )}
                          </Box>
                        </Stack>

                        <Stack
                          direction="row"
                          spacing={1.5}
                          sx={{ alignItems: "center" }}
                        >
                          <Typography
                            sx={{ fontWeight: 700, color: "#D6A84F", fontSize: 16 }}
                          >
                            ₹{appointment.price}
                          </Typography>

                          <Chip
                            size="small"
                            label={appointment.status}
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

        {/* Stylist Shift & Craft Snapshot */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <Stack
            direction="row"
            sx={{ justifyContent: "space-between", alignItems: "center", mb: 2 }}
          >
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Chair Summary
              </Typography>
              <Typography sx={{ fontSize: 12, color: "#888" }}>
                Your studio profile & shift overview
              </Typography>
            </Box>

            <Button
              size="small"
              endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
              onClick={() => navigate("/barber/profile")}
              sx={{ color: "#D6A84F", textTransform: "none", fontWeight: 600 }}
            >
              Edit Profile
            </Button>
          </Stack>

          <Card
            sx={{
              background: "linear-gradient(160deg, #1E1E1E 0%, #151515 100%)",
              border: "1px solid #2A2A2A",
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Stack spacing={2}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2.5,
                    bgcolor: "#141414",
                    border: "1px solid #262626",
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 2,
                  }}
                >
                  <Box>
                    <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                      <ContentCutIcon sx={{ fontSize: 14, color: "#D6A84F" }} />
                      <Typography sx={{ fontSize: 11, color: "#888" }}>
                        Specialty
                      </Typography>
                    </Stack>
                    <Typography sx={{ fontSize: 14, fontWeight: 700, mt: 0.5 }}>
                      {currentBarber.specialization}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      borderTop: { xs: "1px solid #262626", sm: "none" },
                      borderLeft: { xs: "none", sm: "1px solid #262626" },
                      pt: { xs: 1.5, sm: 0 },
                      pl: { xs: 0, sm: 2 },
                    }}
                  >
                    <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                      <WorkspacePremiumIcon sx={{ fontSize: 15, color: "#D6A84F" }} />
                      <Typography sx={{ fontSize: 11, color: "#888" }}>
                        Experience
                      </Typography>
                    </Stack>
                    <Typography sx={{ fontSize: 14, fontWeight: 700, mt: 0.5 }}>
                      {currentBarber.experience} Years
                    </Typography>
                  </Box>
                </Box>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2.5,
                    bgcolor: "#141414",
                    border: "1px solid #262626",
                  }}
                >
                  <Stack
                    direction="row"
                    sx={{ justifyContent: "space-between", alignItems: "center" }}
                  >
                    <Box>
                      <Typography sx={{ fontSize: 12, color: "#888" }}>
                        Studio Hours · Break: {breakWindow}
                      </Typography>
                      <Typography sx={{ fontSize: 14, fontWeight: 700, mt: 0.35 }}>
                        09:30 AM – 08:30 PM
                      </Typography>
                    </Box>

                    <Chip
                      size="small"
                      icon={
                        <CheckCircleIcon
                          sx={{
                            fontSize: 14,
                            color: isChairAvailable ? "#86EFAC" : "#FCA5A5",
                          }}
                        />
                      }
                      label={isChairAvailable ? "Active Shift" : "Paused"}
                      sx={{
                        bgcolor: isChairAvailable
                          ? "rgba(74, 222, 128, 0.14)"
                          : "rgba(248, 113, 113, 0.14)",
                        color: isChairAvailable ? "#86EFAC" : "#FCA5A5",
                        border: isChairAvailable
                          ? "1px solid rgba(74, 222, 128, 0.35)"
                          : "1px solid rgba(248, 113, 113, 0.35)",
                        fontWeight: 600,
                        fontSize: 11,
                      }}
                    />
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BarberDashboard;
