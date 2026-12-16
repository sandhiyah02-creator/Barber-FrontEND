import { Box, Chip, Stack, Typography } from "@mui/material";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";

import type { Appointment, CancelledByRole } from "../../types/appointment.types";
import { formatCancelledByLabel } from "../../utils/helpers";

export { formatCancelledByLabel };

interface CancellationNoticeProps {
  appointment: Appointment;
  viewer?: CancelledByRole;
}

function CancellationNotice({
  appointment,
  viewer = "Customer",
}: CancellationNoticeProps) {
  if (appointment.status !== "Cancelled") {
    return null;
  }

  const cancelledByLabel = formatCancelledByLabel(appointment, viewer);
  const reasonText =
    appointment.cancellationReason || "No reason was specified.";

  return (
    <Box
      sx={{
        mt: 2,
        p: 1.75,
        borderRadius: 2,
        bgcolor: "rgba(248, 113, 113, 0.08)",
        border: "1px solid rgba(248, 113, 113, 0.28)",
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
          <CancelOutlinedIcon sx={{ fontSize: 18, color: "#F87171" }} />
          <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#FCA5A5" }}>
            Cancelled by {cancelledByLabel}
          </Typography>
        </Stack>

        {appointment.cancelledAt && (
          <Chip
            size="small"
            label={appointment.cancelledAt}
            sx={{
              height: 22,
              fontSize: 11,
              bgcolor: "rgba(248, 113, 113, 0.14)",
              color: "#FCA5A5",
            }}
          />
        )}
      </Stack>

      <Typography sx={{ fontSize: 13, color: "#E5E7EB", mt: 0.75 }}>
        <Box component="span" sx={{ color: "#FCA5A5", fontWeight: 600 }}>
          Reason:{" "}
        </Box>
        {reasonText}
      </Typography>
    </Box>
  );
}

export default CancellationNotice;

