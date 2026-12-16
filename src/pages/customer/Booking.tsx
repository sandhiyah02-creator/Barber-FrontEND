
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../redux/store";
import {
  addAppointment,
  createAppointmentThunk,
} from "../../redux/appointmentSlice";
import { fetchServicesThunk } from "../../redux/serviceSlice";

import {
  Alert,
  Autocomplete,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  InputAdornment,
  Stack,
  TextField,
  Typography,
  createFilterOptions,
} from "@mui/material";

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PersonIcon from "@mui/icons-material/Person";
import ContentCutIcon from "@mui/icons-material/ContentCut";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import SearchIcon from "@mui/icons-material/Search";
import SpaIcon from "@mui/icons-material/Spa";
import StarIcon from "@mui/icons-material/Star";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

import CommonButton from "../../components/common/CommonButton";
import type { ServiceGender, WeekDay } from "../../types/appointment.types";
import type { GeoLocationCoords } from "../../types/user.types";
import { setAuthSession } from "../../redux/authSlice";
import { fetchBarbersThunk } from "../../redux/barberSlice";
import {
  WEEK_DAY_LABELS,
  WEEK_DAYS,
} from "../../utils/constants";
import {
  buildGoogleMapsDirectionsUrl,
  getBarberAverageRating,
  getCurrentBrowserLocation,
  getSlotsForDate,
} from "../../utils/helpers";
import {
  getTodayIsoDate,
  getWeekDateMapByOffset,
  getWeekDayFromDate,
  getWeekOffsetForDate,
} from "../../utils/dateUtils";
import { getSignedInCustomerContact as loadCustomerContact } from "../../services/authService";

const genderFilters: Array<"All" | ServiceGender> = ["All", "Men", "Women"];

interface BookingBarberOption {
  name: string;
  role: string;
  avatar: string;
  baseRating: number;
}

const filterBarbers = createFilterOptions<BookingBarberOption>({
  stringify: (option) => `${option.name} ${option.role}`,
});

function Booking() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const services = useSelector((state: RootState) => state.services.services);
  const weeklySlots = useSelector(
    (state: RootState) => state.slots.weeklySlots
  );
  const dateOverrides = useSelector(
    (state: RootState) => state.slots.dateOverrides
  );
  const appointments = useSelector(
    (state: RootState) => state.appointments.appointments
  );
  const bookingSubmitting = useSelector(
    (state: RootState) => state.appointments.submitting
  );
  const availabilityMap = useSelector(
    (state: RootState) => state.barbers.availabilityMap
  );
  const rawBarbers = useSelector((state: RootState) => state.barbers.barbers);
  const barbers = useMemo<BookingBarberOption[]>(
    () =>
      rawBarbers.map((b) => ({
        name: b.name,
        role: b.specialization || b.role,
        avatar: b.avatar,
        baseRating: b.rating,
      })),
    [rawBarbers]
  );

  useEffect(() => {
    dispatch(fetchServicesThunk());
    dispatch(fetchBarbersThunk());
  }, [dispatch]);
  const navigationState = location.state as {
    barber?: string;
    service?: string;
  } | null;
  const preselectedBarber = navigationState?.barber;
  const preselectedService = navigationState?.service;

  const [service, setService] = useState(
    services.some((item) => item.name === preselectedService)
      ? (preselectedService as string)
      : ""
  );
  const [serviceGender, setServiceGender] = useState<"All" | ServiceGender>(
    "All"
  );
  const [barber, setBarber] = useState(
    preselectedBarber &&
      barbers.some((item) => item.name === preselectedBarber) &&
      availabilityMap[preselectedBarber] !== false
      ? (preselectedBarber as string)
      : ""
  );
  const [date, setDate] = useState("");
  const [weekOffset, setWeekOffset] = useState(0);
  const [previewDay, setPreviewDay] = useState<WeekDay>(() =>
    getWeekDayFromDate("")
  );
  const [time, setTime] = useState("");

  const todayIso = getTodayIsoDate();
  const weekDates = useMemo(
    () => getWeekDateMapByOffset(weekOffset),
    [weekOffset]
  );
  const activeWeekDay: WeekDay = date ? getWeekDayFromDate(date) : previewDay;
  const activeDateInfo = weekDates[activeWeekDay];
  const activeIsoDate = date || activeDateInfo.iso;
  const timeSlots = useMemo(
    () =>
      getSlotsForDate(weeklySlots, dateOverrides, activeIsoDate, activeWeekDay)
        .filter((s) => s.enabled)
        .map((s) => s.label),
    [weeklySlots, dateOverrides, activeIsoDate, activeWeekDay]
  );
  const authSession = useSelector((state: RootState) => state.auth.session);
  const initialContact = useMemo(() => loadCustomerContact(), []);
  const [customerName, setCustomerName] = useState(initialContact.name);
  const [customerPhone, setCustomerPhone] = useState(initialContact.phone);
  const [customerAddress, setCustomerAddress] = useState(
    initialContact.address
  );
  const [customerLocation, setCustomerLocation] = useState<
    GeoLocationCoords | undefined
  >(initialContact.location);
  const [locatingGps, setLocatingGps] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleDetectGps = async () => {
    try {
      setLocatingGps(true);
      const coords = await getCurrentBrowserLocation();
      setCustomerLocation(coords);
      setFeedback(null);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Unable to get current GPS location.",
      });
    } finally {
      setLocatingGps(false);
    }
  };

  useEffect(() => {
    if (
      preselectedBarber &&
      barbers.some((item) => item.name === preselectedBarber) &&
      availabilityMap[preselectedBarber] !== false
    ) {
      setBarber(preselectedBarber);
    }
    if (
      preselectedService &&
      services.some((item) => item.name === preselectedService)
    ) {
      setService(preselectedService);
    }
  }, [preselectedBarber, preselectedService, availabilityMap, services, barbers]);

  useEffect(() => {
    if (barber && availabilityMap[barber] === false) {
      setBarber("");
    }
  }, [barber, availabilityMap]);

  useEffect(() => {
    if (time && !timeSlots.includes(time)) {
      setTime("");
    }
  }, [time, timeSlots]);

  const selectedService = services.find((item) => item.name === service);
  const selectedBarberObj = barbers.find((item) => item.name === barber);

  const filteredServices = useMemo(
    () =>
      serviceGender === "All"
        ? services
        : services.filter((item) => item.gender === serviceGender),
    [services, serviceGender]
  );

  const quickPickServices = useMemo(() => {
    const topFour = filteredServices.slice(0, 4);
    if (
      selectedService &&
      (serviceGender === "All" || selectedService.gender === serviceGender) &&
      !topFour.some((item) => item.name === selectedService.name)
    ) {
      return [selectedService, ...topFour.slice(0, 3)];
    }
    return topFour;
  }, [filteredServices, selectedService, serviceGender]);

  const quickPickBarbers = useMemo(() => {
    const topFour = barbers.slice(0, 4);
    if (
      selectedBarberObj &&
      !topFour.some((item) => item.name === selectedBarberObj.name)
    ) {
      return [selectedBarberObj, ...topFour.slice(0, 3)];
    }
    return topFour;
  }, [barbers, selectedBarberObj]);

  const handleBooking = async () => {
    if (!service || !barber || !date || !time) {
      setFeedback({
        type: "error",
        message: "Please select a service, barber, date, and time slot.",
      });
      return;
    }

    const trimmedAddress = customerAddress.trim();
    if (!trimmedAddress) {
      setFeedback({
        type: "error",
        message: "Please enter your house address for the barber visit.",
      });
      return;
    }

    if (availabilityMap[barber] === false) {
      setFeedback({
        type: "error",
        message: `${barber} is currently unavailable. Please choose another barber.`,
      });
      return;
    }

    const fullBarberObj = rawBarbers.find((item) => item.name === barber);

    if (selectedService?.backendId && fullBarberObj?.backendId) {
      try {
        const res = await dispatch(
          createAppointmentThunk({
            payload: {
              barber: fullBarberObj.backendId,
              service: selectedService.backendId,
              date,
              time,
              address: trimmedAddress,
              ...(customerPhone.trim() ? { mobile: customerPhone.trim() } : {}),
              ...(customerLocation ? { location: customerLocation } : {}),
            },
            uiContext: {
              customerName: customerName.trim() || "Sathish",
              customerPhone: customerPhone.trim() || "9876543210",
              address: trimmedAddress,
              location: customerLocation,
              service,
              barber,
              barberMobile: fullBarberObj.phone,
              price: selectedService.price,
            },
          })
        ).unwrap();

        if (authSession?.role === "Customer" && authSession.email && authSession.name) {
          dispatch(
            setAuthSession({
              id: authSession.id,
              role: "Customer",
              name: authSession.name,
              email: authSession.email,
              phone: customerPhone.trim() || authSession.phone,
              mobile: customerPhone.trim() || authSession.mobile,
              address: trimmedAddress,
              location: customerLocation,
              rememberMe: authSession.rememberMe ?? true,
              signedInAt: authSession.signedInAt ?? new Date().toISOString(),
            })
          );
        }

        setFeedback({
          type: "success",
          message:
            res.message ||
            "Appointment booked! It is currently pending confirmation — you can cancel it in My Appointments before it gets confirmed.",
        });

        setService("");
        setBarber("");
        setDate("");
        setTime("");
      } catch (err) {
        setFeedback({
          type: "error",
          message:
            typeof err === "string"
              ? err
              : "Failed to book appointment. Please try again.",
        });
      }
      return;
    }

    const bookingDetails = {
      id: Date.now(),
      customerName: customerName.trim() || "Sathish",
      customerPhone: customerPhone.trim() || "9876543210",
      address: trimmedAddress,
      location: customerLocation,
      service,
      barber,
      date,
      time,
      price: selectedService?.price || 0,
      status: "Pending" as const,
    };

    dispatch(addAppointment(bookingDetails));
    setFeedback({
      type: "success",
      message:
        "Appointment requested! It is currently pending confirmation — you can cancel it in My Appointments before it gets confirmed.",
    });

    setService("");
    setBarber("");
    setDate("");
    setTime("");
  };

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "1.5fr 1fr" },
        gap: 3,
        alignItems: "start",
      }}
    >
      {/* Left Column: Interactive Steps */}
      <Card
        sx={{
          background: "linear-gradient(160deg, #1E1E1E 0%, #151515 100%)",
          color: "white",
          border: "1px solid #2E2E2E",
          borderRadius: 3,
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
          <Stack spacing={3.5}>
            {/* Step 1: Service Selection */}
            <Box>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                sx={{
                  justifyContent: "space-between",
                  alignItems: { xs: "flex-start", sm: "center" },
                  mb: 1.5,
                }}
              >
                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  <Box
                    sx={{
                      width: 26,
                      height: 26,
                      borderRadius: "50%",
                      bgcolor: "rgba(214, 168, 79, 0.16)",
                      border: "1px solid rgba(214, 168, 79, 0.4)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#D6A84F",
                    }}
                  >
                    1
                  </Box>
                  <ContentCutIcon sx={{ fontSize: 18, color: "#D6A84F" }} />
                  <Typography sx={{ fontWeight: 700, fontSize: 16 }}>
                    Select Service
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                  {genderFilters.map((tab) => {
                    const active = serviceGender === tab;
                    return (
                      <Button
                        key={tab}
                        size="small"
                        onClick={() => setServiceGender(tab)}
                        sx={{
                          minWidth: "auto",
                          px: 1.25,
                          py: 0.3,
                          borderRadius: 1.5,
                          fontSize: 11,
                          fontWeight: 700,
                          textTransform: "none",
                          bgcolor: active ? "#D6A84F" : "#141414",
                          color: active ? "#111" : "#aaa",
                          border: active
                            ? "1px solid #D6A84F"
                            : "1px solid #2A2A2A",
                          "&:hover": {
                            bgcolor: active ? "#E7BC69" : "#221E17",
                            borderColor: "#D6A84F",
                          },
                        }}
                      >
                        {tab}
                      </Button>
                    );
                  })}
                </Stack>
              </Stack>

              <Autocomplete
                options={filteredServices}
                value={selectedService ?? null}
                getOptionLabel={(option) => option.name}
                onChange={(_, newValue) => {
                  setService(newValue ? newValue.name : "");
                  setFeedback(null);
                }}
                slotProps={{
                  paper: {
                    sx: {
                      bgcolor: "#1B1B1B",
                      color: "#fff",
                      border: "1px solid #333",
                      mt: 0.5,
                    },
                  },
                }}
                renderOption={(props, option) => {
                  const { key, ...optionProps } = props;
                  return (
                    <Box
                      key={key}
                      component="li"
                      {...optionProps}
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 1.5,
                        py: 1,
                        "&:hover": { bgcolor: "rgba(214, 168, 79, 0.1)" },
                      }}
                    >
                      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                        <Avatar
                          variant="rounded"
                          src={option.coverImage}
                          alt={option.name}
                          sx={{
                            width: 36,
                            height: 36,
                            borderRadius: 1.5,
                            bgcolor: "#30291D",
                            color: "#D6A84F",
                          }}
                        >
                          {option.gender === "Women" ? (
                            <SpaIcon sx={{ fontSize: 18 }} />
                          ) : (
                            <ContentCutIcon sx={{ fontSize: 18 }} />
                          )}
                        </Avatar>
                        <Box>
                          <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
                            {option.name}
                          </Typography>
                          <Typography sx={{ fontSize: 11, color: "#888" }}>
                            {option.gender} · {option.duration}
                          </Typography>
                        </Box>
                      </Stack>

                      <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#D6A84F" }}>
                        ₹{option.price}
                      </Typography>
                    </Box>
                  );
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    size="small"
                    placeholder={`Search from ${filteredServices.length} services...`}
                    slotProps={{
                      ...params.slotProps,
                      input: {
                        ...params.slotProps.input,
                        startAdornment: (
                          <>
                            <InputAdornment position="start">
                              <SearchIcon sx={{ color: "#888", fontSize: 18 }} />
                            </InputAdornment>
                            {params.slotProps.input.startAdornment}
                          </>
                        ),
                      },
                    }}
                    sx={{
                      mb: 1.5,
                      "& .MuiOutlinedInput-root": {
                        bgcolor: "#141414",
                        color: "#fff",
                        borderRadius: 2,
                        "& fieldset": { borderColor: "#2A2A2A" },
                        "&:hover fieldset": { borderColor: "#D6A84F" },
                        "&.Mui-focused fieldset": { borderColor: "#D6A84F" },
                      },
                      "& .MuiSvgIcon-root": { color: "#888" },
                    }}
                  />
                )}
              />

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
                  gap: 1.5,
                }}
              >
                {quickPickServices.map((item) => {
                  const selected = service === item.name;

                  return (
                    <Box
                      key={item.name}
                      onClick={() => {
                        setService(item.name);
                        setFeedback(null);
                      }}
                      sx={{
                        p: 1.5,
                        borderRadius: 2.5,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1.5,
                        bgcolor: selected
                          ? "rgba(214, 168, 79, 0.12)"
                          : "#141414",
                        border: selected
                          ? "1px solid #D6A84F"
                          : "1px solid #2A2A2A",
                        transition: "all 0.2s ease",
                        "&:hover": {
                          borderColor: "#D6A84F",
                          bgcolor: selected
                            ? "rgba(214, 168, 79, 0.16)"
                            : "#1C1A16",
                        },
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1.5}
                        sx={{ alignItems: "center", minWidth: 0 }}
                      >
                        <Avatar
                          variant="rounded"
                          src={item.coverImage}
                          alt={item.name}
                          sx={{
                            width: 46,
                            height: 46,
                            borderRadius: 2,
                            bgcolor: "#30291D",
                            color: "#D6A84F",
                            border: "1px solid rgba(214, 168, 79, 0.25)",
                          }}
                        >
                          {item.gender === "Women" ? (
                            <SpaIcon fontSize="small" />
                          ) : (
                            <ContentCutIcon fontSize="small" />
                          )}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            noWrap
                            sx={{ fontWeight: 600, fontSize: 14 }}
                          >
                            {item.name}
                          </Typography>
                          <Typography sx={{ fontSize: 12, color: "#888" }}>
                            {item.gender} · {item.duration}
                          </Typography>
                        </Box>
                      </Stack>

                      <Stack sx={{ alignItems: "flex-end", flexShrink: 0 }}>
                        <Typography
                          sx={{
                            fontWeight: 700,
                            fontSize: 14,
                            color: "#D6A84F",
                          }}
                        >
                          ₹{item.price}
                        </Typography>
                        {selected && (
                          <CheckCircleIcon
                            sx={{ fontSize: 16, color: "#D6A84F", mt: 0.25 }}
                          />
                        )}
                      </Stack>
                    </Box>
                  );
                })}
              </Box>
            </Box>

            {/* Step 2: Barber Selection */}
            <Box>
              <Stack
                direction="row"
                sx={{ justifyContent: "space-between", alignItems: "center", mb: 1.5 }}
              >
                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  <Box
                    sx={{
                      width: 26,
                      height: 26,
                      borderRadius: "50%",
                      bgcolor: "rgba(214, 168, 79, 0.16)",
                      border: "1px solid rgba(214, 168, 79, 0.4)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#D6A84F",
                    }}
                  >
                    2
                  </Box>
                  <PersonIcon sx={{ fontSize: 18, color: "#D6A84F" }} />
                  <Typography sx={{ fontWeight: 700, fontSize: 16 }}>
                    Choose Barber
                  </Typography>
                </Stack>

                <Typography sx={{ fontSize: 12, color: "#888" }}>
                  {barbers.length} stylists
                </Typography>
              </Stack>

              <Autocomplete
                options={barbers}
                value={selectedBarberObj ?? null}
                filterOptions={filterBarbers}
                getOptionLabel={(option) => option.name}
                getOptionDisabled={(option) =>
                  availabilityMap[option.name] === false
                }
                onChange={(_, newValue) => {
                  setBarber(newValue ? newValue.name : "");
                }}
                slotProps={{
                  paper: {
                    sx: {
                      bgcolor: "#1B1B1B",
                      color: "#fff",
                      border: "1px solid #333",
                      mt: 0.5,
                    },
                  },
                }}
                renderOption={(props, option) => {
                  const { key, ...optionProps } = props;
                  const isUnavailable = availabilityMap[option.name] === false;
                  const { rating } = getBarberAverageRating(
                    option.name,
                    option.baseRating,
                    appointments
                  );
                  return (
                    <Box
                      key={key}
                      component="li"
                      {...optionProps}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1.5,
                        py: 1,
                        "&:hover": { bgcolor: "rgba(214, 168, 79, 0.1)" },
                      }}
                    >
                      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                        <Avatar
                          src={option.avatar}
                          alt={option.name}
                          sx={{ width: 34, height: 34 }}
                        />
                        <Box>
                          <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
                            {option.name}{" "}
                            {isUnavailable ? "(Unavailable)" : ""}
                          </Typography>
                          <Typography sx={{ fontSize: 11, color: "#888" }}>
                            {option.role}
                          </Typography>
                        </Box>
                      </Stack>

                      <Stack direction="row" spacing={0.4} sx={{ alignItems: "center" }}>
                        <StarIcon sx={{ fontSize: 14, color: "#D6A84F" }} />
                        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#D6A84F" }}>
                          {rating}
                        </Typography>
                      </Stack>
                    </Box>
                  );
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    size="small"
                    placeholder={`Search from ${barbers.length} barbers...`}
                    slotProps={{
                      ...params.slotProps,
                      input: {
                        ...params.slotProps.input,
                        startAdornment: (
                          <>
                            <InputAdornment position="start">
                              <SearchIcon sx={{ color: "#888", fontSize: 18 }} />
                            </InputAdornment>
                            {params.slotProps.input.startAdornment}
                          </>
                        ),
                      },
                    }}
                    sx={{
                      mb: 1.5,
                      "& .MuiOutlinedInput-root": {
                        bgcolor: "#141414",
                        color: "#fff",
                        borderRadius: 2,
                        "& fieldset": { borderColor: "#2A2A2A" },
                        "&:hover fieldset": { borderColor: "#D6A84F" },
                        "&.Mui-focused fieldset": { borderColor: "#D6A84F" },
                      },
                      "& .MuiSvgIcon-root": { color: "#888" },
                    }}
                  />
                )}
              />

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, 1fr)",
                  },
                  gap: 1.5,
                }}
              >
                {quickPickBarbers.map((item) => {
                  const isUnavailable = availabilityMap[item.name] === false;
                  const selected = barber === item.name && !isUnavailable;
                  const { rating } = getBarberAverageRating(
                    item.name,
                    item.baseRating,
                    appointments
                  );

                  return (
                    <Box
                      key={item.name}
                      onClick={() => {
                        if (!isUnavailable) setBarber(item.name);
                      }}
                      sx={{
                        p: 1.5,
                        borderRadius: 2.5,
                        cursor: isUnavailable ? "not-allowed" : "pointer",
                        opacity: isUnavailable ? 0.5 : 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1.25,
                        bgcolor: selected
                          ? "rgba(214, 168, 79, 0.12)"
                          : "#141414",
                        border: selected
                          ? "1px solid #D6A84F"
                          : "1px solid #2A2A2A",
                        transition: "all 0.2s ease",
                        "&:hover": {
                          borderColor: isUnavailable ? "#2A2A2A" : "#D6A84F",
                        },
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1.25}
                        sx={{ alignItems: "center", minWidth: 0 }}
                      >
                        <Avatar
                          src={item.avatar}
                          alt={item.name}
                          sx={{
                            width: 38,
                            height: 38,
                            border: selected
                              ? "2px solid #D6A84F"
                              : "1px solid #333",
                          }}
                        />
                        <Box sx={{ minWidth: 0 }}>
                          <Typography noWrap sx={{ fontWeight: 600, fontSize: 13 }}>
                            {item.name}
                          </Typography>
                          <Typography
                            noWrap
                            sx={{
                              fontSize: 11,
                              color: isUnavailable ? "#FCA5A5" : "#888",
                            }}
                          >
                            {isUnavailable ? "Unavailable" : item.role}
                          </Typography>
                        </Box>
                      </Stack>

                      <Stack
                        direction="row"
                        spacing={0.3}
                        sx={{ alignItems: "center", flexShrink: 0 }}
                      >
                        <StarIcon sx={{ fontSize: 14, color: "#D6A84F" }} />
                        <Typography
                          sx={{ fontSize: 12, fontWeight: 700, color: "#D6A84F" }}
                        >
                          {rating}
                        </Typography>
                      </Stack>
                    </Box>
                  );
                })}
              </Box>
            </Box>

            {/* Step 3: Date & Time Slots */}
            <Box>
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: "center", mb: 1.5 }}
              >
                <Box
                  sx={{
                    width: 26,
                    height: 26,
                    borderRadius: "50%",
                    bgcolor: "rgba(214, 168, 79, 0.16)",
                    border: "1px solid rgba(214, 168, 79, 0.4)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#D6A84F",
                  }}
                >
                  3
                </Box>
                <CalendarMonthIcon sx={{ fontSize: 18, color: "#D6A84F" }} />
                <Typography sx={{ fontWeight: 700, fontSize: 16 }}>
                  Date & Time Slot
                </Typography>
              </Stack>

              <Stack spacing={2}>
                <TextField
                  type="date"
                  fullWidth
                  value={date}
                  onChange={(e) => {
                    const nextDate = e.target.value;
                    setDate(nextDate);
                    if (nextDate) {
                      setWeekOffset(Math.max(0, getWeekOffsetForDate(nextDate)));
                      setPreviewDay(getWeekDayFromDate(nextDate));
                    }
                    setFeedback(null);
                  }}
                  slotProps={{
                    htmlInput: {
                      min: todayIso,
                    },
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      bgcolor: "#141414",
                      color: "#fff",
                      borderRadius: 2,
                      colorScheme: "dark",
                      "& fieldset": { borderColor: "#2A2A2A" },
                      "&:hover fieldset": { borderColor: "#D6A84F" },
                      "&.Mui-focused fieldset": { borderColor: "#D6A84F" },
                    },
                  }}
                />

                {/* Week Switcher & Weekly Schedule Bar (Mon - Sun) */}
                <Box>
                  <Stack
                    direction="row"
                    sx={{
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 1,
                      px: 1.25,
                      py: 0.65,
                      borderRadius: 2,
                      bgcolor: "#141414",
                      border: "1px solid #2A2A2A",
                      gap: 1,
                    }}
                  >
                    <Button
                      size="small"
                      disabled={weekOffset <= 0}
                      startIcon={<ArrowBackIcon sx={{ fontSize: 15 }} />}
                      onClick={() => {
                        const nextOffset = Math.max(0, weekOffset - 1);
                        setWeekOffset(nextOffset);
                        const nextWeek = getWeekDateMapByOffset(nextOffset);
                        const candidate = nextWeek[previewDay];
                        if (candidate.iso >= todayIso) {
                          setDate(candidate.iso);
                        } else {
                          const firstAvailable = WEEK_DAYS.find(
                            (d) => nextWeek[d].iso >= todayIso
                          );
                          if (firstAvailable) {
                            setPreviewDay(firstAvailable);
                            setDate(nextWeek[firstAvailable].iso);
                          }
                        }
                        setFeedback(null);
                      }}
                      sx={{
                        color: "#CFCFCF",
                        textTransform: "none",
                        fontWeight: 600,
                        fontSize: 12,
                        "&:hover": { color: "#D6A84F" },
                        "&.Mui-disabled": { color: "#555" },
                      }}
                    >
                      Prev Week
                    </Button>

                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: "center",
                        flexWrap: "wrap",
                        justifyContent: "center",
                      }}
                    >
                      <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#fff" }}>
                        {weekDates.Mon.shortDate} – {weekDates.Sun.fullDate}
                      </Typography>
                      {weekOffset > 0 && (
                        <Button
                          size="small"
                          onClick={() => {
                            setWeekOffset(0);
                            const currentDay = getWeekDayFromDate("");
                            setPreviewDay(currentDay);
                            setDate(todayIso);
                          }}
                          sx={{
                            minWidth: "auto",
                            py: 0.15,
                            px: 1,
                            borderRadius: 99,
                            fontSize: 11,
                            fontWeight: 700,
                            textTransform: "none",
                            bgcolor: "rgba(214, 168, 79, 0.16)",
                            color: "#D6A84F",
                          }}
                        >
                          This Week
                        </Button>
                      )}
                    </Stack>

                    <Button
                      size="small"
                      endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
                      onClick={() => {
                        const nextOffset = weekOffset + 1;
                        setWeekOffset(nextOffset);
                        const nextWeek = getWeekDateMapByOffset(nextOffset);
                        setDate(nextWeek[previewDay].iso);
                        setFeedback(null);
                      }}
                      sx={{
                        color: "#CFCFCF",
                        textTransform: "none",
                        fontWeight: 600,
                        fontSize: 12,
                        "&:hover": { color: "#D6A84F" },
                      }}
                    >
                      Next Week
                    </Button>
                  </Stack>

                  <Stack
                    direction="row"
                    spacing={0.75}
                    sx={{
                      p: 0.5,
                      mb: 1.5,
                      bgcolor: "#141414",
                      border: "1px solid #2A2A2A",
                      borderRadius: 2.5,
                      flexWrap: "wrap",
                      gap: 0.5,
                    }}
                  >
                    {WEEK_DAYS.map((day) => {
                      const active = activeWeekDay === day;
                      const dayInfo = weekDates[day];
                      const isPastDay = dayInfo.iso < todayIso;
                      const daySlots = getSlotsForDate(
                        weeklySlots,
                        dateOverrides,
                        dayInfo.iso,
                        day
                      );
                      const dayCount = daySlots.filter((s) => s.enabled).length;

                      return (
                        <Button
                          key={day}
                          size="small"
                          disabled={isPastDay}
                          onClick={() => {
                            setPreviewDay(day);
                            setDate(dayInfo.iso);
                            setFeedback(null);
                          }}
                          sx={{
                            px: 1.1,
                            py: 0.65,
                            minWidth: "auto",
                            flex: "1 1 auto",
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 700,
                            fontSize: 12,
                            lineHeight: 1.2,
                            display: "flex",
                            flexDirection: "column",
                            bgcolor: active ? "#D6A84F" : "transparent",
                            color: active ? "#111" : "#BDBDBD",
                            "&:hover": {
                              bgcolor: active
                                ? "#E7BC69"
                                : "rgba(214, 168, 79, 0.1)",
                              color: active ? "#111" : "#fff",
                            },
                            "&.Mui-disabled": {
                              color: "#555",
                              opacity: 0.55,
                            },
                          }}
                        >
                          <Box component="span">
                            {day} ({dayCount})
                          </Box>
                          <Box
                            component="span"
                            sx={{
                              fontSize: 10,
                              fontWeight: 600,
                              opacity: active ? 0.85 : 0.7,
                              mt: 0.2,
                            }}
                          >
                            {isPastDay ? "Past" : dayInfo.shortDate}
                          </Box>
                        </Button>
                      );
                    })}
                  </Stack>

                  <Stack
                    direction="row"
                    spacing={0.75}
                    sx={{ alignItems: "center", mb: 1 }}
                  >
                    <AccessTimeIcon sx={{ fontSize: 15, color: "#D6A84F" }} />
                    <Typography sx={{ fontSize: 13, color: "#aaa" }}>
                      Available Time Slots —{" "}
                      <Box component="span" sx={{ color: "#D6A84F", fontWeight: 700 }}>
                        {WEEK_DAY_LABELS[activeWeekDay]} ({activeDateInfo.fullDate})
                      </Box>
                    </Typography>
                  </Stack>

                  {timeSlots.length === 0 ? (
                    <Box
                      sx={{
                        p: 2.5,
                        textAlign: "center",
                        borderRadius: 2,
                        bgcolor: "#141414",
                        border: "1px dashed #2E2E2E",
                      }}
                    >
                      <Typography sx={{ fontSize: 13, color: "#9E9E9E" }}>
                        No booking time slots are currently available. Please check back later.
                      </Typography>
                    </Box>
                  ) : (
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: {
                          xs: "repeat(2, 1fr)",
                          sm: "repeat(4, 1fr)",
                        },
                        gap: 1.25,
                      }}
                    >
                      {timeSlots.map((slot) => {
                        const selected = time === slot;

                        return (
                          <Button
                            key={slot}
                            onClick={() => {
                              setTime(slot);
                              setFeedback(null);
                            }}
                            sx={{
                              py: 1,
                              borderRadius: 2,
                              fontSize: 13,
                              fontWeight: 600,
                              textTransform: "none",
                              bgcolor: selected ? "#D6A84F" : "#141414",
                              color: selected ? "#111" : "#E5E5E5",
                              border: selected
                                ? "1px solid #D6A84F"
                                : "1px solid #2A2A2A",
                              "&:hover": {
                                bgcolor: selected ? "#E7BC69" : "#221E17",
                                borderColor: "#D6A84F",
                              },
                            }}
                          >
                            {slot}
                          </Button>
                        );
                      })}
                    </Box>
                  )}
                </Box>
              </Stack>
            </Box>

            {/* Step 4: Customer Contact Details */}
            <Box>
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: "center", mb: 1.5 }}
              >
                <Box
                  sx={{
                    width: 26,
                    height: 26,
                    borderRadius: "50%",
                    bgcolor: "rgba(214, 168, 79, 0.16)",
                    border: "1px solid rgba(214, 168, 79, 0.4)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#D6A84F",
                  }}
                >
                  4
                </Box>
                <PersonIcon sx={{ fontSize: 18, color: "#D6A84F" }} />
                <Typography sx={{ fontWeight: 700, fontSize: 16 }}>
                  Your Details
                </Typography>
              </Stack>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <TextField
                  size="small"
                  label="Customer Name"
                  fullWidth
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      bgcolor: "#141414",
                      color: "#fff",
                      borderRadius: 2,
                      "& fieldset": { borderColor: "#2A2A2A" },
                      "&:hover fieldset": { borderColor: "#D6A84F" },
                    },
                  }}
                />
                <TextField
                  size="small"
                  label="Mobile Number"
                  fullWidth
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      bgcolor: "#141414",
                      color: "#fff",
                      borderRadius: 2,
                      "& fieldset": { borderColor: "#2A2A2A" },
                      "&:hover fieldset": { borderColor: "#D6A84F" },
                    },
                  }}
                />
              </Stack>

              <Box sx={{ mt: 2 }}>
                <TextField
                  size="small"
                  label="House Address"
                  required
                  placeholder="Door No, Street, Area, Landmark, City, Pincode"
                  multiline
                  minRows={2}
                  fullWidth
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      bgcolor: "#141414",
                      color: "#fff",
                      borderRadius: 2,
                      "& fieldset": { borderColor: "#2A2A2A" },
                      "&:hover fieldset": { borderColor: "#D6A84F" },
                    },
                  }}
                />

                <Stack
                  direction="row"
                  spacing={1}
                  useFlexGap
                  sx={{
                    mt: 1.25,
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<MyLocationIcon sx={{ fontSize: 15 }} />}
                      onClick={handleDetectGps}
                      disabled={locatingGps}
                      sx={{
                        color: "#D6A84F",
                        borderColor: "rgba(214, 168, 79, 0.45)",
                        textTransform: "none",
                        fontWeight: 600,
                        fontSize: 12,
                        borderRadius: 2,
                        "&:hover": {
                          borderColor: "#D6A84F",
                          bgcolor: "rgba(214, 168, 79, 0.1)",
                        },
                      }}
                    >
                      {locatingGps
                        ? "Detecting GPS..."
                        : customerLocation
                          ? "Update GPS Location"
                          : "Use Current GPS"}
                    </Button>

                    {customerLocation && (
                      <Chip
                        size="small"
                        label={`GPS: ${customerLocation.lat.toFixed(4)}, ${customerLocation.lng.toFixed(4)}`}
                        onDelete={() => setCustomerLocation(undefined)}
                        sx={{
                          height: 24,
                          fontSize: 11,
                          bgcolor: "rgba(74, 222, 128, 0.14)",
                          color: "#86EFAC",
                          border: "1px solid rgba(74, 222, 128, 0.3)",
                        }}
                      />
                    )}
                  </Stack>

                  {(() => {
                    const mapUrl = buildGoogleMapsDirectionsUrl(
                      customerAddress,
                      customerLocation
                    );
                    if (!mapUrl) return null;
                    return (
                      <Button
                        size="small"
                        component="a"
                        href={mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                        sx={{
                          color: "#93C5FD",
                          textTransform: "none",
                          fontWeight: 600,
                          fontSize: 12,
                        }}
                      >
                        Preview in Maps
                      </Button>
                    );
                  })()}
                </Stack>
              </Box>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {/* Right Column: Live Booking Summary Card */}
      <Card
        sx={{
          background:
            "radial-gradient(circle at top right, rgba(214, 168, 79, 0.16) 0%, #1B1B1B 45%, #151515 100%)",
          color: "white",
          border: "1px solid rgba(214, 168, 79, 0.35)",
          borderRadius: 3,
          position: { lg: "sticky" },
          top: { lg: 24 },
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Typography
            sx={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 1,
              color: "#D6A84F",
            }}
          >
            BOOKING SUMMARY
          </Typography>

          <Typography variant="h6" sx={{ fontWeight: 700, mt: 0.5 }}>
            Your Appointment
          </Typography>

          <Divider sx={{ borderColor: "#2C2C2C", my: 2 }} />

          <Stack spacing={2}>
            {/* Selected Service Preview */}
            <Stack
              direction="row"
              spacing={1.5}
              sx={{
                alignItems: "center",
                p: 1.5,
                borderRadius: 2,
                bgcolor: "#141414",
                border: "1px solid #282828",
              }}
            >
              <Avatar
                variant="rounded"
                src={selectedService?.coverImage}
                sx={{
                  width: 48,
                  height: 48,
                  bgcolor: "#30291D",
                  color: "#D6A84F",
                  borderRadius: 2,
                }}
              >
                {selectedService?.gender === "Women" ? (
                  <SpaIcon />
                ) : (
                  <ContentCutIcon />
                )}
              </Avatar>
              <Box>
                <Typography sx={{ fontSize: 11, color: "#888" }}>
                  Service
                </Typography>
                <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
                  {selectedService ? selectedService.name : "Not selected yet"}
                </Typography>
                {selectedService && (
                  <Typography sx={{ fontSize: 12, color: "#D6A84F" }}>
                    {selectedService.gender} · {selectedService.duration}
                  </Typography>
                )}
              </Box>
            </Stack>

            {/* Selected Barber Preview */}
            <Stack
              direction="row"
              spacing={1.5}
              sx={{
                alignItems: "center",
                p: 1.5,
                borderRadius: 2,
                bgcolor: "#141414",
                border: "1px solid #282828",
              }}
            >
              <Avatar
                src={selectedBarberObj?.avatar}
                sx={{
                  width: 42,
                  height: 42,
                  bgcolor: "#30291D",
                  color: "#D6A84F",
                }}
              >
                <PersonIcon />
              </Avatar>
              <Box>
                <Typography sx={{ fontSize: 11, color: "#888" }}>
                  Barber
                </Typography>
                <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
                  {barber || "Select barber"}
                </Typography>
              </Box>
            </Stack>

            {/* Date & Time Preview */}
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                bgcolor: "#141414",
                border: "1px solid #282828",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 1.5,
              }}
            >
              <Box>
                <Typography sx={{ fontSize: 11, color: "#888" }}>
                  Date
                </Typography>
                <Typography sx={{ fontWeight: 600, fontSize: 13, mt: 0.25 }}>
                  {date || "Select date"}
                </Typography>
              </Box>

              <Box sx={{ borderLeft: "1px solid #262626", pl: 1.5 }}>
                <Typography sx={{ fontSize: 11, color: "#888" }}>
                  Time
                </Typography>
                <Typography sx={{ fontWeight: 600, fontSize: 13, mt: 0.25 }}>
                  {time || "Select slot"}
                </Typography>
              </Box>
            </Box>

            {/* House Address Preview */}
            <Stack
              direction="row"
              spacing={1.25}
              sx={{
                alignItems: "flex-start",
                p: 1.5,
                borderRadius: 2,
                bgcolor: "#141414",
                border: "1px solid #282828",
              }}
            >
              <LocationOnIcon sx={{ fontSize: 18, color: "#D6A84F", mt: 0.2 }} />
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontSize: 11, color: "#888" }}>
                  House Address
                </Typography>
                <Typography sx={{ fontWeight: 600, fontSize: 12.5, mt: 0.25 }}>
                  {customerAddress.trim() || "Enter address"}
                </Typography>
              </Box>
            </Stack>
          </Stack>

          <Divider
            sx={{
              borderColor: "#333",
              borderStyle: "dashed",
              my: 2.5,
            }}
          />

          <Stack
            direction="row"
            sx={{ justifyContent: "space-between", alignItems: "center", mb: 2.5 }}
          >
            <Typography sx={{ color: "#aaa", fontWeight: 600 }}>
              Total Amount
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700, color: "#D6A84F" }}>
              ₹{selectedService?.price ?? 0}
            </Typography>
          </Stack>

          {feedback && (
            <Alert
              severity={feedback.type}
              sx={{
                mb: 2,
                borderRadius: 2,
                bgcolor:
                  feedback.type === "success"
                    ? "rgba(74, 222, 128, 0.12)"
                    : "rgba(239, 68, 68, 0.12)",
                color: feedback.type === "success" ? "#86EFAC" : "#FCA5A5",
                border:
                  feedback.type === "success"
                    ? "1px solid rgba(74, 222, 128, 0.3)"
                    : "1px solid rgba(239, 68, 68, 0.3)",
                "& .MuiAlert-icon": {
                  color: feedback.type === "success" ? "#4ADE80" : "#F87171",
                },
              }}
              action={
                feedback.type === "success" ? (
                  <Button
                    size="small"
                    onClick={() => navigate("/my-appointments")}
                    sx={{ color: "#D6A84F", fontWeight: 700, textTransform: "none" }}
                  >
                    View
                  </Button>
                ) : undefined
              }
            >
              {feedback.message}
            </Alert>
          )}

          <CommonButton
            label={bookingSubmitting ? "Booking..." : "Confirm Booking"}
            disabled={bookingSubmitting}
            fullWidth
            onClick={handleBooking}
          />
        </CardContent>
      </Card>
    </Box>
  );
}

export default Booking;
