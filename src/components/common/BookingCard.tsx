
import {
  Box,
  Card,
  CardContent,
  Typography,
  Stack,
  Avatar,
  Chip,
} from "@mui/material";

import ContentCutIcon from "@mui/icons-material/ContentCut";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

interface BookingCardProps {
  customerName: string;
  barberName: string;
  serviceName: string;
  date: string;
  time: string;
  status: "Confirmed" | "Pending" | "Cancelled";
}

function BookingCard({
  customerName,
  barberName,
  serviceName,
  date,
  time,
  status,
}: BookingCardProps) {
  return (
    <Card
      sx={{
        bgcolor: "#1B1B1B",
        color: "#fff",
        border: "1px solid #303030",
        borderRadius: 3,
      }}
    >
      <CardContent sx={{ p: 3 }}>
        {/* Customer Details */}
        <Stack
          direction="row"
          sx={{ justifyContent: "space-between", alignItems: "center", mb: 2 }}
        >
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
            <Avatar sx={{ bgcolor: "#302719", color: "#D6A84F" }}>
              {customerName.charAt(0).toUpperCase()}
            </Avatar>

            <Box>
              <Typography sx={{ fontWeight: 700 }}>
                {customerName}
              </Typography>

              <Typography color="#999" sx={{ fontSize: 12 }}>
                Barber: {barberName}
              </Typography>
            </Box>
          </Stack>

          <Chip
            label={status}
            size="small"
            sx={{
              bgcolor:
                status === "Confirmed"
                  ? "#183A2A"
                  : status === "Pending"
                    ? "#3B3020"
                    : "#3A2020",
              color:
                status === "Confirmed"
                  ? "#70D69A"
                  : status === "Pending"
                    ? "#E8B85C"
                    : "#EF7777",
            }}
          />
        </Stack>

        {/* Service */}
        <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 2 }}>
          <ContentCutIcon sx={{ color: "#D6A84F" }} />

          <Typography sx={{ fontSize: 14 }}>
            {serviceName}
          </Typography>
        </Stack>

        {/* Date and Time */}
        <Stack direction="row" spacing={3}>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <CalendarMonthIcon sx={{ color: "#888", fontSize: 18 }} />

            <Typography color="#aaa" sx={{ fontSize: 12 }}>
              {date}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <AccessTimeIcon sx={{ color: "#888", fontSize: 18 }} />

            <Typography color="#aaa" sx={{ fontSize: 12 }}>
              {time}
            </Typography>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default BookingCard;
