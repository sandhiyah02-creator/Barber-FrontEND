
import { useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  AvatarGroup,
  Stack,
  Chip,
  Button,
} from "@mui/material";

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ContentCutIcon from "@mui/icons-material/ContentCut";
import PeopleIcon from "@mui/icons-material/People";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AddIcon from "@mui/icons-material/Add";

import CommonButton from "../../components/common/CommonButton";
import { formatCancelledByLabel } from "../../components/common/CancellationNotice";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/store";
import { fetchMyAppointmentsThunk } from "../../redux/appointmentSlice";
import { fetchBarbersThunk } from "../../redux/barberSlice";
import { fetchServicesThunk } from "../../redux/serviceSlice";
import { BARBER_AVATARS } from "../../utils/constants";
import { useNavigate } from "react-router-dom";

const barberAvatarMap: Record<string, string> = BARBER_AVATARS;

function Dashboard() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const appointments = useSelector(
    (state: RootState) => state.appointments.appointments
  );
  const availabilityMap = useSelector(
    (state: RootState) => state.barbers.availabilityMap
  );
  const liveBarbers = useSelector((state: RootState) => state.barbers.barbers);
  const services = useSelector((state: RootState) => state.services.services);
  const servicesLoading = useSelector(
    (state: RootState) => state.services.loading
  );
  const popularServices = services.slice(0, 3);

  useEffect(() => {
    dispatch(fetchMyAppointmentsThunk());
    dispatch(fetchServicesThunk());
    dispatch(fetchBarbersThunk());
  }, [dispatch]);

  const totalAppointments = appointments.length;

  const completedAppointments = appointments.filter(
    (item) => item.status === "Completed"
  ).length;

  const upcomingAppointments = appointments.filter(
    (item) =>
      item.status === "Confirmed" || item.status === "Pending"
  ).length;

  const latestConfirmed = [...appointments]
    .reverse()
    .find((item) => item.status === "Confirmed");

  const bookedBarbers = new Set(
    appointments
      .filter(
        (item) => item.status === "Pending" || item.status === "Confirmed"
      )
      .map((item) => item.barber)
  );

  const availableBarbers = liveBarbers.filter(
    (b) =>
      b.isAvailable !== false &&
      availabilityMap[b.name] !== false &&
      !bookedBarbers.has(b.name)
  ).length;

  const stats = [
    {
      title: "Total Appointments",
      value: totalAppointments,
      subtitle: "All bookings",
      icon: <CalendarMonthIcon />,
      color: "#D6A84F",
      tint: "rgba(214, 168, 79, 0.14)",
      path: "/my-appointments",
    },
    {
      title: "Upcoming Appointments",
      value: upcomingAppointments,
      subtitle: "Confirmed & pending",
      icon: <AccessTimeIcon />,
      color: "#4ADE80",
      tint: "rgba(74, 222, 128, 0.14)",
      path: "/my-appointments",
    },
    {
      title: "Completed Appointments",
      value: completedAppointments,
      subtitle: "Finished sessions",
      icon: <CheckCircleIcon />,
      color: "#60A5FA",
      tint: "rgba(96, 165, 250, 0.14)",
      path: "/my-appointments",
    },
    {
      title: "Available Barbers",
      value: availableBarbers,
      subtitle: `Out of ${liveBarbers.length} stylists`,
      icon: <PeopleIcon />,
      color: "#C084FC",
      tint: "rgba(192, 132, 252, 0.14)",
      path: "/barbers",
    },
  ];

  return (
    <Box>
      {/* Live Confirmation Notification Banner */}
      {latestConfirmed && (
        <Box
          onClick={() => navigate("/my-appointments")}
          sx={{
            mb: 3,
            p: 2,
            borderRadius: 2.5,
            cursor: "pointer",
            bgcolor: "rgba(74, 222, 128, 0.1)",
            border: "1px solid rgba(74, 222, 128, 0.35)",
            transition: "all 0.2s ease",
            "&:hover": {
              bgcolor: "rgba(74, 222, 128, 0.15)",
              borderColor: "#4ADE80",
            },
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
            }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
              <CheckCircleIcon sx={{ color: "#4ADE80", fontSize: 24 }} />
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: 14, color: "#86EFAC" }}>
                  Your appointment is confirmed!
                </Typography>
                <Typography sx={{ fontSize: 13, color: "#D1D5DB" }}>
                  {latestConfirmed.service} with {latestConfirmed.barber} on{" "}
                  {latestConfirmed.date} at {latestConfirmed.time}
                  {latestConfirmed.confirmedBy === "Barber" &&
                  latestConfirmed.confirmedByName
                    ? ` · Accepted by ${latestConfirmed.confirmedByName}`
                    : ""}
                </Typography>
              </Box>
            </Stack>

            <Button
              size="small"
              endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
              sx={{ color: "#86EFAC", textTransform: "none", fontWeight: 700 }}
            >
              View Appointment
            </Button>
          </Stack>
        </Box>
      )}

      {/* Hero Welcome Banner */}
      <Box
        sx={{
          p: { xs: 3, md: 4 },
          mb: 4,
          borderRadius: 3,
          position: "relative",
          overflow: "hidden",
          background:
            "radial-gradient(circle at top right, rgba(214, 168, 79, 0.22) 0%, rgba(48, 39, 25, 0.7) 40%, #171717 100%)",
          border: "1px solid rgba(214, 168, 79, 0.35)",
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.35)",
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={3}
          sx={{
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", md: "center" },
          }}
        >
          <Box>
            <Stack
              direction="row"
              spacing={1}
              sx={{
                display: "inline-flex",
                alignItems: "center",
                px: 1.5,
                py: 0.4,
                mb: 1.5,
                borderRadius: 99,
                bgcolor: "rgba(214, 168, 79, 0.14)",
                border: "1px solid rgba(214, 168, 79, 0.3)",
              }}
            >
              <ContentCutIcon sx={{ fontSize: 14, color: "#D6A84F" }} />
              <Typography
                sx={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: 1,
                  color: "#D6A84F",
                }}
              >
                WELCOME BACK, SATHISH
              </Typography>
            </Stack>

            <Typography
              variant="h4"
              color="white"
              sx={{ fontWeight: 700, lineHeight: 1.2 }}
            >
              Look Sharp. Feel Confident.
            </Typography>

            <Typography
              color="text.secondary"
              sx={{ mt: 1, mb: 3, maxWidth: 520, fontSize: 14 }}
            >
              Here's what's happening with your grooming schedule. Book a fresh
              cut or check your upcoming visits in seconds.
            </Typography>

            <Stack direction="row" spacing={1.5} sx={{ flexWrap: "wrap", gap: 1.5 }}>
              <CommonButton
                label="Book Appointment"
                startIcon={<AddIcon />}
                onClick={() => navigate("/booking")}
              />

              <Button
                variant="outlined"
                onClick={() => navigate("/barbers")}
                sx={{
                  color: "#fff",
                  borderColor: "rgba(255, 255, 255, 0.22)",
                  textTransform: "none",
                  fontWeight: 600,
                  borderRadius: 2,
                  px: 2.5,
                  "&:hover": {
                    borderColor: "#D6A84F",
                    color: "#D6A84F",
                    bgcolor: "rgba(214, 168, 79, 0.08)",
                  },
                }}
              >
                Explore Barbers
              </Button>
            </Stack>
          </Box>

          {/* Right Live Barbers Preview */}
          <Box
            onClick={() => navigate("/barbers")}
            sx={{
              p: 2,
              borderRadius: 2.5,
              bgcolor: "rgba(17, 17, 17, 0.72)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              cursor: "pointer",
              minWidth: { xs: "100%", md: 240 },
              transition: "0.25s",
              "&:hover": {
                borderColor: "#D6A84F",
              },
            }}
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1.5 }}>
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  bgcolor: availableBarbers > 0 ? "#4ADE80" : "#A1A1AA",
                  boxShadow: availableBarbers > 0 ? "0 0 8px #4ADE80" : "none",
                }}
              />
              <Typography sx={{ fontSize: 12, color: "#E5E5E5" }}>
                {availableBarbers} of {liveBarbers.length} Barbers Available
              </Typography>
            </Stack>

            <Stack
              direction="row"
              sx={{ justifyContent: "space-between", alignItems: "center" }}
            >
              <AvatarGroup
                max={4}
                sx={{
                  "& .MuiAvatar-root": {
                    width: 38,
                    height: 38,
                    borderColor: "#171717",
                  },
                }}
              >
                {liveBarbers.map((b) => (
                  <Avatar key={b.id} src={b.avatar} alt={b.name} />
                ))}
              </AvatarGroup>

              <ArrowForwardIcon sx={{ color: "#D6A84F", fontSize: 18 }} />
            </Stack>
          </Box>
        </Stack>
      </Box>

      {/* Statistics */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            lg: "repeat(4, 1fr)",
          },
          gap: 3,
        }}
      >
        {stats.map((item) => (
          <Card
            key={item.title}
            onClick={() => navigate(item.path)}
            sx={{
              background: "linear-gradient(145deg, #1E1E1E 0%, #161616 100%)",
              color: "white",
              border: "1px solid #2C2C2C",
              borderRadius: 3,
              cursor: "pointer",
              position: "relative",
              overflow: "hidden",
              transition: "all 0.25s ease",
              "&::before": {
                content: '""',
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                bgcolor: item.color,
                opacity: 0.85,
              },
              "&:hover": {
                borderColor: item.color,
                transform: "translateY(-4px)",
                boxShadow: "0 12px 26px rgba(0, 0, 0, 0.35)",
              },
            }}
          >
            <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
              <Stack
                direction="row"
                sx={{ justifyContent: "space-between", alignItems: "flex-start" }}
              >
                <Box>
                  <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                    {item.title}
                  </Typography>

                  <Typography variant="h4" sx={{ fontWeight: 700, mt: 1 }}>
                    {item.value}
                  </Typography>

                  <Typography sx={{ fontSize: 12, color: item.color, mt: 0.75 }}>
                    {item.subtitle}
                  </Typography>
                </Box>

                <Avatar
                  sx={{
                    bgcolor: item.tint,
                    color: item.color,
                    border: `1px solid ${item.color}33`,
                    width: 46,
                    height: 46,
                  }}
                >
                  {item.icon}
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Popular services and recent appointments */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "1fr 1fr",
          },
          gap: 3,
          mt: 4,
        }}
      >
        {/* Popular Services */}
        <Card
          sx={{
            bgcolor: "#1B1B1B",
            color: "white",
            border: "1px solid #2E2E2E",
            borderRadius: 3,
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Stack
              direction="row"
              sx={{ justifyContent: "space-between", alignItems: "center", mb: 2.5 }}
            >
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Popular Services
                </Typography>
                <Typography sx={{ fontSize: 12, color: "#888" }}>
                  Top customer favorites
                </Typography>
              </Box>

              <Stack
                direction="row"
                spacing={0.5}
                onClick={() => navigate("/services")}
                sx={{
                  alignItems: "center",
                  cursor: "pointer",
                  color: "#D6A84F",
                  "&:hover": { opacity: 0.85 },
                }}
              >
                <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                  View All
                </Typography>
                <ArrowForwardIcon sx={{ fontSize: 16 }} />
              </Stack>
            </Stack>

            {popularServices.length === 0 ? (
              <Box
                sx={{
                  textAlign: "center",
                  py: 4,
                  px: 2,
                  bgcolor: "#141414",
                  borderRadius: 2.5,
                  border: "1px dashed #2E2E2E",
                }}
              >
                <ContentCutIcon
                  sx={{ fontSize: 42, color: "#D6A84F", opacity: 0.75, mb: 1 }}
                />
                <Typography sx={{ fontWeight: 600 }}>
                  {servicesLoading
                    ? "Loading services..."
                    : "No service available"}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: "block", mt: 0.5 }}
                >
                  {servicesLoading
                    ? "Fetching available salon services."
                    : "Services added by the salon will appear here."}
                </Typography>
              </Box>
            ) : (
            <Stack spacing={1.5}>
              {popularServices.map((service) => (
                <Stack
                  key={service.id}
                  direction="row"
                  onClick={() =>
                    navigate("/booking", { state: { service: service.name } })
                  }
                  sx={{
                    alignItems: "center",
                    justifyContent: "space-between",
                    p: 1.5,
                    bgcolor: "#141414",
                    border: "1px solid #282828",
                    borderRadius: 2.5,
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      borderColor: "#D6A84F",
                      bgcolor: "#211C15",
                    },
                  }}
                >
                  <Stack direction="row" spacing={1.75} sx={{ alignItems: "center" }}>
                    <Avatar
                      variant="rounded"
                      src={service.coverImage}
                      alt={service.name}
                      sx={{
                        width: 48,
                        height: 48,
                        bgcolor: "#30291D",
                        color: "#D6A84F",
                        borderRadius: 2,
                        border: "1px solid rgba(214, 168, 79, 0.25)",
                      }}
                    >
                      <ContentCutIcon />
                    </Avatar>

                    <Box>
                      <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
                        {service.name}
                      </Typography>

                      <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", mt: 0.4 }}>
                        <AccessTimeIcon sx={{ fontSize: 13, color: "#888" }} />
                        <Typography variant="caption" color="text.secondary">
                          {service.duration}
                        </Typography>
                      </Stack>
                    </Box>
                  </Stack>

                  <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    <Typography color="#D6A84F" sx={{ fontWeight: 700, fontSize: 15 }}>
                      ₹{service.price}
                    </Typography>
                    <ArrowForwardIcon sx={{ fontSize: 15, color: "#666" }} />
                  </Stack>
                </Stack>
              ))}
            </Stack>
            )}
          </CardContent>
        </Card>

        {/* Recent Appointments */}
        <Card
          sx={{
            bgcolor: "#1B1B1B",
            color: "white",
            border: "1px solid #2E2E2E",
            borderRadius: 3,
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Stack
              direction="row"
              sx={{ justifyContent: "space-between", alignItems: "center", mb: 2.5 }}
            >
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Recent Appointments
                </Typography>
                <Typography sx={{ fontSize: 12, color: "#888" }}>
                  Latest booking activity
                </Typography>
              </Box>

              <Stack
                direction="row"
                spacing={0.5}
                onClick={() => navigate("/my-appointments")}
                sx={{
                  alignItems: "center",
                  cursor: "pointer",
                  color: "#D6A84F",
                  "&:hover": { opacity: 0.85 },
                }}
              >
                <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                  View All
                </Typography>
                <ArrowForwardIcon sx={{ fontSize: 16 }} />
              </Stack>
            </Stack>

            {appointments.length === 0 ? (
              <Box
                sx={{
                  textAlign: "center",
                  py: 4,
                  px: 2,
                  bgcolor: "#141414",
                  borderRadius: 2.5,
                  border: "1px dashed #2E2E2E",
                }}
              >
                <CalendarMonthIcon
                  sx={{ fontSize: 42, color: "#D6A84F", opacity: 0.75, mb: 1 }}
                />

                <Typography sx={{ fontWeight: 600 }}>
                  No appointments yet
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: "block", mt: 0.5, mb: 2 }}
                >
                  Book your first appointment to see it here.
                </Typography>

                <CommonButton
                  label="Book Now"
                  size="small"
                  sx={{ py: 0.75, px: 2.5 }}
                  onClick={() => navigate("/booking")}
                />
              </Box>
            ) : (
              <Stack spacing={1.5}>
                {[...appointments].reverse().slice(0, 4).map((item) => {
                  const barberImg = barberAvatarMap[item.barber];

                  return (
                    <Stack
                      key={item.id}
                      direction="row"
                      onClick={() => navigate("/my-appointments")}
                      sx={{
                        cursor: "pointer",
                        justifyContent: "space-between",
                        alignItems: "center",
                        p: 1.5,
                        bgcolor: "#141414",
                        border: "1px solid #282828",
                        borderRadius: 2.5,
                        transition: "0.2s",
                        "&:hover": {
                          borderColor: "#3A3A3A",
                        },
                      }}
                    >
                      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                        <Avatar
                          src={barberImg}
                          alt={item.barber}
                          sx={{
                            width: 42,
                            height: 42,
                            bgcolor: "#30291D",
                            color: "#D6A84F",
                            border: "1px solid rgba(214, 168, 79, 0.3)",
                          }}
                        >
                          <ContentCutIcon sx={{ fontSize: 18 }} />
                        </Avatar>

                        <Box>
                          <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
                            {item.service}
                          </Typography>

                          <Typography variant="caption" color="text.secondary">
                            {item.barber} • {item.date} • {item.time}
                          </Typography>

                          {item.status === "Confirmed" && (
                            <Typography
                              variant="caption"
                              sx={{
                                display: "block",
                                color:
                                  item.cancelRequest?.status === "Pending"
                                    ? "#FDE68A"
                                    : "#86EFAC",
                                mt: 0.25,
                              }}
                            >
                              {item.cancelRequest?.status === "Pending"
                                ? "Cancel request sent to Admin (awaiting review)"
                                : "Your appointment is confirmed!"}
                            </Typography>
                          )}

                          {item.status === "Pending" && (
                            <Typography
                              variant="caption"
                              sx={{ display: "block", color: "#FDE68A", mt: 0.25 }}
                            >
                              Pending confirmation · Cancelable until confirmed
                            </Typography>
                          )}

                          {item.status === "Cancelled" && (
                            <Typography
                              variant="caption"
                              sx={{ display: "block", color: "#FCA5A5", mt: 0.25 }}
                            >
                              Cancelled by {formatCancelledByLabel(item, "Customer")}
                              {item.cancellationReason
                                ? ` — ${item.cancellationReason}`
                                : ""}
                            </Typography>
                          )}
                        </Box>
                      </Stack>

                      <Chip
                        size="small"
                        label={item.status}
                        color={
                          item.status === "Confirmed"
                            ? "success"
                            : item.status === "Cancelled"
                              ? "error"
                              : item.status === "Completed"
                                ? "info"
                                : "warning"
                        }
                      />
                    </Stack>
                  );
                })}
              </Stack>
            )}
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}

export default Dashboard;
