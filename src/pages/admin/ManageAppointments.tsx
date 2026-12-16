import { useEffect, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Typography,
  Stack,
  Chip,
  Button,
  Divider,
  Avatar,
  TextField,
  InputAdornment,
} from "@mui/material";

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ContentCutIcon from "@mui/icons-material/ContentCut";
import SpaIcon from "@mui/icons-material/Spa";
import PersonIcon from "@mui/icons-material/Person";
import SearchIcon from "@mui/icons-material/Search";
import CheckIcon from "@mui/icons-material/Check";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";

import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "../../redux/store";
import {
  cancelAppointment,
  clearAppointmentError,
  fetchAdminAppointmentsThunk,
  respondCancelRequest,
  updateAppointmentStatus,
  updateAppointmentStatusThunk,
  type Appointment,
} from "../../redux/appointmentSlice";
import { fetchBarbersThunk } from "../../redux/barberSlice";
import { fetchServicesThunk } from "../../redux/serviceSlice";
import CancelAppointmentDialog from "../../components/common/CancelAppointmentDialog";
import CancellationNotice from "../../components/common/CancellationNotice";
import CustomerAddressBanner from "../../components/common/CustomerAddressBanner";
import TimeSlotsManagerModal from "../../components/admin/TimeSlotsManagerModal";

const barberAvatars: Record<string, string> = {
  Arun: "/images/barbers/arun.jpg",
  Rahul: "/images/barbers/rahul.jpg",
  Karthik: "/images/barbers/karthik.jpg",
  Vijay: "/images/barbers/vijay.jpg",
};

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

const ManageAppointments = () => {
  const dispatch = useDispatch<AppDispatch>();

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
  const liveBarbers = useSelector((state: RootState) => state.barbers.barbers);

  useEffect(() => {
    dispatch(fetchAdminAppointmentsThunk());
    dispatch(fetchBarbersThunk());
    dispatch(fetchServicesThunk());
  }, [dispatch]);

  const serviceLookup = useMemo(
    () => Object.fromEntries(services.map((s) => [s.name, s])),
    [services]
  );

  const [barberFilter, setBarberFilter] = useState<string>("All");
  const [selectedTab, setSelectedTab] = useState<StatusTab>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [slotsOpen, setSlotsOpen] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const scopedAppointments = useMemo(() => {
    if (barberFilter === "All") {
      return appointments;
    }
    return appointments.filter((item) => item.barber === barberFilter);
  }, [appointments, barberFilter]);

  const filteredAppointments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return [...scopedAppointments]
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
          (item.address || "").toLowerCase().includes(query) ||
          String(item.id).includes(query)
        );
      });
  }, [scopedAppointments, selectedTab, searchQuery]);

  const handleStatusChange = async (
    appointment: Appointment,
    status: Appointment["status"],
    reason?: string
  ) => {
    if (appointment.backendId) {
      try {
        const res = await dispatch(
          updateAppointmentStatusThunk({
            id: appointment.backendId,
            status,
            updatedBy: "Admin",
            updatedByName: "Salon Admin",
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
          cancelledBy: "Admin",
          reason,
        })
      );
    } else {
      dispatch(
        updateAppointmentStatus({
          id: appointment.id,
          status,
          updatedBy: "Admin",
          updatedByName: "Salon Admin",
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

  return (
    <Box>
      {(notice || apiError) && (
        <Alert
          severity={notice?.type ?? "error"}
          onClose={() => {
            setNotice(null);
            dispatch(clearAppointmentError());
          }}
          sx={{ mb: 2.5 }}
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
      {/* Stylist Queue Filter Bar */}
      {liveBarbers.length > 0 && (
        <Stack
          direction="row"
          spacing={1}
          sx={{ mb: 2.25, flexWrap: "wrap", gap: 1, alignItems: "center" }}
        >
          <Typography
            sx={{ fontSize: 12.5, color: "#9E9E9E", fontWeight: 600, mr: 0.5 }}
          >
            Stylist Queue:
          </Typography>

          <Chip
            label={`All Barbers (${appointments.length})`}
            onClick={() => setBarberFilter("All")}
            sx={{
              cursor: "pointer",
              fontWeight: 700,
              borderRadius: 2,
              bgcolor: barberFilter === "All" ? "#D6A84F" : "#181818",
              color: barberFilter === "All" ? "#111" : "#CFCFCF",
              border:
                barberFilter === "All"
                  ? "1px solid #D6A84F"
                  : "1px solid #2E2E2E",
            }}
          />

          {liveBarbers.map((stylist) => {
            const selected = barberFilter === stylist.name;
            const count = appointments.filter(
              (a) => a.barber === stylist.name
            ).length;

            return (
              <Chip
                key={stylist.id}
                avatar={
                  <Avatar src={stylist.avatar} alt={stylist.name}>
                    {stylist.name[0]?.toUpperCase()}
                  </Avatar>
                }
                label={`${stylist.name} (${count})`}
                onClick={() => setBarberFilter(stylist.name)}
                sx={{
                  cursor: "pointer",
                  fontWeight: 600,
                  borderRadius: 2,
                  bgcolor: selected ? "rgba(214, 168, 79, 0.18)" : "#181818",
                  color: selected ? "#D6A84F" : "#CFCFCF",
                  border: selected ? "1px solid #D6A84F" : "1px solid #2E2E2E",
                  "&:hover": { borderColor: "#D6A84F" },
                }}
              />
            );
          })}
        </Stack>
      )}

      {/* Filter Bar + Search */}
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
                ? scopedAppointments.length
                : tab === "Cancel Requests"
                  ? scopedAppointments.filter(
                      (a) =>
                        a.status === "Confirmed" &&
                        a.cancelRequest?.status === "Pending"
                    ).length
                  : scopedAppointments.filter((a) => a.status === tab).length;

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

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.25}
          sx={{ alignItems: { xs: "stretch", sm: "center" } }}
        >
          <TextField
            size="small"
            placeholder="Search service, barber, or ID..."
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

          <Button
            variant="outlined"
            startIcon={<AccessTimeIcon />}
            onClick={() => setSlotsOpen(true)}
            sx={{
              color: "#D6A84F",
              borderColor: "rgba(214, 168, 79, 0.55)",
              textTransform: "none",
              fontWeight: 700,
              borderRadius: 2.5,
              px: 2,
              py: 0.9,
              flexShrink: 0,
              "&:hover": {
                borderColor: "#D6A84F",
                bgcolor: "rgba(214, 168, 79, 0.1)",
              },
            }}
          >
            Edit Time Slots
          </Button>
        </Stack>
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
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              No Appointments Found
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 0.75 }}>
              {appointments.length === 0
                ? "Customer bookings will appear here automatically."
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
                  {/* Header Row */}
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
                          width: 56,
                          height: 56,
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
                          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                            <Avatar
                              src={barberAvatars[appointment.barber]}
                              sx={{ width: 20, height: 20 }}
                            >
                              <PersonIcon sx={{ fontSize: 13 }} />
                            </Avatar>
                            <Typography sx={{ fontSize: 13, color: "#BDBDBD" }}>
                              Barber: <strong>{appointment.barber}</strong>
                            </Typography>
                          </Stack>

                          <Stack direction="row" spacing={0.6} sx={{ alignItems: "center" }}>
                            <PersonIcon sx={{ fontSize: 15, color: "#D6A84F" }} />
                            <Typography sx={{ fontSize: 13, color: "#CFCFCF" }}>
                              Customer:{" "}
                              <strong>{appointment.customerName || "Sathish"}</strong>
                            </Typography>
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

                  {/* Meta & Action Controls */}
                  <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={2}
                    sx={{
                      justifyContent: "space-between",
                      alignItems: { xs: "flex-start", md: "center" },
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={3}
                      useFlexGap
                      sx={{ flexWrap: "wrap", alignItems: "center" }}
                    >
                      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                        <CalendarMonthIcon sx={{ fontSize: 18, color: "#D6A84F" }} />
                        <Typography sx={{ fontSize: 14 }}>
                          {appointment.date}
                        </Typography>
                      </Stack>

                      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                        <AccessTimeIcon sx={{ fontSize: 18, color: "#D6A84F" }} />
                        <Typography sx={{ fontSize: 14 }}>
                          {appointment.time}
                        </Typography>
                      </Stack>
                    </Stack>

                    {isActive && (
                      <Stack
                        direction="row"
                        spacing={1}
                        useFlexGap
                        sx={{ flexWrap: "wrap" }}
                      >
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
                          Mark Completed
                        </Button>

                        <Button
                          size="small"
                          variant="outlined"
                          disabled={appointment.cancelRequest?.status === "Pending"}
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
                            "&.Mui-disabled": {
                              color: "#6B7280",
                              borderColor: "#2E2E2E",
                            },
                          }}
                        >
                          Cancel
                        </Button>
                      </Stack>
                    )}
                  </Stack>

                  <CustomerAddressBanner
                    address={appointment.address}
                    location={appointment.location}
                  />

                  {/* Customer Cancel Request Review Box */}
                  {appointment.status === "Confirmed" &&
                    appointment.cancelRequest?.status === "Pending" && (
                      <Box
                        sx={{
                          mt: 2,
                          p: 2,
                          borderRadius: 2,
                          bgcolor: "rgba(251, 191, 36, 0.08)",
                          border: "1px solid rgba(251, 191, 36, 0.35)",
                        }}
                      >
                        <Stack
                          direction={{ xs: "column", md: "row" }}
                          spacing={2}
                          sx={{
                            justifyContent: "space-between",
                            alignItems: { xs: "flex-start", md: "center" },
                          }}
                        >
                          <Box>
                            <Stack
                              direction="row"
                              spacing={1}
                              sx={{ alignItems: "center", flexWrap: "wrap", gap: 0.75 }}
                            >
                              <AccessTimeIcon sx={{ fontSize: 17, color: "#FBBF24" }} />
                              <Typography
                                sx={{ fontSize: 13.5, fontWeight: 700, color: "#FDE68A" }}
                              >
                                Customer Cancellation Request
                              </Typography>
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
                          </Box>

                          <Stack direction="row" spacing={1}>
                            <Button
                              size="small"
                              variant="contained"
                              color="error"
                              startIcon={<CheckIcon sx={{ fontSize: 15 }} />}
                              onClick={() =>
                                dispatch(
                                  respondCancelRequest({
                                    id: appointment.id,
                                    decision: "Approved",
                                  })
                                )
                              }
                              sx={{
                                textTransform: "none",
                                fontWeight: 700,
                                borderRadius: 2,
                              }}
                            >
                              Approve Cancel
                            </Button>

                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() =>
                                dispatch(
                                  respondCancelRequest({
                                    id: appointment.id,
                                    decision: "Rejected",
                                  })
                                )
                              }
                              sx={{
                                color: "#D4D4D8",
                                borderColor: "#444",
                                textTransform: "none",
                                fontWeight: 600,
                                borderRadius: 2,
                                "&:hover": {
                                  borderColor: "#888",
                                  bgcolor: "rgba(255,255,255,0.06)",
                                },
                              }}
                            >
                              Reject
                            </Button>
                          </Stack>
                        </Stack>
                      </Box>
                    )}

                  <CancellationNotice appointment={appointment} viewer="Admin" />
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}

      <CancelAppointmentDialog
        appointment={cancelTarget}
        role="Admin"
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
      />

      <TimeSlotsManagerModal
        open={slotsOpen}
        onClose={() => setSlotsOpen(false)}
      />
    </Box>
  );
};

export default ManageAppointments;
