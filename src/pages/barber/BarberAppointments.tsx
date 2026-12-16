import { useEffect, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Typography,
  Chip,
  Stack,
  Divider,
  Avatar,
  Button,
  TextField,
  InputAdornment,
} from "@mui/material";

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ContentCutIcon from "@mui/icons-material/ContentCut";
import SpaIcon from "@mui/icons-material/Spa";
import SearchIcon from "@mui/icons-material/Search";
import CheckIcon from "@mui/icons-material/Check";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import PersonIcon from "@mui/icons-material/Person";
import PhoneIcon from "@mui/icons-material/Phone";

import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/store";
import {
  cancelAppointment,
  clearAppointmentError,
  fetchBarberAppointmentsThunk,
  updateAppointmentStatus,
  updateAppointmentStatusThunk,
  type Appointment,
} from "../../redux/appointmentSlice";
import { fetchServicesThunk } from "../../redux/serviceSlice";
import CancelAppointmentDialog from "../../components/common/CancelAppointmentDialog";
import CancellationNotice from "../../components/common/CancellationNotice";
import CustomerAddressBanner from "../../components/common/CustomerAddressBanner";

const statusTabs = [
  "All",
  "Pending",
  "Confirmed",
  "Cancel Requests",
  "Completed",
  "Cancelled",
] as const;
type StatusTab = (typeof statusTabs)[number];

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

const BarberAppointments = () => {
  const dispatch = useDispatch<AppDispatch>();
  const activeBarber = useSelector(
    (state: RootState) => state.barbers.activeBarber
  );
  const authSession = useSelector((state: RootState) => state.auth.session);
  const appointments = useSelector(
    (state: RootState) => state.appointments.appointments
  );
  const loading = useSelector(
    (state: RootState) => state.appointments.loading
  );
  const submitting = useSelector(
    (state: RootState) => state.appointments.submitting
  );
  const apiError = useSelector((state: RootState) => state.appointments.error);
  const services = useSelector((state: RootState) => state.services.services);

  useEffect(() => {
    dispatch(fetchBarberAppointmentsThunk());
    dispatch(fetchServicesThunk());
  }, [dispatch]);

  const serviceLookup = useMemo(
    () => Object.fromEntries(services.map((s) => [s.name, s])),
    [services]
  );

  const [selectedTab, setSelectedTab] = useState<StatusTab>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const currentBarberName =
    authSession?.role === "Barber" && authSession.name
      ? authSession.name
      : activeBarber;

  const handleStatusChange = async (
    appointment: Appointment,
    status: Appointment["status"],
    reason?: string
  ) => {
    const actorName = currentBarberName;

    if (appointment.backendId) {
      try {
        const res = await dispatch(
          updateAppointmentStatusThunk({
            id: appointment.backendId,
            status,
            updatedBy: "Barber",
            updatedByName: actorName,
            reason,
          })
        ).unwrap();
        setNotice({
          type: "success",
          message: res.message || `Appointment marked ${status}.`,
        });
      } catch (err) {
        setNotice({
          type: "error",
          message:
            typeof err === "string"
              ? err
              : "Failed to update appointment status.",
        });
      }
      return;
    }

    if (status === "Cancelled") {
      dispatch(
        cancelAppointment({
          id: appointment.id,
          cancelledBy: "Barber",
          cancelledByName: actorName,
          reason,
        })
      );
    } else {
      dispatch(
        updateAppointmentStatus({
          id: appointment.id,
          status,
          updatedBy: "Barber",
          updatedByName: actorName,
        })
      );
    }
  };

  const handleConfirmCancel = async (id: number | string, reason: string) => {
    const target =
      cancelTarget ?? appointments.find((item) => item.id === id) ?? null;
    if (target) {
      await handleStatusChange(target, "Cancelled", reason);
    }
    setCancelTarget(null);
  };

  const myAppointments = useMemo(() => {
    return appointments.filter(
      (appointment) =>
        Boolean(appointment.backendId) ||
        appointment.barber === currentBarberName ||
        appointment.barber === "Any Available Barber"
    );
  }, [appointments, currentBarberName]);

  const filteredAppointments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return [...myAppointments]
      .reverse()
      .filter((item) => {
        if (selectedTab === "Cancel Requests") {
          if (
            !(
              item.status === "Confirmed" &&
              item.cancelRequest?.status === "Pending"
            )
          ) {
            return false;
          }
        } else if (selectedTab !== "All" && item.status !== selectedTab) {
          return false;
        }
        if (!query) return true;
        return (
          item.service.toLowerCase().includes(query) ||
          item.barber.toLowerCase().includes(query) ||
          (item.customerName || "Sathish").toLowerCase().includes(query) ||
          (item.customerPhone || "9876543210").includes(query) ||
          (item.address || "").toLowerCase().includes(query) ||
          String(item.id).includes(query)
        );
      });
  }, [myAppointments, selectedTab, searchQuery]);

  return (
    <Box>
      {(notice || apiError) && (
        <Alert
          severity={notice?.type ?? "error"}
          onClose={() => {
            setNotice(null);
            dispatch(clearAppointmentError());
          }}
          sx={{ mb: 2 }}
        >
          {notice?.message ?? apiError}
        </Alert>
      )}
      {loading && (
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 2 }}>
          <CircularProgress size={16} sx={{ color: "#D6A84F" }} />
          <Typography sx={{ fontSize: 13, color: "#aaa" }}>
            Loading appointments...
          </Typography>
        </Stack>
      )}

      {/* Status Tabs + Search */}
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "stretch", md: "center" },
          mb: 3,
        }}
      >
        <Stack
          direction="row"
          spacing={0.75}
          sx={{
            p: 0.5,
            bgcolor: "#141414",
            border: "1px solid #2E2E2E",
            borderRadius: 2.5,
            flexWrap: "wrap",
            gap: 0.5,
          }}
        >
          {statusTabs.map((tab) => {
            const active = selectedTab === tab;
            const count =
              tab === "All"
                ? myAppointments.length
                : tab === "Cancel Requests"
                  ? myAppointments.filter(
                      (a) =>
                        a.status === "Confirmed" &&
                        a.cancelRequest?.status === "Pending"
                    ).length
                  : myAppointments.filter((a) => a.status === tab).length;

            return (
              <Button
                key={tab}
                size="small"
                onClick={() => setSelectedTab(tab)}
                sx={{
                  px: 1.75,
                  py: 0.65,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: 13,
                  bgcolor: active ? "#D6A84F" : "transparent",
                  color: active ? "#111" : "#BDBDBD",
                  "&:hover": {
                    bgcolor: active ? "#E7BC69" : "rgba(214, 168, 79, 0.1)",
                    color: active ? "#111" : "#fff",
                  },
                }}
              >
                {tab} ({count})
              </Button>
            );
          })}
        </Stack>

        <TextField
          size="small"
          placeholder="Search service or ID..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{
            minWidth: { xs: "100%", md: 250 },
            "& .MuiOutlinedInput-root": {
              bgcolor: "#161616",
              borderRadius: 2.5,
              "& fieldset": { borderColor: "#2E2E2E" },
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
        />
      </Stack>

      {filteredAppointments.length === 0 ? (
        <Card
          sx={{
            background: "linear-gradient(160deg, #1E1E1E 0%, #151515 100%)",
            border: "1px dashed #333",
            borderRadius: 3,
          }}
        >
          <CardContent sx={{ textAlign: "center", py: 6 }}>
            <CalendarMonthIcon
              sx={{ fontSize: 46, color: "#D6A84F", mb: 1.5 }}
            />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              No Appointments Found
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.75 }}>
              {myAppointments.length === 0
                ? "Your assigned customer appointments will appear here."
                : "No appointments match the selected filter."}
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={2.25}>
          {filteredAppointments.map((appointment) => {
            const badge = statusStyles[appointment.status];
            const serviceMeta = serviceLookup[appointment.service];
            const isActive =
              appointment.status !== "Cancelled" &&
              appointment.status !== "Completed";

            return (
              <Card
                key={appointment.id}
                sx={{
                  position: "relative",
                  overflow: "hidden",
                  background:
                    "linear-gradient(160deg, #1E1E1E 0%, #151515 100%)",
                  border: "1px solid #2C2C2C",
                  borderRadius: 3,
                  transition: "all 0.25s ease",
                  "&::before": {
                    content: '""',
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: 0,
                    width: 4,
                    bgcolor: badge.accent,
                  },
                  "&:hover": {
                    borderColor: "#D6A84F",
                    boxShadow: "0 12px 28px rgba(0, 0, 0, 0.35)",
                  },
                }}
              >
                <CardContent sx={{ p: { xs: 2.5, md: 3 }, pl: { xs: 3, md: 3.5 } }}>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    sx={{
                      justifyContent: "space-between",
                      alignItems: { xs: "flex-start", sm: "center" },
                    }}
                  >
                    <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                      <Avatar
                        variant="rounded"
                        src={serviceMeta?.coverImage}
                        alt={appointment.service}
                        sx={{
                          width: 54,
                          height: 54,
                          borderRadius: 2,
                          bgcolor: "#30291D",
                          color: "#D6A84F",
                          border: "1px solid rgba(214, 168, 79, 0.35)",
                        }}
                      >
                        {serviceMeta?.gender === "Women" ? (
                          <SpaIcon />
                        ) : (
                          <ContentCutIcon />
                        )}
                      </Avatar>

                      <Box>
                        <Stack
                          direction="row"
                          spacing={1}
                          sx={{ alignItems: "center", flexWrap: "wrap", gap: 0.75 }}
                        >
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            {appointment.service}
                          </Typography>
                          <Chip
                            size="small"
                            label={`#${appointment.id}`}
                            sx={{
                              height: 22,
                              fontSize: 11,
                              bgcolor: "#242424",
                              color: "#aaa",
                            }}
                          />
                        </Stack>

                        <Stack
                          direction="row"
                          spacing={2}
                          useFlexGap
                          sx={{ alignItems: "center", flexWrap: "wrap", mt: 0.5 }}
                        >
                          <Stack direction="row" spacing={0.6} sx={{ alignItems: "center" }}>
                            <PersonIcon sx={{ fontSize: 15, color: "#D6A84F" }} />
                            <Typography sx={{ fontSize: 13, color: "#CFCFCF" }}>
                              Customer:{" "}
                              <strong>{appointment.customerName || "Sathish"}</strong>
                            </Typography>
                          </Stack>

                          <Stack direction="row" spacing={0.6} sx={{ alignItems: "center" }}>
                            <PhoneIcon sx={{ fontSize: 14, color: "#D6A84F" }} />
                            {appointment.customerPhone ? (
                              <Typography
                                component="a"
                                href={`tel:${appointment.customerPhone}`}
                                sx={{
                                  fontSize: 13,
                                  color: "#CFCFCF",
                                  textDecoration: "none",
                                  fontWeight: 600,
                                  "&:hover": { color: "#D6A84F" },
                                }}
                              >
                                +91 {appointment.customerPhone}
                              </Typography>
                            ) : (
                              <Typography sx={{ fontSize: 13, color: "#888" }}>
                                Mobile not provided
                              </Typography>
                            )}
                          </Stack>
                        </Stack>
                      </Box>
                    </Stack>

                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                      <Typography
                        sx={{ fontWeight: 700, fontSize: 20, color: "#D6A84F" }}
                      >
                        ₹{appointment.price}
                      </Typography>

                      <Chip
                        label={appointment.status}
                        sx={{
                          bgcolor: badge.bg,
                          color: badge.text,
                          border: `1px solid ${badge.border}`,
                          fontWeight: 700,
                        }}
                      />
                    </Stack>
                  </Stack>

                  <Divider sx={{ my: 2, borderColor: "#262626" }} />

                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    sx={{
                      justifyContent: "space-between",
                      alignItems: { xs: "flex-start", sm: "center" },
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={3}
                      useFlexGap
                      sx={{ flexWrap: "wrap" }}
                    >
                      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                        <CalendarMonthIcon sx={{ color: "#D6A84F", fontSize: 18 }} />
                        <Typography sx={{ fontSize: 14 }}>
                          {appointment.date}
                        </Typography>
                      </Stack>

                      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                        <AccessTimeIcon sx={{ color: "#D6A84F", fontSize: 18 }} />
                        <Typography sx={{ fontSize: 14 }}>
                          {appointment.time}
                        </Typography>
                      </Stack>
                    </Stack>

                    {isActive && (
                      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                        {appointment.status === "Pending" && (
                          <Button
                            size="small"
                            variant="outlined"
                            disabled={submitting}
                            startIcon={<CheckIcon sx={{ fontSize: 16 }} />}
                            onClick={() =>
                              handleStatusChange(appointment, "Confirmed")
                            }
                            sx={{
                              color: "#86EFAC",
                              borderColor: "rgba(74, 222, 128, 0.45)",
                              textTransform: "none",
                              fontWeight: 600,
                              borderRadius: 2,
                              "&:hover": {
                                borderColor: "#4ADE80",
                                bgcolor: "rgba(74, 222, 128, 0.12)",
                              },
                            }}
                          >
                            Confirm
                          </Button>
                        )}

                        <Button
                          size="small"
                          variant="outlined"
                          disabled={
                            submitting ||
                            appointment.cancelRequest?.status === "Pending"
                          }
                          startIcon={<DoneAllIcon sx={{ fontSize: 16 }} />}
                          onClick={() =>
                            handleStatusChange(appointment, "Completed")
                          }
                          sx={{
                            color: "#93C5FD",
                            borderColor: "rgba(96, 165, 250, 0.45)",
                            textTransform: "none",
                            fontWeight: 600,
                            borderRadius: 2,
                            "&:hover": {
                              borderColor: "#60A5FA",
                              bgcolor: "rgba(96, 165, 250, 0.12)",
                            },
                            "&.Mui-disabled": {
                              color: "#6B7280",
                              borderColor: "#2E2E2E",
                            },
                          }}
                        >
                          Mark Done
                        </Button>

                        {appointment.cancelRequest?.status !== "Pending" && (
                          <Button
                            size="small"
                            variant="outlined"
                            disabled={submitting}
                            startIcon={<CancelOutlinedIcon sx={{ fontSize: 16 }} />}
                            onClick={() => setCancelTarget(appointment)}
                            sx={{
                              color: "#FCA5A5",
                              borderColor: "rgba(248, 113, 113, 0.45)",
                              textTransform: "none",
                              fontWeight: 600,
                              borderRadius: 2,
                              "&:hover": {
                                borderColor: "#F87171",
                                bgcolor: "rgba(248, 113, 113, 0.12)",
                              },
                            }}
                          >
                            Cancel
                          </Button>
                        )}
                      </Stack>
                    )}
                  </Stack>

                  <CustomerAddressBanner
                    address={appointment.address}
                    location={appointment.location}
                  />

                  {/* Read-only Customer Cancel Request Notice */}
                  {appointment.status === "Confirmed" &&
                    appointment.cancelRequest?.status === "Pending" && (
                      <Box
                        sx={{
                          mt: 2,
                          p: 1.75,
                          borderRadius: 2,
                          bgcolor: "rgba(251, 191, 36, 0.08)",
                          border: "1px solid rgba(251, 191, 36, 0.35)",
                        }}
                      >
                        <Stack
                          direction={{ xs: "column", sm: "row" }}
                          spacing={1}
                          sx={{
                            justifyContent: "space-between",
                            alignItems: { xs: "flex-start", sm: "center" },
                          }}
                        >
                          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                            <AccessTimeIcon sx={{ fontSize: 17, color: "#FBBF24" }} />
                            <Typography
                              sx={{ fontSize: 13, fontWeight: 700, color: "#FDE68A" }}
                            >
                              Customer Raised Cancel Request
                            </Typography>
                            <Chip
                              size="small"
                              label="Read-only"
                              sx={{
                                height: 20,
                                fontSize: 10.5,
                                fontWeight: 700,
                                bgcolor: "rgba(255, 255, 255, 0.08)",
                                color: "#D4D4D8",
                              }}
                            />
                          </Stack>

                          <Chip
                            size="small"
                            label={appointment.cancelRequest.requestedAt}
                            sx={{
                              height: 22,
                              fontSize: 11,
                              bgcolor: "rgba(251, 191, 36, 0.14)",
                              color: "#FDE68A",
                            }}
                          />
                        </Stack>

                        <Typography sx={{ fontSize: 13, color: "#E5E7EB", mt: 0.75 }}>
                          <Box component="span" sx={{ color: "#FDE68A", fontWeight: 600 }}>
                            Reason:{" "}
                          </Box>
                          {appointment.cancelRequest.reason}
                        </Typography>

                        <Typography sx={{ fontSize: 12, color: "#9CA3AF", mt: 0.5 }}>
                          Awaiting Salon Admin decision (Barbers cannot approve or reject cancel requests).
                        </Typography>
                      </Box>
                    )}

                  {appointment.status === "Confirmed" &&
                    appointment.cancelRequest?.status === "Rejected" && (
                      <Box
                        sx={{
                          mt: 2,
                          p: 1.5,
                          borderRadius: 2,
                          bgcolor: "rgba(248, 113, 113, 0.08)",
                          border: "1px solid rgba(248, 113, 113, 0.25)",
                        }}
                      >
                        <Typography sx={{ fontSize: 12.5, color: "#FCA5A5", fontWeight: 600 }}>
                          Customer&apos;s cancel request was declined by Salon Admin (Read-only). Booking remains active.
                        </Typography>
                      </Box>
                    )}

                  <CancellationNotice appointment={appointment} viewer="Barber" />
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}

      <CancelAppointmentDialog
        appointment={cancelTarget}
        role="Barber"
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
      />
    </Box>
  );
};

export default BarberAppointments;
