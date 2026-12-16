import { useState } from "react";

import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";

import type {
  Appointment,
  CancelledByRole,
} from "../../redux/appointmentSlice";

const presetReasons: Record<CancelledByRole, string[]> = {
  Admin: [
    "Stylist unavailable",
    "Time slot conflict",
    "Salon maintenance",
    "Customer requested cancellation",
  ],
  Barber: [
    "Personal emergency / leave",
    "Schedule conflict",
    "Equipment maintenance",
    "Chair unavailable",
  ],
  Customer: [
    "Change of plans",
    "Rescheduling to another time",
    "Booked wrong service or stylist",
    "Personal emergency",
  ],
};

export interface CancelAppointmentDialogProps {
  appointment: Appointment | null;
  role: CancelledByRole;
  mode?: "cancel" | "request";
  onClose: () => void;
  onConfirm: (id: number | string, reason: string) => void;
}

function CancelAppointmentDialog({
  appointment,
  role,
  mode = "cancel",
  onClose,
  onConfirm,
}: CancelAppointmentDialogProps) {
  const [prevAppointment, setPrevAppointment] = useState<Appointment | null>(
    appointment
  );
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isRequestMode = mode === "request";

  if (appointment !== prevAppointment) {
    setPrevAppointment(appointment);
    if (appointment) {
      setReason("");
      setError(null);
    }
  }

  const handleConfirm = () => {
    const trimmed = reason.trim();
    if (!trimmed) {
      setError("Please select or enter a cancellation reason.");
      return;
    }
    if (appointment) {
      onConfirm(appointment.id, trimmed);
    }
  };

  return (
    <Dialog
      open={Boolean(appointment)}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            bgcolor: "#1B1B1B",
            color: "#fff",
            border: "1px solid #333",
            borderRadius: 3,
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
          <CancelOutlinedIcon
            sx={{ color: isRequestMode ? "#FBBF24" : "#F87171" }}
          />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {isRequestMode
              ? "Request Cancellation from Admin"
              : "Cancel Appointment"}
          </Typography>
        </Stack>
        <IconButton onClick={onClose} sx={{ color: "#aaa" }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider sx={{ borderColor: "#2C2C2C" }} />

      <DialogContent sx={{ pt: 2.5 }}>
        {appointment && (
          <Stack spacing={2.25}>
            {/* Appointment Preview */}
            <Box
              sx={{
                p: 1.75,
                borderRadius: 2,
                bgcolor: "#141414",
                border: "1px solid #2A2A2A",
              }}
            >
              <Typography sx={{ fontWeight: 700, fontSize: 15 }}>
                {appointment.service}
              </Typography>
              <Typography sx={{ fontSize: 13, color: "#9E9E9E", mt: 0.4 }}>
                Barber: {appointment.barber} · {appointment.date} at{" "}
                {appointment.time} · ₹{appointment.price}
              </Typography>
            </Box>

            {error && <Alert severity="error">{error}</Alert>}

            {/* Quick Preset Reasons */}
            <Box>
              <Typography
                sx={{ fontSize: 12, color: "#aaa", fontWeight: 600, mb: 1 }}
              >
                Quick Select Reason
              </Typography>
              <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
                {presetReasons[role].map((preset) => {
                  const selected = reason === preset;
                  return (
                    <Chip
                      key={preset}
                      label={preset}
                      size="small"
                      onClick={() => {
                        setReason(preset);
                        setError(null);
                      }}
                      sx={{
                        cursor: "pointer",
                        fontWeight: 600,
                        bgcolor: selected
                          ? isRequestMode
                            ? "rgba(251, 191, 36, 0.2)"
                            : "rgba(248, 113, 113, 0.2)"
                          : "#151515",
                        color: selected
                          ? isRequestMode
                            ? "#FDE68A"
                            : "#FCA5A5"
                          : "#CFCFCF",
                        border: selected
                          ? isRequestMode
                            ? "1px solid #FBBF24"
                            : "1px solid #F87171"
                          : "1px solid #2E2E2E",
                        "&:hover": {
                          borderColor: isRequestMode ? "#FBBF24" : "#F87171",
                        },
                      }}
                    />
                  );
                })}
              </Stack>
            </Box>

            <TextField
              label={
                isRequestMode
                  ? "Reason for Cancellation Request"
                  : "Cancellation Reason"
              }
              placeholder={
                isRequestMode
                  ? "Tell Admin why you need to cancel this confirmed appointment..."
                  : "Explain why this appointment is being cancelled..."
              }
              multiline
              minRows={2}
              fullWidth
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setError(null);
              }}
            />

            <Typography sx={{ fontSize: 12, color: "#888" }}>
              {isRequestMode
                ? "Since this appointment is already confirmed, your request will be sent to Salon Admin for review."
                : role === "Customer"
                  ? "Your cancellation reason will be recorded on your appointment history."
                  : "The customer will see who cancelled this booking and the reason provided."}
            </Typography>
          </Stack>
        )}
      </DialogContent>

      <Divider sx={{ borderColor: "#2C2C2C" }} />

      <DialogActions sx={{ p: 2, gap: 1 }}>
        <Button
          onClick={onClose}
          sx={{ color: "#aaa", textTransform: "none" }}
        >
          Keep Appointment
        </Button>
        <Button
          variant="contained"
          color={isRequestMode ? "warning" : "error"}
          onClick={handleConfirm}
          sx={{
            textTransform: "none",
            fontWeight: 700,
            borderRadius: 2,
          }}
        >
          {isRequestMode ? "Send Cancel Request" : "Confirm Cancellation"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default CancelAppointmentDialog;
