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
  Switch,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import RestartAltIcon from "@mui/icons-material/RestartAlt";

import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/store";
import {
  addTimeSlot,
  applyDayToAllWeek,
  clearDateOverride,
  deleteTimeSlot,
  resetDefaultTimeSlots,
  toggleTimeSlot,
  updateTimeSlot,
} from "../../redux/slotSlice";
import type { TimeSlotItem, WeekDay } from "../../types/appointment.types";
import { WEEK_DAY_LABELS, WEEK_DAYS } from "../../utils/constants";
import {
  formatTimeSlotLabel,
  getWeekDateMapByOffset,
} from "../../utils/dateUtils";
import { getSlotsForDate } from "../../utils/helpers";

const quickAddSuggestions = [
  "08:30 AM",
  "01:00 PM",
  "06:00 PM",
  "07:00 PM",
  "08:00 PM",
];

interface TimeSlotsManagerModalProps {
  open: boolean;
  onClose: () => void;
}

function TimeSlotsManagerModal({ open, onClose }: TimeSlotsManagerModalProps) {
  const dispatch = useDispatch<AppDispatch>();
  const weeklySlots = useSelector(
    (state: RootState) => state.slots.weeklySlots
  );
  const dateOverrides = useSelector(
    (state: RootState) => state.slots.dateOverrides
  );

  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState<WeekDay>("Mon");
  const [editScope, setEditScope] = useState<"weekly" | "date">("weekly");
  const [newLabel, setNewLabel] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  const weekDates = getWeekDateMapByOffset(weekOffset);
  const selectedDateInfo = weekDates[selectedDay];
  const hasOverrideForSelectedDate = Boolean(
    dateOverrides[selectedDateInfo.iso]
  );

  const slots = getSlotsForDate(
    weeklySlots,
    dateOverrides,
    editScope === "date" || hasOverrideForSelectedDate
      ? selectedDateInfo.iso
      : "",
    selectedDay
  );
  const enabledCount = slots.filter((s) => s.enabled).length;

  const targetIsoDate =
    editScope === "date" ? selectedDateInfo.iso : undefined;

  const handleDaySelect = (day: WeekDay) => {
    setSelectedDay(day);
    const nextIso = weekDates[day].iso;
    setEditScope(dateOverrides[nextIso] ? "date" : "weekly");
    setEditingId(null);
    setEditLabel("");
    setError(null);
    setCopiedNotice(null);
  };

  const handleWeekChange = (nextOffset: number) => {
    setWeekOffset(nextOffset);
    const nextWeekDates = getWeekDateMapByOffset(nextOffset);
    const nextIso = nextWeekDates[selectedDay].iso;
    setEditScope(dateOverrides[nextIso] ? "date" : "weekly");
    setEditingId(null);
    setError(null);
    setCopiedNotice(null);
  };

  const handleAdd = (labelToAdd = newLabel) => {
    const formatted = formatTimeSlotLabel(labelToAdd);
    if (!formatted) {
      setError("Please enter a time slot (e.g. 06:00 PM).");
      return;
    }
    if (
      slots.some(
        (s) =>
          formatTimeSlotLabel(s.label).toLowerCase() === formatted.toLowerCase()
      )
    ) {
      setError(
        `"${formatted}" is already listed for ${WEEK_DAY_LABELS[selectedDay]}.`
      );
      return;
    }
    dispatch(
      addTimeSlot({
        day: selectedDay,
        label: formatted,
        isoDate: targetIsoDate,
      })
    );
    setNewLabel("");
    setError(null);
    setCopiedNotice(null);
  };

  const startEdit = (slot: TimeSlotItem) => {
    setEditingId(slot.id);
    setEditLabel(slot.label);
    setError(null);
  };

  const handleSaveEdit = (id: number) => {
    const formatted = formatTimeSlotLabel(editLabel);
    if (!formatted) {
      setError("Slot label cannot be empty.");
      return;
    }
    if (
      slots.some(
        (s) =>
          s.id !== id &&
          formatTimeSlotLabel(s.label).toLowerCase() === formatted.toLowerCase()
      )
    ) {
      setError(
        `"${formatted}" already exists for ${WEEK_DAY_LABELS[selectedDay]}.`
      );
      return;
    }
    dispatch(
      updateTimeSlot({
        day: selectedDay,
        id,
        label: formatted,
        isoDate: targetIsoDate,
      })
    );
    setEditingId(null);
    setEditLabel("");
    setError(null);
  };

  return (
    <Dialog
      open={open}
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
          <AccessTimeIcon sx={{ color: "#D6A84F" }} />
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
              Weekly Time Slots (Mon – Sun)
            </Typography>
            <Typography sx={{ fontSize: 12, color: "#9E9E9E" }}>
              {WEEK_DAY_LABELS[selectedDay]} · {selectedDateInfo.fullDate}:{" "}
              {enabledCount} of {slots.length} slots active
            </Typography>
          </Box>
        </Stack>

        <IconButton onClick={onClose} sx={{ color: "#aaa" }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider sx={{ borderColor: "#2C2C2C" }} />

      <DialogContent sx={{ pt: 2.25 }}>
        <Stack spacing={2}>
          {/* Week Switcher (< Prev Week | Range | Next Week >) */}
          <Stack
            direction="row"
            sx={{
              justifyContent: "space-between",
              alignItems: "center",
              px: 1.25,
              py: 0.75,
              borderRadius: 2,
              bgcolor: "#141414",
              border: "1px solid #2A2A2A",
              gap: 1,
            }}
          >
            <Button
              size="small"
              startIcon={<ArrowBackIcon sx={{ fontSize: 15 }} />}
              onClick={() => handleWeekChange(weekOffset - 1)}
              sx={{
                color: "#CFCFCF",
                textTransform: "none",
                fontWeight: 600,
                fontSize: 12,
                "&:hover": { color: "#D6A84F" },
              }}
            >
              Prev
            </Button>

            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}
            >
              <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#fff" }}>
                {weekDates.Mon.shortDate} – {weekDates.Sun.fullDate}
              </Typography>
              {weekOffset !== 0 && (
                <Chip
                  size="small"
                  label="This Week"
                  onClick={() => handleWeekChange(0)}
                  sx={{
                    height: 20,
                    fontSize: 10.5,
                    fontWeight: 700,
                    cursor: "pointer",
                    bgcolor: "rgba(214, 168, 79, 0.16)",
                    color: "#D6A84F",
                  }}
                />
              )}
            </Stack>

            <Button
              size="small"
              endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
              onClick={() => handleWeekChange(weekOffset + 1)}
              sx={{
                color: "#CFCFCF",
                textTransform: "none",
                fontWeight: 600,
                fontSize: 12,
                "&:hover": { color: "#D6A84F" },
              }}
            >
              Next
            </Button>
          </Stack>

          {/* Mon - Sun Day Tabs */}
          <Box>
            <Stack
              direction="row"
              spacing={0.75}
              sx={{
                p: 0.5,
                bgcolor: "#121212",
                border: "1px solid #2A2A2A",
                borderRadius: 2.5,
                flexWrap: "wrap",
                gap: 0.5,
              }}
            >
              {WEEK_DAYS.map((day) => {
                const active = selectedDay === day;
                const info = weekDates[day];
                const daySlots = getSlotsForDate(
                  weeklySlots,
                  dateOverrides,
                  info.iso,
                  day
                );
                const activeCount = daySlots.filter((s) => s.enabled).length;
                const hasCustom = Boolean(dateOverrides[info.iso]);

                return (
                  <Button
                    key={day}
                    size="small"
                    onClick={() => handleDaySelect(day)}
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
                      border:
                        hasCustom && !active
                          ? "1px solid rgba(214, 168, 79, 0.45)"
                          : "1px solid transparent",
                      "&:hover": {
                        bgcolor: active ? "#E7BC69" : "rgba(214, 168, 79, 0.1)",
                        color: active ? "#111" : "#fff",
                      },
                    }}
                  >
                    <Box component="span">
                      {day} ({activeCount})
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
                      {info.shortDate}
                    </Box>
                  </Button>
                );
              })}
            </Stack>

            {/* Edit Scope: Weekly Default vs Specific Date Override */}
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              sx={{
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", sm: "center" },
                mt: 1.25,
              }}
            >
              <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap", gap: 0.75 }}>
                <Chip
                  size="small"
                  label={`Every ${WEEK_DAY_LABELS[selectedDay]}`}
                  onClick={() => {
                    setEditScope("weekly");
                    setEditingId(null);
                  }}
                  sx={{
                    cursor: "pointer",
                    fontWeight: 700,
                    fontSize: 11.5,
                    bgcolor:
                      editScope === "weekly"
                        ? "rgba(214, 168, 79, 0.18)"
                        : "#151515",
                    color: editScope === "weekly" ? "#D6A84F" : "#AAA",
                    border:
                      editScope === "weekly"
                        ? "1px solid #D6A84F"
                        : "1px solid #2A2A2A",
                  }}
                />
                <Chip
                  size="small"
                  label={`Only ${selectedDateInfo.fullDate}`}
                  onClick={() => {
                    setEditScope("date");
                    setEditingId(null);
                  }}
                  sx={{
                    cursor: "pointer",
                    fontWeight: 700,
                    fontSize: 11.5,
                    bgcolor:
                      editScope === "date"
                        ? "rgba(214, 168, 79, 0.18)"
                        : "#151515",
                    color: editScope === "date" ? "#D6A84F" : "#AAA",
                    border:
                      editScope === "date"
                        ? "1px solid #D6A84F"
                        : "1px solid #2A2A2A",
                  }}
                />
                {hasOverrideForSelectedDate && (
                  <Chip
                    size="small"
                    label="Clear Custom Date"
                    onDelete={() => {
                      dispatch(clearDateOverride(selectedDateInfo.iso));
                      setEditScope("weekly");
                    }}
                    sx={{
                      fontSize: 11,
                      bgcolor: "rgba(251, 191, 36, 0.14)",
                      color: "#FDE68A",
                    }}
                  />
                )}
              </Stack>

              {editScope === "weekly" && (
                <Button
                  size="small"
                  onClick={() => {
                    dispatch(applyDayToAllWeek(selectedDay));
                    setCopiedNotice(
                      `${WEEK_DAY_LABELS[selectedDay]} schedule applied to Mon – Sun.`
                    );
                  }}
                  sx={{
                    color: "#D6A84F",
                    textTransform: "none",
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  Copy {selectedDay} to All Days
                </Button>
              )}
            </Stack>
          </Box>

          {error && <Alert severity="error">{error}</Alert>}
          {copiedNotice && <Alert severity="success">{copiedNotice}</Alert>}

          {/* Add New Time Slot */}
          <Box
            sx={{
              p: 1.75,
              borderRadius: 2.5,
              bgcolor: "#141414",
              border: "1px solid #2A2A2A",
            }}
          >
            <Typography
              sx={{ fontSize: 12, color: "#D6A84F", fontWeight: 700, mb: 1 }}
            >
              Add Slot for{" "}
              {editScope === "date"
                ? selectedDateInfo.fullDate
                : `Every ${WEEK_DAY_LABELS[selectedDay]}`}
            </Typography>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
              <TextField
                size="small"
                fullWidth
                placeholder="e.g. 09:30 AM or 06:00 PM"
                value={newLabel}
                onChange={(e) => {
                  setNewLabel(e.target.value);
                  setError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAdd();
                  }
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    bgcolor: "#1B1B1B",
                    borderRadius: 2,
                    "& fieldset": { borderColor: "#2E2E2E" },
                    "&:hover fieldset": { borderColor: "#D6A84F" },
                  },
                }}
              />
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleAdd()}
                sx={{
                  bgcolor: "#D6A84F",
                  color: "#111",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: 2,
                  px: 2.25,
                  flexShrink: 0,
                  "&:hover": { bgcolor: "#E7BC69" },
                }}
              >
                Add Slot
              </Button>
            </Stack>

            <Stack
              direction="row"
              spacing={0.75}
              sx={{ flexWrap: "wrap", gap: 0.75, mt: 1.25 }}
            >
              {quickAddSuggestions
                .filter(
                  (s) =>
                    !slots.some(
                      (existing) =>
                        formatTimeSlotLabel(existing.label).toLowerCase() ===
                        s.toLowerCase()
                    )
                )
                .map((suggestion) => (
                  <Chip
                    key={suggestion}
                    size="small"
                    icon={<AddIcon sx={{ fontSize: 14, color: "#D6A84F" }} />}
                    label={suggestion}
                    onClick={() => handleAdd(suggestion)}
                    sx={{
                      cursor: "pointer",
                      bgcolor: "#1D1D1D",
                      color: "#CFCFCF",
                      border: "1px solid #2E2E2E",
                      fontSize: 11.5,
                      "&:hover": { borderColor: "#D6A84F", color: "#D6A84F" },
                    }}
                  />
                ))}
            </Stack>
          </Box>

          {/* Existing Slots List */}
          {slots.length === 0 ? (
            <Box
              sx={{
                p: 3,
                textAlign: "center",
                borderRadius: 2,
                bgcolor: "#141414",
                border: "1px dashed #333",
              }}
            >
              <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                No time slots configured for{" "}
                {editScope === "date"
                  ? selectedDateInfo.fullDate
                  : WEEK_DAY_LABELS[selectedDay]}
                .
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1} sx={{ maxHeight: 250, overflowY: "auto", pr: 0.5 }}>
              {slots.map((slot) => {
                const isEditing = editingId === slot.id;

                return (
                  <Stack
                    key={slot.id}
                    direction="row"
                    spacing={1}
                    sx={{
                      justifyContent: "space-between",
                      alignItems: "center",
                      px: 1.5,
                      py: 1,
                      borderRadius: 2,
                      bgcolor: "#141414",
                      border: slot.enabled
                        ? "1px solid #2C2C2C"
                        : "1px dashed #2A2A2A",
                      opacity: slot.enabled ? 1 : 0.65,
                    }}
                  >
                    {isEditing ? (
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ flex: 1, alignItems: "center" }}
                      >
                        <TextField
                          size="small"
                          value={editLabel}
                          onChange={(e) => {
                            setEditLabel(e.target.value);
                            setError(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleSaveEdit(slot.id);
                            }
                          }}
                          sx={{
                            flex: 1,
                            "& .MuiOutlinedInput-root": {
                              bgcolor: "#1B1B1B",
                              borderRadius: 1.5,
                            },
                          }}
                        />
                        <IconButton
                          size="small"
                          aria-label="Save slot"
                          onClick={() => handleSaveEdit(slot.id)}
                          sx={{ color: "#4ADE80" }}
                        >
                          <CheckIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          aria-label="Cancel edit"
                          onClick={() => setEditingId(null)}
                          sx={{ color: "#aaa" }}
                        >
                          <CloseIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    ) : (
                      <>
                        <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                          <AccessTimeIcon
                            sx={{
                              fontSize: 17,
                              color: slot.enabled ? "#D6A84F" : "#666",
                            }}
                          />
                          <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                            {slot.label}
                          </Typography>
                          <Chip
                            size="small"
                            label={slot.enabled ? "Active" : "Hidden"}
                            sx={{
                              height: 20,
                              fontSize: 10.5,
                              fontWeight: 700,
                              bgcolor: slot.enabled
                                ? "rgba(74, 222, 128, 0.14)"
                                : "rgba(255, 255, 255, 0.08)",
                              color: slot.enabled ? "#86EFAC" : "#9CA3AF",
                            }}
                          />
                        </Stack>

                        <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                          <Tooltip
                            title={
                              slot.enabled ? "Hide slot" : "Show slot"
                            }
                          >
                            <Switch
                              size="small"
                              checked={slot.enabled}
                              color="success"
                              onChange={() =>
                                dispatch(
                                  toggleTimeSlot({
                                    day: selectedDay,
                                    id: slot.id,
                                    isoDate: targetIsoDate,
                                  })
                                )
                              }
                            />
                          </Tooltip>

                          <Tooltip title="Edit slot">
                            <IconButton
                              size="small"
                              aria-label={`Edit ${slot.label}`}
                              onClick={() => startEdit(slot)}
                              sx={{ color: "#D6A84F" }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Delete slot">
                            <IconButton
                              size="small"
                              aria-label={`Delete ${slot.label}`}
                              onClick={() =>
                                dispatch(
                                  deleteTimeSlot({
                                    day: selectedDay,
                                    id: slot.id,
                                    isoDate: targetIsoDate,
                                  })
                                )
                              }
                              sx={{ color: "#F87171" }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </>
                    )}
                  </Stack>
                );
              })}
            </Stack>
          )}
        </Stack>
      </DialogContent>

      <Divider sx={{ borderColor: "#2C2C2C" }} />

      <DialogActions
        sx={{ p: 2, justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}
      >
        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
          <Button
            size="small"
            startIcon={<RestartAltIcon />}
            onClick={() => {
              dispatch(resetDefaultTimeSlots(selectedDay));
              setError(null);
              setCopiedNotice(null);
            }}
            sx={{ color: "#BDBDBD", textTransform: "none" }}
          >
            Reset {selectedDay}
          </Button>
          <Button
            size="small"
            onClick={() => {
              dispatch(resetDefaultTimeSlots());
              setEditScope("weekly");
              setError(null);
              setCopiedNotice(null);
            }}
            sx={{ color: "#888", textTransform: "none" }}
          >
            Reset All Week
          </Button>
        </Stack>

        <Button
          variant="contained"
          onClick={onClose}
          sx={{
            bgcolor: "#D6A84F",
            color: "#111",
            fontWeight: 700,
            textTransform: "none",
            borderRadius: 2,
            "&:hover": { bgcolor: "#E7BC69" },
          }}
        >
          Done
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default TimeSlotsManagerModal;
