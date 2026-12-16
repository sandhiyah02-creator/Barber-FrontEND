import { type ChangeEvent } from "react";

import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/store";
import {
  setBarberAvailability,
  setBarberBreak,
} from "../../redux/barberSlice";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  Stack,
  Chip,
  Grid,
  Divider,
} from "@mui/material";

import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ContentCutIcon from "@mui/icons-material/ContentCut";

const shiftDays = [
  { day: "Monday", hours: "09:30 AM – 08:30 PM", active: true },
  { day: "Tuesday", hours: "09:30 AM – 08:30 PM", active: true },
  { day: "Wednesday", hours: "09:30 AM – 08:30 PM", active: true },
  { day: "Thursday", hours: "09:30 AM – 08:30 PM", active: true },
  { day: "Friday", hours: "09:30 AM – 09:00 PM", active: true },
  { day: "Saturday", hours: "09:00 AM – 09:00 PM", active: true },
  { day: "Sunday", hours: "10:00 AM – 06:00 PM", active: true },
];

const BarberAvailability = () => {
  const dispatch = useDispatch<AppDispatch>();
  const barberName = useSelector(
    (state: RootState) => state.barbers.activeBarber
  );

  const isAvailable = useSelector(
    (state: RootState) => state.barbers.availabilityMap[barberName] ?? true
  );
  const selectedBreak = useSelector(
    (state: RootState) =>
      state.barbers.breakWindows[barberName] ?? "1:30 PM – 2:15 PM"
  );

  const breakSlots = [
    "1:00 PM – 1:45 PM",
    "1:30 PM – 2:15 PM",
    "2:00 PM – 2:45 PM",
    "No Break",
  ];

  const handleAvailability = (event: ChangeEvent<HTMLInputElement>) => {
    dispatch(
      setBarberAvailability({
        barberName,
        isAvailable: event.target.checked,
      })
    );
  };

  return (
    <Box>
      <Grid container spacing={3}>
        {/* Primary Live Booking Toggle */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Card
            sx={{
              height: "100%",
              background: isAvailable
                ? "linear-gradient(155deg, rgba(74, 222, 128, 0.08) 0%, #191919 48%, #141414 100%)"
                : "linear-gradient(155deg, rgba(248, 113, 113, 0.08) 0%, #191919 48%, #141414 100%)",
              border: isAvailable
                ? "1px solid rgba(74, 222, 128, 0.32)"
                : "1px solid rgba(248, 113, 113, 0.32)",
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack
                direction="row"
                sx={{ justifyContent: "space-between", alignItems: "flex-start" }}
              >
                <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                  <Box
                    sx={{
                      width: 50,
                      height: 50,
                      borderRadius: 2.5,
                      bgcolor: "rgba(214, 168, 79, 0.14)",
                      border: "1px solid rgba(214, 168, 79, 0.35)",
                      color: "#D6A84F",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <EventAvailableIcon sx={{ fontSize: 28 }} />
                  </Box>

                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      Live Chair Status ({barberName})
                    </Typography>
                    <Typography color="text.secondary" variant="body2">
                      Control whether customers can book your chair
                    </Typography>
                  </Box>
                </Stack>

                <Switch
                  checked={isAvailable}
                  onChange={handleAvailability}
                  color={isAvailable ? "success" : "error"}
                />
              </Stack>

              <Divider sx={{ my: 2.5, borderColor: "#282828" }} />

              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: "center", mb: 1.5 }}
              >
                <Chip
                  icon={
                    isAvailable ? (
                      <CheckCircleIcon sx={{ fontSize: 16, color: "#86EFAC" }} />
                    ) : (
                      <CancelOutlinedIcon sx={{ fontSize: 16, color: "#FCA5A5" }} />
                    )
                  }
                  label={
                    isAvailable
                      ? "Available for New Bookings"
                      : "Chair Paused / Unavailable"
                  }
                  sx={{
                    bgcolor: isAvailable
                      ? "rgba(74, 222, 128, 0.16)"
                      : "rgba(248, 113, 113, 0.16)",
                    color: isAvailable ? "#86EFAC" : "#FCA5A5",
                    border: isAvailable
                      ? "1px solid rgba(74, 222, 128, 0.35)"
                      : "1px solid rgba(248, 113, 113, 0.35)",
                    fontWeight: 700,
                  }}
                />
              </Stack>

              <Typography sx={{ color: "#BDBDBD", fontSize: 14, lineHeight: 1.6 }}>
                {isAvailable
                  ? "Customers browsing Booking and Barbers can currently select you for open time slots."
                  : "Your profile will appear paused so no new appointments are scheduled while you are away."}
              </Typography>

              {/* Break Window Selector */}
              <Box sx={{ mt: 3 }}>
                <Stack
                  direction="row"
                  spacing={0.75}
                  sx={{ alignItems: "center", mb: 1.25 }}
                >
                  <AccessTimeIcon sx={{ fontSize: 16, color: "#D6A84F" }} />
                  <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#D6A84F" }}>
                    Daily Break Window
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
                  {breakSlots.map((slot) => {
                    const active = selectedBreak === slot;
                    return (
                      <Chip
                        key={slot}
                        label={slot}
                        onClick={() =>
                          dispatch(
                            setBarberBreak({
                              barberName,
                              breakWindow: slot,
                            })
                          )
                        }
                        sx={{
                          cursor: "pointer",
                          fontWeight: 600,
                          borderRadius: 2,
                          bgcolor: active
                            ? "rgba(214, 168, 79, 0.18)"
                            : "#151515",
                          color: active ? "#D6A84F" : "#BDBDBD",
                          border: active
                            ? "1px solid #D6A84F"
                            : "1px solid #2C2C2C",
                        }}
                      />
                    );
                  })}
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Weekly Studio Schedule */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Card
            sx={{
              height: "100%",
              background: "linear-gradient(160deg, #1E1E1E 0%, #151515 100%)",
              border: "1px solid #2A2A2A",
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack
                direction="row"
                spacing={1.25}
                sx={{ alignItems: "center", mb: 2.25 }}
              >
                <ContentCutIcon sx={{ color: "#D6A84F" }} />
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Weekly Working Hours
                  </Typography>
                  <Typography sx={{ fontSize: 12, color: "#888" }}>
                    Standard salon roster hours
                  </Typography>
                </Box>
              </Stack>

              <Stack spacing={1.25}>
                {shiftDays.map((item) => (
                  <Stack
                    key={item.day}
                    direction="row"
                    sx={{
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 1,
                      px: { xs: 1.5, sm: 2 },
                      py: 1.2,
                      borderRadius: 2,
                      bgcolor: "#141414",
                      border: "1px solid #252525",
                    }}
                  >
                    <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
                      {item.day}
                    </Typography>

                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                      <Typography sx={{ fontSize: 13, color: "#BDBDBD" }}>
                        {item.hours}
                      </Typography>
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          bgcolor: "#4ADE80",
                          boxShadow: "0 0 8px #4ADE80",
                        }}
                      />
                    </Stack>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BarberAvailability;
