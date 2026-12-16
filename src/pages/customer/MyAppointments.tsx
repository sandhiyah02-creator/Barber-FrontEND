
import { useEffect, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Rating,
  Stack,
  TextField,
  Typography,
  Avatar,
} from "@mui/material";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState, AppDispatch } from "../../redux/store";
import {
  cancelAppointment,
  cancelMyAppointmentThunk,
  clearAppointmentError,
  fetchMyAppointmentsThunk,
  rateAppointment,
  requestCancellation,
} from "../../redux/appointmentSlice";
import { fetchBarbersThunk } from "../../redux/barberSlice";
import { fetchServicesThunk } from "../../redux/serviceSlice";
import type { Appointment } from "../../types/appointment.types";
import { BARBER_AVATARS, BARBER_ROSTER } from "../../utils/constants";
import { getBarberAverageRating } from "../../utils/helpers";
import { getSignedInCustomerName } from "../../services/authService";

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ContentCutIcon from "@mui/icons-material/ContentCut";
import PersonIcon from "@mui/icons-material/Person";
import AddIcon from "@mui/icons-material/Add";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ReplayIcon from "@mui/icons-material/Replay";
import SpaIcon from "@mui/icons-material/Spa";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import StarIcon from "@mui/icons-material/Star";
import PhoneIcon from "@mui/icons-material/Phone";

import CommonButton from "../../components/common/CommonButton";
import CancelAppointmentDialog from "../../components/common/CancelAppointmentDialog";
import CancellationNotice from "../../components/common/CancellationNotice";
import CustomerAddressBanner from "../../components/common/CustomerAddressBanner";

const ratingLabels: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

const barberAvatars = BARBER_AVATARS;

const statusTabs = ["All", "Upcoming", "Completed", "Cancelled"] as const;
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

function MyAppointments() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<StatusTab>("All");
  const [dialogState, setDialogState] = useState<{
    appointment: Appointment;
    mode: "cancel" | "request";
  } | null>(null);
  const [draftRatings, setDraftRatings] = useState<
    Record<number | string, number>
  >({});
  const [draftReviews, setDraftReviews] = useState<
    Record<number | string, string>
  >({});
  const [editingRatingId, setEditingRatingId] = useState<
    number | string | null
  >(null);
  const [actionNotice, setActionNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const appointments = useSelector(
    (state: RootState) => state.appointments.appointments
  );
  const appointmentsLoading = useSelector(
    (state: RootState) => state.appointments.loading
  );
  const appointmentsError = useSelector(
    (state: RootState) => state.appointments.error
  );
  const liveBarbers = useSelector((state: RootState) => state.barbers.barbers);
  const services = useSelector((state: RootState) => state.services.services);

  useEffect(() => {
    dispatch(fetchMyAppointmentsThunk());
    dispatch(fetchBarbersThunk());
    dispatch(fetchServicesThunk());
  }, [dispatch]);
  const serviceLookup = useMemo(
    () => Object.fromEntries(services.map((s) => [s.name, s])),
    [services]
  );

  const counts = useMemo(
    () => ({
      All: appointments.length,
      Upcoming: appointments.filter(
        (a) => a.status === "Confirmed" || a.status === "Pending"
      ).length,
      Completed: appointments.filter((a) => a.status === "Completed").length,
      Cancelled: appointments.filter((a) => a.status === "Cancelled").length,
    }),
    [appointments]
  );

  const filteredAppointments = useMemo(() => {
    const ordered = [...appointments].reverse();
    if (activeTab === "All") return ordered;
    if (activeTab === "Upcoming") {
      return ordered.filter(
        (a) => a.status === "Confirmed" || a.status === "Pending"
      );
    }
    return ordered.filter((a) => a.status === activeTab);
  }, [appointments, activeTab]);

  const handleDialogConfirm = async (id: number | string, reason: string) => {
    if (!dialogState) return;
    if (dialogState.mode === "cancel") {
      if (dialogState.appointment.backendId) {
        try {
          const res = await dispatch(
            cancelMyAppointmentThunk({
              id: dialogState.appointment.backendId,
              reason,
            })
          ).unwrap();
          setActionNotice({
            type: "success",
            message: res.message || "Appointment cancelled successfully.",
          });
        } catch (err) {
          setActionNotice({
            type: "error",
            message:
              typeof err === "string"
                ? err
                : "Failed to cancel appointment.",
          });
        }
      } else {
        dispatch(
          cancelAppointment({
            id,
            cancelledBy: "Customer",
            reason,
          })
        );
      }
    } else {
      dispatch(
        requestCancellation({
          id,
          reason,
        })
      );
    }
    setDialogState(null);
  };

  return (
    <Box>
      {(actionNotice || appointmentsError) && (
        <Alert
          severity={actionNotice?.type ?? "error"}
          onClose={() => {
            setActionNotice(null);
            dispatch(clearAppointmentError());
          }}
          sx={{ mb: 2.5 }}
        >
          {actionNotice?.message ?? appointmentsError}
        </Alert>
      )}

      {appointmentsLoading && (
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 2 }}>
          <CircularProgress size={16} sx={{ color: "#D6A84F" }} />
          <Typography sx={{ fontSize: 13, color: "#aaa" }}>
            Loading your appointments...
          </Typography>
        </Stack>
      )}
      {/* Top Filter Chips & Book CTA */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          mb: 3,
        }}
      >
        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
          {statusTabs.map((tab) => {
            const active = activeTab === tab;
            return (
              <Chip
                key={tab}
                label={`${tab} (${counts[tab]})`}
                onClick={() => setActiveTab(tab)}
                sx={{
                  px: 0.75,
                  fontWeight: 600,
                  borderRadius: 2,
                  cursor: "pointer",
                  bgcolor: active ? "#D6A84F" : "#1B1B1B",
                  color: active ? "#111" : "#CFCFCF",
                  border: active ? "1px solid #D6A84F" : "1px solid #2E2E2E",
                  "&:hover": {
                    bgcolor: active ? "#E7BC69" : "#252525",
                    borderColor: "#D6A84F",
                  },
                }}
              />
            );
          })}
        </Stack>

        <CommonButton
          label="New Booking"
          size="small"
          startIcon={<AddIcon />}
          sx={{ py: 0.85, px: 2.25 }}
          onClick={() => navigate("/booking")}
        />
      </Stack>

      {filteredAppointments.length === 0 ? (
        <Card
          sx={{
            background: "linear-gradient(160deg, #1E1E1E 0%, #151515 100%)",
            color: "white",
            border: "1px dashed #333",
            borderRadius: 3,
          }}
        >
          <CardContent sx={{ textAlign: "center", py: 7, px: 3 }}>
            <Box
              sx={{
                width: 64,
                height: 64,
                mx: "auto",
                mb: 2,
                borderRadius: "50%",
                bgcolor: "rgba(214, 168, 79, 0.14)",
                border: "1px solid rgba(214, 168, 79, 0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CalendarMonthIcon sx={{ fontSize: 30, color: "#D6A84F" }} />
            </Box>

            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {appointments.length === 0
                ? "No Appointments Yet"
                : `No ${activeTab} Appointments`}
            </Typography>

            <Typography
              color="text.secondary"
              sx={{ mt: 0.75, mb: 3, fontSize: 14 }}
            >
              {appointments.length === 0
                ? "Your scheduled grooming sessions will appear here."
                : "Try switching tabs or book a new appointment."}
            </Typography>

            <CommonButton
              label="Book Appointment"
              startIcon={<AddIcon />}
              onClick={() => navigate("/booking")}
            />
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={2.5}>
          {filteredAppointments.map((appointment) => {
            const serviceMeta = serviceLookup[appointment.service];
            const barberImg = barberAvatars[appointment.barber];
            const badge = statusStyles[appointment.status];
            // Customers can only cancel while Pending (before barber/admin confirms)
            const canCancel = appointment.status === "Pending";
            const confirmedLabel =
              appointment.confirmedBy === "Barber"
                ? appointment.confirmedByName
                  ? `Barber ${appointment.confirmedByName}`
                  : "your barber"
                : appointment.confirmedBy === "Admin"
                  ? "Salon Admin"
                  : appointment.barber !== "Any Available Barber"
                    ? `Barber ${appointment.barber}`
                    : "the salon";

            return (
              <Card
                key={appointment.id}
                sx={{
                  background: "linear-gradient(160deg, #1E1E1E 0%, #151515 100%)",
                  color: "white",
                  border: "1px solid #2E2E2E",
                  borderRadius: 3,
                  position: "relative",
                  overflow: "hidden",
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
                  {/* Header Row: Service Thumbnail + Title + Status Pill */}
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    sx={{
                      justifyContent: "space-between",
                      alignItems: { xs: "flex-start", sm: "center" },
                      gap: 2,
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
                          border: "1px solid rgba(214, 168, 79, 0.3)",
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
                          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: 18 }}>
                            {appointment.service}
                          </Typography>
                          {serviceMeta && (
                            <Typography
                              sx={{
                                fontSize: 11,
                                fontWeight: 600,
                                px: 1,
                                py: 0.2,
                                borderRadius: 99,
                                bgcolor: "rgba(214, 168, 79, 0.14)",
                                color: "#D6A84F",
                              }}
                            >
                              {serviceMeta.gender}
                            </Typography>
                          )}
                        </Stack>

                        <Typography sx={{ fontSize: 12, color: "#888", mt: 0.25 }}>
                          Booking #{String(appointment.id).slice(-6)}
                        </Typography>
                      </Box>
                    </Stack>

                    {/* Status Pill */}
                    <Stack
                      direction="row"
                      spacing={0.75}
                      sx={{
                        alignItems: "center",
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 99,
                        bgcolor: badge.bg,
                        border: `1px solid ${badge.border}`,
                      }}
                    >
                      <Box
                        sx={{
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          bgcolor: badge.accent,
                        }}
                      />
                      <Typography
                        sx={{ fontSize: 12, fontWeight: 700, color: badge.text }}
                      >
                        {appointment.status}
                      </Typography>
                    </Stack>
                  </Stack>

                  {/* Structured Info Grid */}
                  <Box
                    sx={{
                      mt: 2.5,
                      p: 1.75,
                      bgcolor: "#141414",
                      border: "1px solid #282828",
                      borderRadius: 2.5,
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, 1fr)",
                        md: "repeat(4, 1fr)",
                      },
                      gap: 2,
                    }}
                  >
                    <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                      <Avatar
                        src={barberImg}
                        alt={appointment.barber}
                        sx={{
                          width: 34,
                          height: 34,
                          bgcolor: "#30291D",
                          color: "#D6A84F",
                        }}
                      >
                        <PersonIcon fontSize="small" />
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontSize: 11, color: "#888" }}>
                          Appointed Barber
                        </Typography>
                        <Stack
                          direction="row"
                          spacing={0.75}
                          sx={{ alignItems: "center", minWidth: 0 }}
                        >
                          <Typography noWrap sx={{ fontSize: 13, fontWeight: 600 }}>
                            {appointment.barber}
                          </Typography>
                          {(() => {
                            const barberMatch =
                              liveBarbers.find(
                                (b) => b.name === appointment.barber
                              ) ??
                              BARBER_ROSTER.find(
                                (b) => b.name === appointment.barber
                              );
                            if (!barberMatch) return null;
                            const { rating } = getBarberAverageRating(
                              barberMatch.name,
                              barberMatch.rating,
                              appointments
                            );
                            return (
                              <Stack
                                direction="row"
                                spacing={0.25}
                                sx={{ alignItems: "center", flexShrink: 0 }}
                              >
                                <StarIcon sx={{ fontSize: 13, color: "#D6A84F" }} />
                                <Typography
                                  sx={{
                                    fontSize: 11.5,
                                    fontWeight: 700,
                                    color: "#D6A84F",
                                  }}
                                >
                                  {rating}
                                </Typography>
                              </Stack>
                            );
                          })()}
                        </Stack>

                        {(() => {
                          const barberMatch =
                            liveBarbers.find(
                              (b) => b.name === appointment.barber
                            ) ??
                            BARBER_ROSTER.find(
                              (b) => b.name === appointment.barber
                            );
                          const mobile =
                            appointment.barberMobile || barberMatch?.phone;
                          if (!mobile) return null;
                          return (
                            <Stack
                              direction="row"
                              spacing={0.5}
                              sx={{ alignItems: "center", mt: 0.3 }}
                            >
                              <PhoneIcon sx={{ fontSize: 12, color: "#888" }} />
                              <Typography sx={{ fontSize: 11.5, color: "#BDBDBD" }}>
                                +91 {mobile}
                              </Typography>
                            </Stack>
                          );
                        })()}
                      </Box>
                    </Stack>

                    <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                      <CalendarMonthIcon sx={{ color: "#D6A84F", fontSize: 20 }} />
                      <Box>
                        <Typography sx={{ fontSize: 11, color: "#888" }}>
                          Date
                        </Typography>
                        <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                          {appointment.date}
                        </Typography>
                      </Box>
                    </Stack>

                    <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                      <AccessTimeIcon sx={{ color: "#D6A84F", fontSize: 20 }} />
                      <Box>
                        <Typography sx={{ fontSize: 11, color: "#888" }}>
                          Time Slot
                        </Typography>
                        <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                          {appointment.time}
                        </Typography>
                      </Box>
                    </Stack>

                    <Box>
                      <Typography sx={{ fontSize: 11, color: "#888" }}>
                        Total Amount
                      </Typography>
                      <Typography
                        sx={{ fontSize: 16, fontWeight: 700, color: "#D6A84F" }}
                      >
                        ₹{appointment.price}
                      </Typography>
                    </Box>
                  </Box>

                  <CustomerAddressBanner
                    address={appointment.address}
                    location={appointment.location}
                    showDirections={false}
                  />

                  {/* Status Guidance / Confirmation Banner */}
                  {appointment.status === "Confirmed" && (
                    <Box
                      sx={{
                        mt: 2,
                        p: 1.75,
                        borderRadius: 2,
                        bgcolor: "rgba(74, 222, 128, 0.08)",
                        border: "1px solid rgba(74, 222, 128, 0.3)",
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
                          <CheckCircleIcon sx={{ fontSize: 18, color: "#4ADE80" }} />
                          <Typography
                            sx={{ fontSize: 13, fontWeight: 700, color: "#86EFAC" }}
                          >
                            Your appointment is confirmed! Accepted by {confirmedLabel}.
                          </Typography>
                        </Stack>

                        {appointment.confirmedAt && (
                          <Chip
                            size="small"
                            label={appointment.confirmedAt}
                            sx={{
                              height: 22,
                              fontSize: 11,
                              bgcolor: "rgba(74, 222, 128, 0.14)",
                              color: "#86EFAC",
                            }}
                          />
                        )}
                      </Stack>

                      <Typography sx={{ fontSize: 12, color: "#D1D5DB", mt: 0.6 }}>
                        This booking is confirmed and locked in. Please arrive 5 minutes before your slot.
                      </Typography>
                    </Box>
                  )}

                  {appointment.status === "Pending" && (
                    <Box
                      sx={{
                        mt: 2,
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: "rgba(251, 191, 36, 0.08)",
                        border: "1px solid rgba(251, 191, 36, 0.28)",
                      }}
                    >
                      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                        <AccessTimeIcon sx={{ fontSize: 17, color: "#FBBF24" }} />
                        <Typography sx={{ fontSize: 12.5, color: "#FDE68A", fontWeight: 600 }}>
                          Pending barber confirmation — you can cancel this appointment before it is confirmed.
                        </Typography>
                      </Stack>
                    </Box>
                  )}

                  {/* Cancel Request Status Banner (for Confirmed appointments) */}
                  {appointment.status === "Confirmed" &&
                    appointment.cancelRequest?.status === "Pending" && (
                      <Box
                        sx={{
                          mt: 1.5,
                          p: 1.75,
                          borderRadius: 2,
                          bgcolor: "rgba(251, 191, 36, 0.08)",
                          border: "1px solid rgba(251, 191, 36, 0.32)",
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
                              Cancel request sent to Salon Admin — awaiting approval
                            </Typography>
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
                        <Typography sx={{ fontSize: 12.5, color: "#E5E7EB", mt: 0.75 }}>
                          <Box component="span" sx={{ color: "#FDE68A", fontWeight: 600 }}>
                            Requested Reason:{" "}
                          </Box>
                          {appointment.cancelRequest.reason}
                        </Typography>
                      </Box>
                    )}

                  {appointment.status === "Confirmed" &&
                    appointment.cancelRequest?.status === "Rejected" && (
                      <Box
                        sx={{
                          mt: 1.5,
                          p: 1.5,
                          borderRadius: 2,
                          bgcolor: "rgba(248, 113, 113, 0.08)",
                          border: "1px solid rgba(248, 113, 113, 0.28)",
                        }}
                      >
                        <Typography sx={{ fontSize: 12.5, color: "#FCA5A5", fontWeight: 600 }}>
                          Your cancellation request was declined by Salon Admin
                          {appointment.cancelRequest.reviewedAt
                            ? ` (${appointment.cancelRequest.reviewedAt})`
                            : ""}
                          . Your appointment remains confirmed.
                        </Typography>
                      </Box>
                    )}

                  {/* Cancellation Notice (Who cancelled & Reason) */}
                  <CancellationNotice appointment={appointment} viewer="Customer" />

                  {/* Barber Star Rating (Completed Appointments) */}
                  {appointment.status === "Completed" && (
                    <Box
                      sx={{
                        mt: 2,
                        p: 2,
                        borderRadius: 2.5,
                        bgcolor: "rgba(214, 168, 79, 0.06)",
                        border: "1px solid rgba(214, 168, 79, 0.28)",
                      }}
                    >
                      {appointment.rating && editingRatingId !== appointment.id ? (
                        <Stack
                          direction={{ xs: "column", sm: "row" }}
                          spacing={1.5}
                          sx={{
                            justifyContent: "space-between",
                            alignItems: { xs: "flex-start", sm: "center" },
                          }}
                        >
                          <Box>
                            <Stack
                              direction="row"
                              spacing={1}
                              sx={{ alignItems: "center", flexWrap: "wrap", gap: 0.75 }}
                            >
                              <Typography
                                sx={{ fontSize: 13, fontWeight: 700, color: "#D6A84F" }}
                              >
                                Your Rating for {appointment.barber}:
                              </Typography>
                              <Rating
                                value={appointment.rating}
                                readOnly
                                size="small"
                                sx={{ color: "#D6A84F" }}
                              />
                              <Chip
                                size="small"
                                label={`${appointment.rating}/5 · ${ratingLabels[appointment.rating] ?? "Rated"}`}
                                sx={{
                                  height: 22,
                                  fontSize: 11,
                                  fontWeight: 700,
                                  bgcolor: "rgba(214, 168, 79, 0.16)",
                                  color: "#D6A84F",
                                }}
                              />
                            </Stack>

                            {appointment.review && (
                              <Typography
                                sx={{ fontSize: 12.5, color: "#D1D5DB", mt: 0.75 }}
                              >
                                &ldquo;{appointment.review}&rdquo;
                              </Typography>
                            )}
                          </Box>

                          <Button
                            size="small"
                            onClick={() => {
                              setDraftRatings((prev) => ({
                                ...prev,
                                [appointment.id]: appointment.rating ?? 5,
                              }));
                              setDraftReviews((prev) => ({
                                ...prev,
                                [appointment.id]: appointment.review ?? "",
                              }));
                              setEditingRatingId(appointment.id);
                            }}
                            sx={{
                              color: "#D6A84F",
                              textTransform: "none",
                              fontWeight: 600,
                              fontSize: 12,
                            }}
                          >
                            Edit Rating
                          </Button>
                        </Stack>
                      ) : (
                        <Stack spacing={1.5}>
                          <Stack
                            direction={{ xs: "column", sm: "row" }}
                            spacing={1}
                            sx={{
                              justifyContent: "space-between",
                              alignItems: { xs: "flex-start", sm: "center" },
                            }}
                          >
                            <Typography
                              sx={{ fontSize: 13.5, fontWeight: 700, color: "#fff" }}
                            >
                              Rate your experience with {appointment.barber}
                            </Typography>

                            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                              <Rating
                                name={`rate-${appointment.id}`}
                                value={draftRatings[appointment.id] ?? 0}
                                onChange={(_, newValue) => {
                                  if (newValue !== null) {
                                    setDraftRatings((prev) => ({
                                      ...prev,
                                      [appointment.id]: newValue,
                                    }));
                                  }
                                }}
                                sx={{
                                  color: "#D6A84F",
                                  "& .MuiRating-iconEmpty": { color: "#555" },
                                }}
                              />
                              {(draftRatings[appointment.id] ?? 0) > 0 && (
                                <Typography
                                  sx={{
                                    fontSize: 12,
                                    fontWeight: 700,
                                    color: "#D6A84F",
                                  }}
                                >
                                  {ratingLabels[draftRatings[appointment.id]]}
                                </Typography>
                              )}
                            </Stack>
                          </Stack>

                          <Stack
                            direction={{ xs: "column", sm: "row" }}
                            spacing={1.25}
                            sx={{ alignItems: { xs: "stretch", sm: "center" } }}
                          >
                            <TextField
                              size="small"
                              fullWidth
                              placeholder="Write a quick review for your barber (optional)..."
                              value={draftReviews[appointment.id] ?? ""}
                              onChange={(e) =>
                                setDraftReviews((prev) => ({
                                  ...prev,
                                  [appointment.id]: e.target.value,
                                }))
                              }
                              sx={{
                                "& .MuiOutlinedInput-root": {
                                  bgcolor: "#141414",
                                  borderRadius: 2,
                                  fontSize: 13,
                                  "& fieldset": { borderColor: "#2E2E2E" },
                                  "&:hover fieldset": { borderColor: "#D6A84F" },
                                },
                              }}
                            />

                            <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
                              {editingRatingId === appointment.id && (
                                <Button
                                  size="small"
                                  onClick={() => setEditingRatingId(null)}
                                  sx={{ color: "#aaa", textTransform: "none" }}
                                >
                                  Cancel
                                </Button>
                              )}

                              <Button
                                size="small"
                                variant="contained"
                                disabled={!(draftRatings[appointment.id] > 0)}
                                onClick={() => {
                                  dispatch(
                                    rateAppointment({
                                      id: appointment.id,
                                      rating: draftRatings[appointment.id],
                                      review: draftReviews[appointment.id],
                                      customerName: getSignedInCustomerName(),
                                    })
                                  );
                                  setEditingRatingId(null);
                                }}
                                sx={{
                                  bgcolor: "#D6A84F",
                                  color: "#111",
                                  fontWeight: 700,
                                  textTransform: "none",
                                  borderRadius: 2,
                                  px: 2,
                                  "&:hover": { bgcolor: "#E7BC69" },
                                  "&.Mui-disabled": {
                                    bgcolor: "#262626",
                                    color: "#666",
                                  },
                                }}
                              >
                                Submit Rating
                              </Button>
                            </Stack>
                          </Stack>
                        </Stack>
                      )}
                    </Box>
                  )}

                  {/* Actions */}
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={1.5}
                    sx={{
                      justifyContent: "space-between",
                      alignItems: { xs: "flex-end", sm: "center" },
                      mt: 2.25,
                    }}
                  >
                    <Box>
                      {appointment.status === "Confirmed" &&
                        !appointment.cancelRequest && (
                          <Typography sx={{ fontSize: 12, color: "#888" }}>
                            Confirmed bookings require Admin approval to cancel
                          </Typography>
                        )}
                    </Box>

                    <Stack
                      direction="row"
                      spacing={1.25}
                      useFlexGap
                      sx={{ flexWrap: "wrap", justifyContent: "flex-end" }}
                    >
                      {canCancel && (
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<CancelOutlinedIcon />}
                          onClick={() =>
                            setDialogState({ appointment, mode: "cancel" })
                          }
                          sx={{
                            color: "#FCA5A5",
                            borderColor: "rgba(248, 113, 113, 0.4)",
                            textTransform: "none",
                            fontWeight: 600,
                            borderRadius: 2,
                            px: 2,
                            "&:hover": {
                              borderColor: "#F87171",
                              bgcolor: "rgba(248, 113, 113, 0.1)",
                            },
                          }}
                        >
                          Cancel Appointment
                        </Button>
                      )}

                      {appointment.status === "Confirmed" &&
                        appointment.cancelRequest?.status !== "Pending" && (
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<CancelOutlinedIcon />}
                            onClick={() =>
                              setDialogState({ appointment, mode: "request" })
                            }
                            sx={{
                              color: "#FDE68A",
                              borderColor: "rgba(251, 191, 36, 0.45)",
                              textTransform: "none",
                              fontWeight: 600,
                              borderRadius: 2,
                              px: 2,
                              "&:hover": {
                                borderColor: "#FBBF24",
                                bgcolor: "rgba(251, 191, 36, 0.12)",
                              },
                            }}
                          >
                            Raise Cancel Request to Admin
                          </Button>
                        )}

                      {!canCancel && (
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<ReplayIcon />}
                          onClick={() =>
                            navigate("/booking", {
                              state: {
                                service: appointment.service,
                                barber: barberAvatars[appointment.barber]
                                  ? appointment.barber
                                  : undefined,
                              },
                            })
                          }
                          sx={{
                            color: "#D6A84F",
                            borderColor: "rgba(214, 168, 79, 0.4)",
                            textTransform: "none",
                            fontWeight: 600,
                            borderRadius: 2,
                            px: 2,
                            "&:hover": {
                              borderColor: "#D6A84F",
                              bgcolor: "rgba(214, 168, 79, 0.1)",
                            },
                          }}
                        >
                          Book Again
                        </Button>
                      )}
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}

      <CancelAppointmentDialog
        appointment={dialogState?.appointment ?? null}
        role="Customer"
        mode={dialogState?.mode ?? "cancel"}
        onClose={() => setDialogState(null)}
        onConfirm={handleDialogConfirm}
      />
    </Box>
  );
}

export default MyAppointments;
