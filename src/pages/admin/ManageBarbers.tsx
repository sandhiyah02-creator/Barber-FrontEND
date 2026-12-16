
import { useEffect, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Typography,
  Grid,
  Avatar,
  Chip,
  FormControlLabel,
  Rating,
  Stack,
  Switch,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Divider,
  Tooltip,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import PersonIcon from "@mui/icons-material/Person";
import CloseIcon from "@mui/icons-material/Close";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import RefreshIcon from "@mui/icons-material/Refresh";
import StarIcon from "@mui/icons-material/Star";
import VerifiedIcon from "@mui/icons-material/Verified";
import ContentCutIcon from "@mui/icons-material/ContentCut";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../redux/store";
import {
  clearBarberError,
  createBarberThunk,
  deleteBarberThunk,
  fetchBarbersThunk,
  getBarberAverageRating,
  getBarberReviews,
  updateBarberThunk,
  type BarberProfileInfo,
} from "../../redux/barberSlice";
import { fetchAdminAppointmentsThunk } from "../../redux/appointmentSlice";

type BarberItem = BarberProfileInfo;

const dialogInputSx = {
  "& .MuiOutlinedInput-root": {
    bgcolor: "#141414",
    borderRadius: 2,
    "& fieldset": { borderColor: "#2E2E2E" },
    "&:hover fieldset": { borderColor: "#D6A84F" },
  },
};

const ManageBarbers = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const barbers = useSelector((state: RootState) => state.barbers.barbers);
  const loading = useSelector((state: RootState) => state.barbers.loading);
  const submitting = useSelector(
    (state: RootState) => state.barbers.submitting
  );
  const apiError = useSelector((state: RootState) => state.barbers.error);
  const appointments = useSelector(
    (state: RootState) => state.appointments.appointments
  );
  const availabilityMap = useSelector(
    (state: RootState) => state.barbers.availabilityMap
  );

  const [selectedBarber, setSelectedBarber] = useState<BarberItem | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Add Barber Dialog State (POST /api/barbers)
  const [addOpen, setAddOpen] = useState(false);
  const [addName, setAddName] = useState("");
  const [addEmail, setAddEmail] = useState("");
  const [addPassword, setAddPassword] = useState("");
  const [addMobile, setAddMobile] = useState("");
  const [addExperience, setAddExperience] = useState("2");
  const [addSpecialization, setAddSpecialization] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  // Edit Barber Dialog State (PUT /api/barbers/:id)
  const [editingBarber, setEditingBarber] = useState<BarberItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editMobile, setEditMobile] = useState("");
  const [editExperience, setEditExperience] = useState("0");
  const [editSpecialization, setEditSpecialization] = useState("");
  const [editAvailable, setEditAvailable] = useState(true);
  const [editError, setEditError] = useState<string | null>(null);

  // Delete Confirmation Dialog State (DELETE /api/barbers/:id)
  const [deletingBarber, setDeletingBarber] = useState<BarberItem | null>(null);

  useEffect(() => {
    dispatch(fetchBarbersThunk());
    dispatch(fetchAdminAppointmentsThunk());
  }, [dispatch]);

  const handleOpenAdd = () => {
    setAddName("");
    setAddEmail("");
    setAddPassword("");
    setAddMobile("");
    setAddExperience("2");
    setAddSpecialization("");
    setAddError(null);
    setNotice(null);
    dispatch(clearBarberError());
    setAddOpen(true);
  };

  const handleCreateSubmit = async () => {
    const trimmedName = addName.trim();
    const trimmedEmail = addEmail.trim().toLowerCase();
    const trimmedMobile = addMobile.trim();
    const trimmedSpec = addSpecialization.trim();
    const parsedExp = addExperience.trim() === "" ? 0 : Number(addExperience);

    if (trimmedName.length < 2) {
      setAddError("Please enter the barber's name.");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setAddError("Please enter a valid email address.");
      return;
    }
    if (addPassword.trim().length < 4) {
      setAddError("Password must be at least 4 characters.");
      return;
    }
    if (Number.isNaN(parsedExp) || parsedExp < 0) {
      setAddError("Experience must be a non-negative number.");
      return;
    }

    try {
      const res = await dispatch(
        createBarberThunk({
          name: trimmedName,
          email: trimmedEmail,
          password: addPassword,
          ...(trimmedMobile ? { mobile: trimmedMobile } : {}),
          experience: parsedExp,
          ...(trimmedSpec ? { specialization: trimmedSpec } : {}),
        })
      ).unwrap();

      setAddOpen(false);
      setNotice({
        type: "success",
        message: res.message || `Created barber ${res.barber.name}.`,
      });
    } catch (err) {
      setAddError(typeof err === "string" ? err : "Failed to create barber.");
    }
  };

  const handleOpenEdit = (barber: BarberItem) => {
    setEditingBarber(barber);
    setEditName(barber.name);
    setEditEmail(barber.email);
    setEditMobile(barber.phone || "");
    setEditExperience(String(barber.experience ?? 0));
    setEditSpecialization(barber.specialization);
    setEditAvailable(availabilityMap[barber.name] !== false);
    setEditError(null);
    setNotice(null);
  };

  const handleUpdateSubmit = async () => {
    if (!editingBarber?.backendId) {
      setEditError("This barber does not have a backend ID.");
      return;
    }

    const trimmedName = editName.trim();
    const trimmedEmail = editEmail.trim().toLowerCase();
    const trimmedMobile = editMobile.trim();
    const trimmedSpec = editSpecialization.trim();
    const parsedExp = Number(editExperience);

    if (trimmedName.length < 2) {
      setEditError("Barber name must be at least 2 characters.");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setEditError("Please enter a valid email address.");
      return;
    }
    if (!trimmedSpec) {
      setEditError("Specialization cannot be empty.");
      return;
    }
    if (Number.isNaN(parsedExp) || parsedExp < 0) {
      setEditError("Experience must be a non-negative number.");
      return;
    }

    try {
      const res = await dispatch(
        updateBarberThunk({
          id: editingBarber.backendId,
          updates: {
            name: trimmedName,
            email: trimmedEmail,
            mobile: trimmedMobile,
            experience: parsedExp,
            specialization: trimmedSpec,
            isAvailable: editAvailable,
          },
        })
      ).unwrap();

      setEditingBarber(null);
      setNotice({
        type: "success",
        message: res.message || "Barber updated successfully.",
      });
    } catch (err) {
      setEditError(typeof err === "string" ? err : "Failed to update barber.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingBarber?.backendId) {
      setDeletingBarber(null);
      return;
    }

    try {
      const res = await dispatch(
        deleteBarberThunk(deletingBarber.backendId)
      ).unwrap();
      if (selectedBarber?.id === deletingBarber.id) {
        setSelectedBarber(null);
      }
      setDeletingBarber(null);
      setNotice({
        type: "success",
        message: res.message || "Barber deleted successfully.",
      });
    } catch (err) {
      setDeletingBarber(null);
      setNotice({
        type: "error",
        message: typeof err === "string" ? err : "Failed to delete barber.",
      });
    }
  };

  const isBarberBooked = (barberName: string) =>
    appointments.some(
      (appointment) =>
        appointment.barber === barberName &&
        (appointment.status === "Pending" ||
          appointment.status === "Confirmed")
    );

  const selectedBarberAppointments = useMemo(() => {
    if (!selectedBarber) return [];
    return [...appointments]
      .reverse()
      .filter((item) => item.barber === selectedBarber.name);
  }, [appointments, selectedBarber]);

  const selectedBarberStats = useMemo(() => {
    const active = selectedBarberAppointments.filter(
      (a) => a.status === "Pending" || a.status === "Confirmed"
    ).length;
    const completed = selectedBarberAppointments.filter(
      (a) => a.status === "Completed"
    ).length;
    const revenue = selectedBarberAppointments
      .filter((a) => a.status !== "Cancelled")
      .reduce((sum, a) => sum + a.price, 0);

    return {
      total: selectedBarberAppointments.length,
      active,
      completed,
      revenue,
    };
  }, [selectedBarberAppointments]);

  const selectedOnline = selectedBarber
    ? availabilityMap[selectedBarber.name] !== false
    : true;
  const selectedBooked = selectedBarber
    ? isBarberBooked(selectedBarber.name)
    : false;

  return (
    <Box>
      {/* Top Action Bar */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          mb: 3,
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Chip
            label={`${barbers.length} Barber${barbers.length === 1 ? "" : "s"}`}
            size="small"
            sx={{
              bgcolor: "rgba(214, 168, 79, 0.14)",
              color: "#D6A84F",
              border: "1px solid rgba(214, 168, 79, 0.35)",
              fontWeight: 700,
            }}
          />
          {loading && <CircularProgress size={18} sx={{ color: "#D6A84F" }} />}
        </Stack>

        <Stack direction="row" spacing={1.25}>
          <Tooltip title="Refresh from server">
            <IconButton
              onClick={() => dispatch(fetchBarbersThunk())}
              disabled={loading}
              sx={{
                color: "#D6A84F",
                bgcolor: "#1B1B1B",
                border: "1px solid #2E2E2E",
                borderRadius: 2,
                "&:hover": { borderColor: "#D6A84F" },
              }}
            >
              <RefreshIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenAdd}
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
            Add Barber
          </Button>
        </Stack>
      </Stack>

      {(notice || apiError) && (
        <Alert
          severity={notice?.type ?? "error"}
          onClose={() => {
            setNotice(null);
            dispatch(clearBarberError());
          }}
          sx={{ mb: 2.5 }}
        >
          {notice?.message ?? apiError}
        </Alert>
      )}

      {!loading && barbers.length === 0 ? (
        <Card
          sx={{
            bgcolor: "#1B1B1B",
            color: "#fff",
            border: "1px dashed #333",
            borderRadius: 3,
            p: 5,
            textAlign: "center",
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            No barbers found
          </Typography>
          <Typography color="text.secondary" sx={{ fontSize: 13.5, mt: 0.75, mb: 2.5 }}>
            Add your first stylist to publish them for customer bookings.
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenAdd}
            sx={{
              bgcolor: "#D6A84F",
              color: "#111",
              fontWeight: 700,
              textTransform: "none",
              borderRadius: 2,
              "&:hover": { bgcolor: "#E7BC69" },
            }}
          >
            Add Barber
          </Button>
        </Card>
      ) : (
      <Grid container spacing={3}>
        {barbers.map((barber) => {
          const isOnline = availabilityMap[barber.name] !== false;
          const activeBookings = appointments.filter(
            (a) =>
              a.barber === barber.name &&
              (a.status === "Pending" || a.status === "Confirmed")
          ).length;
          const booked = activeBookings > 0;

          return (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={barber.id}>
              <Card
                sx={{
                  bgcolor: "#1B1B1B",
                  color: "white",
                  border: "1px solid #2E2E2E",
                  borderRadius: 3,
                  overflow: "hidden",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    borderColor: "#D6A84F",
                    transform: "translateY(-6px)",
                    boxShadow: "0 14px 32px rgba(214, 168, 79, 0.14)",
                  },
                }}
              >
                {/* Top Luxury Banner */}
                <Box
                  sx={{
                    height: 88,
                    position: "relative",
                    background:
                      "linear-gradient(135deg, #3D301A 0%, #241E14 55%, #1B1B1B 100%)",
                    borderBottom: "1px solid rgba(214, 168, 79, 0.18)",
                  }}
                >
                  {/* Rating Pill */}
                  <Stack
                    direction="row"
                    spacing={0.5}
                    sx={{
                      position: "absolute",
                      top: 12,
                      left: 14,
                      alignItems: "center",
                      px: 1.25,
                      py: 0.4,
                      borderRadius: 99,
                      bgcolor: "rgba(17, 17, 17, 0.78)",
                      border: "1px solid rgba(214, 168, 79, 0.35)",
                    }}
                  >
                    <StarIcon sx={{ fontSize: 15, color: "#D6A84F" }} />
                    <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#fff" }}>
                      {
                        getBarberAverageRating(
                          barber.name,
                          barber.rating,
                          appointments
                        ).rating
                      }
                    </Typography>
                  </Stack>

                  {/* Availability Pill */}
                  <Stack
                    direction="row"
                    spacing={0.75}
                    sx={{
                      position: "absolute",
                      top: 12,
                      right: 14,
                      alignItems: "center",
                      px: 1.25,
                      py: 0.4,
                      borderRadius: 99,
                      bgcolor: !isOnline
                        ? "rgba(248, 113, 113, 0.14)"
                        : booked
                          ? "rgba(255, 255, 255, 0.08)"
                          : "rgba(74, 222, 128, 0.14)",
                      border: !isOnline
                        ? "1px solid rgba(248, 113, 113, 0.35)"
                        : booked
                          ? "1px solid rgba(255, 255, 255, 0.16)"
                          : "1px solid rgba(74, 222, 128, 0.35)",
                    }}
                  >
                    <Box
                      sx={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        bgcolor: !isOnline
                          ? "#F87171"
                          : booked
                            ? "#A1A1AA"
                            : "#4ADE80",
                        boxShadow: !isOnline || booked ? "none" : "0 0 8px #4ADE80",
                      }}
                    />
                    <Typography
                      sx={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: !isOnline
                          ? "#FCA5A5"
                          : booked
                            ? "#D4D4D8"
                            : "#86EFAC",
                      }}
                    >
                      {!isOnline
                        ? "Unavailable"
                        : booked
                          ? `Busy (${activeBookings})`
                          : "Available"}
                    </Typography>
                  </Stack>
                </Box>

                <CardContent sx={{ p: 3, pt: 0 }}>
                  {/* Overlapping Portrait Avatar */}
                  <Avatar
                    src={barber.avatar}
                    alt={barber.name}
                    sx={{
                      width: 92,
                      height: 92,
                      mx: "auto",
                      mt: -6,
                      bgcolor: "#30291D",
                      color: "#D6A84F",
                      border: "3px solid #D6A84F",
                      boxShadow: "0 0 0 4px #1B1B1B, 0 8px 20px rgba(0,0,0,0.5)",
                    }}
                  >
                    <PersonIcon sx={{ fontSize: 44 }} />
                  </Avatar>

                  {/* Name & Role */}
                  <Stack
                    spacing={0.5}
                    sx={{ alignItems: "center", textAlign: "center", mt: 1.5 }}
                  >
                    <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {barber.name}
                      </Typography>
                      <VerifiedIcon sx={{ fontSize: 17, color: "#D6A84F" }} />
                    </Stack>

                    <Typography
                      sx={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#D6A84F",
                        letterSpacing: 0.4,
                      }}
                    >
                      {barber.role}
                    </Typography>

                    <Stack
                      direction="row"
                      spacing={0.6}
                      sx={{ alignItems: "center", pt: 0.35 }}
                    >
                      <EmailIcon sx={{ fontSize: 14, color: "#888" }} />
                      <Typography sx={{ fontSize: 12.5, color: "#BDBDBD" }}>
                        {barber.email}
                      </Typography>
                    </Stack>

                    {barber.phone && (
                      <Stack
                        direction="row"
                        spacing={0.6}
                        sx={{ alignItems: "center" }}
                      >
                        <PhoneIcon sx={{ fontSize: 14, color: "#888" }} />
                        <Typography sx={{ fontSize: 12.5, color: "#BDBDBD" }}>
                          +91 {barber.phone}
                        </Typography>
                      </Stack>
                    )}

                    {(() => {
                      const { rating, reviewCount } = getBarberAverageRating(
                        barber.name,
                        barber.rating,
                        appointments
                      );
                      return (
                        <Stack
                          direction="row"
                          spacing={0.6}
                          sx={{ alignItems: "center", pt: 0.4 }}
                        >
                          <Rating
                            value={rating}
                            precision={0.1}
                            readOnly
                            size="small"
                            sx={{
                              color: "#D6A84F",
                              "& .MuiRating-iconEmpty": { color: "#444" },
                            }}
                          />
                          <Typography sx={{ fontSize: 12, color: "#AAA" }}>
                            ({reviewCount} review{reviewCount === 1 ? "" : "s"})
                          </Typography>
                        </Stack>
                      );
                    })()}
                  </Stack>

                  {/* Specialization & Experience Details */}
                  <Box
                    sx={{
                      mt: 2.5,
                      p: 1.5,
                      bgcolor: "#141414",
                      border: "1px solid #2A2A2A",
                      borderRadius: 2.5,
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                      gap: 1.5,
                    }}
                  >
                    <Box>
                      <Stack direction="row" spacing={0.6} sx={{ alignItems: "center" }}>
                        <ContentCutIcon sx={{ fontSize: 13, color: "#D6A84F" }} />
                        <Typography sx={{ fontSize: 11, color: "#888" }}>
                          Specialization
                        </Typography>
                      </Stack>
                      <Typography sx={{ fontSize: 13, fontWeight: 600, mt: 0.5 }}>
                        {barber.specialization}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        borderTop: { xs: "1px solid #262626", sm: "none" },
                        borderLeft: { xs: "none", sm: "1px solid #262626" },
                        pt: { xs: 1.25, sm: 0 },
                        pl: { xs: 0, sm: 1.5 },
                      }}
                    >
                      <Stack direction="row" spacing={0.6} sx={{ alignItems: "center" }}>
                        <WorkspacePremiumIcon sx={{ fontSize: 14, color: "#D6A84F" }} />
                        <Typography sx={{ fontSize: 11, color: "#888" }}>
                          Experience
                        </Typography>
                      </Stack>
                      <Typography sx={{ fontSize: 13, fontWeight: 600, mt: 0.5 }}>
                        {barber.experience} Years
                      </Typography>
                    </Box>
                  </Box>

                  {/* Latest Customer Review Preview */}
                  {(() => {
                    const latestReview = getBarberReviews(
                      barber.name,
                      appointments
                    )[0];
                    if (!latestReview) return null;
                    return (
                      <Box
                        onClick={() => setSelectedBarber(barber)}
                        sx={{
                          mt: 1.5,
                          p: 1.25,
                          borderRadius: 2,
                          cursor: "pointer",
                          bgcolor: "rgba(214, 168, 79, 0.06)",
                          border: "1px solid rgba(214, 168, 79, 0.22)",
                          "&:hover": { borderColor: "#D6A84F" },
                        }}
                      >
                        <Stack
                          direction="row"
                          sx={{
                            justifyContent: "space-between",
                            alignItems: "center",
                            mb: 0.4,
                          }}
                        >
                          <Typography
                            sx={{ fontSize: 11.5, fontWeight: 700, color: "#D6A84F" }}
                          >
                            {latestReview.customerName} · {latestReview.service}
                          </Typography>
                          <Stack
                            direction="row"
                            spacing={0.25}
                            sx={{ alignItems: "center" }}
                          >
                            <StarIcon sx={{ fontSize: 12, color: "#D6A84F" }} />
                            <Typography
                              sx={{ fontSize: 11, fontWeight: 700, color: "#fff" }}
                            >
                              {latestReview.rating}
                            </Typography>
                          </Stack>
                        </Stack>
                        <Typography
                          sx={{
                            fontSize: 12,
                            color: "#D1D5DB",
                            fontStyle: "italic",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          &ldquo;{latestReview.comment}&rdquo;
                        </Typography>
                      </Box>
                    );
                  })()}

                  <Stack direction="row" spacing={1} sx={{ mt: 2.5 }}>
                    <Button
                      variant="outlined"
                      fullWidth
                      onClick={() => setSelectedBarber(barber)}
                      sx={{
                        py: 1,
                        borderRadius: 2,
                        color: "#D6A84F",
                        borderColor: "#D6A84F",
                        textTransform: "none",
                        fontWeight: 700,
                        "&:hover": {
                          borderColor: "#E7BC69",
                          bgcolor: "rgba(214, 168, 79, 0.12)",
                        },
                      }}
                    >
                      View Details
                    </Button>

                    {barber.backendId && (
                      <>
                        <Tooltip title="Edit barber">
                          <IconButton
                            onClick={() => handleOpenEdit(barber)}
                            sx={{
                              color: "#D6A84F",
                              border: "1px solid #2E2E2E",
                              borderRadius: 2,
                              "&:hover": {
                                borderColor: "#D6A84F",
                                bgcolor: "rgba(214, 168, 79, 0.12)",
                              },
                            }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Delete barber">
                          <IconButton
                            onClick={() => setDeletingBarber(barber)}
                            sx={{
                              color: "#F87171",
                              border: "1px solid #2E2E2E",
                              borderRadius: 2,
                              "&:hover": {
                                borderColor: "#F87171",
                                bgcolor: "rgba(248, 113, 113, 0.12)",
                              },
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
      )}

      {/* Barber Details Dialog */}
      <Dialog
        open={Boolean(selectedBarber)}
        onClose={() => setSelectedBarber(null)}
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
        {selectedBarber && (
          <>
            <DialogTitle
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                pb: 1.5,
              }}
            >
              <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                <Avatar
                  src={selectedBarber.avatar}
                  alt={selectedBarber.name}
                  sx={{
                    width: 56,
                    height: 56,
                    border: "2px solid #D6A84F",
                    bgcolor: "rgba(214,168,79,0.15)",
                    color: "#D6A84F",
                  }}
                >
                  <PersonIcon />
                </Avatar>

                <Box>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {selectedBarber.name}
                    </Typography>
                    <Chip
                      size="small"
                      label={
                        !selectedOnline
                          ? "Unavailable"
                          : selectedBooked
                            ? "Busy"
                            : "Available"
                      }
                      color={
                        !selectedOnline
                          ? "error"
                          : selectedBooked
                            ? "default"
                            : "success"
                      }
                    />
                  </Stack>
                  <Typography sx={{ fontSize: 13, color: "#aaa" }}>
                    {selectedBarber.specialization} · {selectedBarber.experience}{" "}
                    years · ★{" "}
                    {
                      getBarberAverageRating(
                        selectedBarber.name,
                        selectedBarber.rating,
                        appointments
                      ).rating
                    }
                  </Typography>
                  <Stack
                    direction="row"
                    spacing={1.5}
                    useFlexGap
                    sx={{ alignItems: "center", flexWrap: "wrap", mt: 0.35 }}
                  >
                    <Stack
                      direction="row"
                      spacing={0.5}
                      sx={{ alignItems: "center" }}
                    >
                      <EmailIcon sx={{ fontSize: 13, color: "#D6A84F" }} />
                      <Typography sx={{ fontSize: 12.5, color: "#CFCFCF" }}>
                        {selectedBarber.email}
                      </Typography>
                    </Stack>

                    {selectedBarber.phone && (
                      <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{ alignItems: "center" }}
                      >
                        <PhoneIcon sx={{ fontSize: 13, color: "#D6A84F" }} />
                        <Typography sx={{ fontSize: 12.5, color: "#CFCFCF" }}>
                          +91 {selectedBarber.phone}
                        </Typography>
                      </Stack>
                    )}
                  </Stack>
                </Box>
              </Stack>

              <IconButton
                onClick={() => setSelectedBarber(null)}
                sx={{ color: "#aaa" }}
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>

            <Divider sx={{ borderColor: "#2C2C2C" }} />

            <DialogContent sx={{ pt: 2.5 }}>
              {/* Stats Summary */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(2, 1fr)",
                    sm: "repeat(4, 1fr)",
                  },
                  gap: 1.5,
                  mb: 3,
                }}
              >
                {[
                  { label: "Total", value: selectedBarberStats.total },
                  { label: "Active", value: selectedBarberStats.active },
                  { label: "Completed", value: selectedBarberStats.completed },
                  {
                    label: "Value",
                    value: `₹${selectedBarberStats.revenue}`,
                    gold: true,
                  },
                ].map((stat) => (
                  <Box
                    key={stat.label}
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: "#141414",
                      border: "1px solid #2A2A2A",
                      textAlign: "center",
                    }}
                  >
                    <Typography sx={{ fontSize: 11, color: "#888" }}>
                      {stat.label}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: stat.gold ? "#D6A84F" : "#fff",
                        mt: 0.25,
                      }}
                    >
                      {stat.value}
                    </Typography>
                  </Box>
                ))}
              </Box>

              <Typography sx={{ fontWeight: 700, fontSize: 14, mb: 1.5 }}>
                Assigned Appointments ({selectedBarberAppointments.length})
              </Typography>

              {selectedBarberAppointments.length === 0 ? (
                <Box
                  sx={{
                    p: 3,
                    textAlign: "center",
                    borderRadius: 2,
                    bgcolor: "#141414",
                    border: "1px dashed #2E2E2E",
                  }}
                >
                  <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                    No appointments assigned to {selectedBarber.name} yet.
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={1.25} sx={{ maxHeight: 220, overflowY: "auto" }}>
                  {selectedBarberAppointments.map((item) => (
                    <Stack
                      key={item.id}
                      direction="row"
                      sx={{
                        justifyContent: "space-between",
                        alignItems: "center",
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: "#141414",
                        border: "1px solid #282828",
                      }}
                    >
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
                          {item.service}
                        </Typography>
                        <Stack
                          direction="row"
                          spacing={1.5}
                          sx={{ alignItems: "center", mt: 0.5 }}
                        >
                          <Stack
                            direction="row"
                            spacing={0.5}
                            sx={{ alignItems: "center" }}
                          >
                            <CalendarMonthIcon
                              sx={{ fontSize: 14, color: "#D6A84F" }}
                            />
                            <Typography sx={{ fontSize: 12, color: "#aaa" }}>
                              {item.date}
                            </Typography>
                          </Stack>
                          <Stack
                            direction="row"
                            spacing={0.5}
                            sx={{ alignItems: "center" }}
                          >
                            <AccessTimeIcon
                              sx={{ fontSize: 14, color: "#D6A84F" }}
                            />
                            <Typography sx={{ fontSize: 12, color: "#aaa" }}>
                              {item.time}
                            </Typography>
                          </Stack>
                        </Stack>
                      </Box>

                      <Stack spacing={0.5} sx={{ alignItems: "flex-end" }}>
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
                        <Typography
                          sx={{ fontSize: 12, fontWeight: 700, color: "#D6A84F" }}
                        >
                          ₹{item.price}
                        </Typography>
                      </Stack>
                    </Stack>
                  ))}
                </Stack>
              )}

              {/* Customer Reviews Section */}
              {(() => {
                const reviews = getBarberReviews(
                  selectedBarber.name,
                  appointments
                );
                return (
                  <Box sx={{ mt: 3 }}>
                    <Typography sx={{ fontWeight: 700, fontSize: 14, mb: 1.5 }}>
                      Customer Reviews ({reviews.length})
                    </Typography>

                    {reviews.length === 0 ? (
                      <Box
                        sx={{
                          p: 2.5,
                          textAlign: "center",
                          borderRadius: 2,
                          bgcolor: "#141414",
                          border: "1px dashed #2E2E2E",
                        }}
                      >
                        <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                          No customer reviews yet.
                        </Typography>
                      </Box>
                    ) : (
                      <Stack spacing={1.25} sx={{ maxHeight: 220, overflowY: "auto" }}>
                        {reviews.map((rev) => (
                          <Box
                            key={rev.id}
                            sx={{
                              p: 1.5,
                              borderRadius: 2,
                              bgcolor: "#141414",
                              border: "1px solid #282828",
                            }}
                          >
                            <Stack
                              direction="row"
                              sx={{
                                justifyContent: "space-between",
                                alignItems: "center",
                                mb: 0.5,
                              }}
                            >
                              <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
                                {rev.customerName}{" "}
                                <Box
                                  component="span"
                                  sx={{ fontWeight: 400, color: "#888", fontSize: 12 }}
                                >
                                  · {rev.service} · {rev.date}
                                </Box>
                              </Typography>
                              <Rating
                                value={rev.rating}
                                readOnly
                                size="small"
                                sx={{ color: "#D6A84F" }}
                              />
                            </Stack>
                            <Typography sx={{ fontSize: 12.5, color: "#D1D5DB" }}>
                              &ldquo;{rev.comment}&rdquo;
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    )}
                  </Box>
                );
              })()}
            </DialogContent>

            <Divider sx={{ borderColor: "#2C2C2C" }} />

            <DialogActions sx={{ p: 2, gap: 1 }}>
              <Button
                onClick={() => setSelectedBarber(null)}
                sx={{ color: "#aaa", textTransform: "none" }}
              >
                Close
              </Button>
              <Button
                variant="contained"
                onClick={() => {
                  setSelectedBarber(null);
                  navigate("/admin/appointments");
                }}
                sx={{
                  bgcolor: "#D6A84F",
                  color: "#111",
                  fontWeight: 700,
                  textTransform: "none",
                  "&:hover": { bgcolor: "#E7BC69" },
                }}
              >
                Manage Appointments
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Add Barber Dialog (POST /api/barbers) */}
      <Dialog
        open={addOpen}
        onClose={() => !submitting && setAddOpen(false)}
        maxWidth="xs"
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
        <DialogTitle sx={{ fontWeight: 700 }}>Add New Barber</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {addError && <Alert severity="error">{addError}</Alert>}
            <TextField
              label="Full Name"
              placeholder="e.g. Arun"
              fullWidth
              value={addName}
              onChange={(e) => {
                setAddName(e.target.value);
                setAddError(null);
              }}
              sx={dialogInputSx}
            />
            <TextField
              label="Email Address"
              type="email"
              placeholder="barber@stylecraft.com"
              fullWidth
              value={addEmail}
              onChange={(e) => {
                setAddEmail(e.target.value);
                setAddError(null);
              }}
              sx={dialogInputSx}
            />
            <TextField
              label="Password"
              type="password"
              placeholder="Min 4 characters"
              fullWidth
              value={addPassword}
              onChange={(e) => {
                setAddPassword(e.target.value);
                setAddError(null);
              }}
              sx={dialogInputSx}
            />
            <TextField
              label="Mobile Number (Optional)"
              placeholder="e.g. 9876543210"
              fullWidth
              value={addMobile}
              onChange={(e) => {
                setAddMobile(e.target.value);
                setAddError(null);
              }}
              sx={dialogInputSx}
            />
            <TextField
              label="Specialization"
              placeholder="e.g. Classic Haircuts & Fades"
              fullWidth
              value={addSpecialization}
              onChange={(e) => {
                setAddSpecialization(e.target.value);
                setAddError(null);
              }}
              sx={dialogInputSx}
            />
            <TextField
              label="Experience (Years)"
              type="number"
              slotProps={{ htmlInput: { min: 0 } }}
              fullWidth
              value={addExperience}
              onChange={(e) => {
                setAddExperience(e.target.value);
                setAddError(null);
              }}
              sx={dialogInputSx}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button
            onClick={() => setAddOpen(false)}
            disabled={submitting}
            sx={{ color: "#aaa", textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateSubmit}
            disabled={submitting}
            sx={{
              bgcolor: "#D6A84F",
              color: "#111",
              fontWeight: 700,
              textTransform: "none",
              "&:hover": { bgcolor: "#E7BC69" },
            }}
          >
            {submitting ? "Creating..." : "Create Barber"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Barber Dialog (PUT /api/barbers/:id) */}
      <Dialog
        open={Boolean(editingBarber)}
        onClose={() => !submitting && setEditingBarber(null)}
        maxWidth="xs"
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
        <DialogTitle sx={{ fontWeight: 700 }}>
          Edit {editingBarber?.name}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {editError && <Alert severity="error">{editError}</Alert>}
            <TextField
              label="Full Name"
              fullWidth
              value={editName}
              onChange={(e) => {
                setEditName(e.target.value);
                setEditError(null);
              }}
              sx={dialogInputSx}
            />
            <TextField
              label="Email Address"
              type="email"
              fullWidth
              value={editEmail}
              onChange={(e) => {
                setEditEmail(e.target.value);
                setEditError(null);
              }}
              sx={dialogInputSx}
            />
            <TextField
              label="Mobile Number"
              placeholder="e.g. 9876543210"
              fullWidth
              value={editMobile}
              onChange={(e) => {
                setEditMobile(e.target.value);
                setEditError(null);
              }}
              sx={dialogInputSx}
            />
            <TextField
              label="Specialization"
              fullWidth
              value={editSpecialization}
              onChange={(e) => {
                setEditSpecialization(e.target.value);
                setEditError(null);
              }}
              sx={dialogInputSx}
            />
            <TextField
              label="Experience (Years)"
              type="number"
              slotProps={{ htmlInput: { min: 0 } }}
              fullWidth
              value={editExperience}
              onChange={(e) => {
                setEditExperience(e.target.value);
                setEditError(null);
              }}
              sx={dialogInputSx}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={editAvailable}
                  onChange={(e) => setEditAvailable(e.target.checked)}
                  sx={{
                    "& .MuiSwitch-switchBase.Mui-checked": {
                      color: "#D6A84F",
                    },
                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                      bgcolor: "#D6A84F",
                    },
                  }}
                />
              }
              label="Available for bookings"
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button
            onClick={() => setEditingBarber(null)}
            disabled={submitting}
            sx={{ color: "#aaa", textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleUpdateSubmit}
            disabled={submitting}
            sx={{
              bgcolor: "#D6A84F",
              color: "#111",
              fontWeight: 700,
              textTransform: "none",
              "&:hover": { bgcolor: "#E7BC69" },
            }}
          >
            {submitting ? "Saving..." : "Save Changes"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Barber Dialog (DELETE /api/barbers/:id) */}
      <Dialog
        open={Boolean(deletingBarber)}
        onClose={() => !submitting && setDeletingBarber(null)}
        maxWidth="xs"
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
        <DialogTitle sx={{ fontWeight: 700 }}>Delete Barber</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 14, color: "#D1D5DB" }}>
            Are you sure you want to delete{" "}
            <Box component="span" sx={{ fontWeight: 700, color: "#fff" }}>
              {deletingBarber?.name}
            </Box>
            ? This will remove both their barber profile and login account.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button
            onClick={() => setDeletingBarber(null)}
            disabled={submitting}
            sx={{ color: "#aaa", textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteConfirm}
            disabled={submitting}
            sx={{ fontWeight: 700, textTransform: "none" }}
          >
            {submitting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ManageBarbers;
