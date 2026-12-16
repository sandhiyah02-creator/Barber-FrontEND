import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  PersistedSlotData,
  TimeSlotItem,
  WeekDateInfo,
  WeekDay,
  WeeklyTimeSlots,
} from "../types/appointment.types";
import {
  DEFAULT_TIME_SLOTS,
  DEFAULT_WEEKLY_SLOTS,
  SLOTS_STORAGE_KEY,
  WEEK_DAY_LABELS,
  WEEK_DAYS,
} from "../utils/constants";
import {
  createWeekFromSlots,
  formatTimeSlotLabel,
  getTodayIsoDate,
  getWeekDateMapByOffset,
  getWeekDayFromDate,
  getWeekOffsetForDate,
  normalizeAndSortSlots,
  toLocalIsoDate,
} from "../utils/dateUtils";
import { getSlotsForDate } from "../utils/helpers";
import { loadTimeSlots, saveTimeSlots } from "../services/serviceService";

export type {
  PersistedSlotData,
  TimeSlotItem,
  WeekDateInfo,
  WeekDay,
  WeeklyTimeSlots,
};
export {
  DEFAULT_TIME_SLOTS,
  DEFAULT_WEEKLY_SLOTS,
  formatTimeSlotLabel,
  getSlotsForDate,
  getTodayIsoDate,
  getWeekDateMapByOffset,
  getWeekDayFromDate,
  getWeekOffsetForDate,
  loadTimeSlots,
  SLOTS_STORAGE_KEY,
  toLocalIsoDate,
  WEEK_DAY_LABELS,
  WEEK_DAYS,
};

const initialState: PersistedSlotData = loadTimeSlots();

function getEditableTarget(
  state: PersistedSlotData,
  day: WeekDay,
  isoDate?: string
): TimeSlotItem[] {
  if (isoDate) {
    if (!state.dateOverrides[isoDate]) {
      state.dateOverrides[isoDate] = (state.weeklySlots[day] ?? []).map((s) => ({
        ...s,
      }));
    }
    return state.dateOverrides[isoDate];
  }
  return state.weeklySlots[day] ?? [];
}

function setEditableTarget(
  state: PersistedSlotData,
  day: WeekDay,
  nextSlots: TimeSlotItem[],
  isoDate?: string
) {
  if (isoDate) {
    state.dateOverrides[isoDate] = nextSlots;
  } else {
    state.weeklySlots[day] = nextSlots;
  }
}

const slotSlice = createSlice({
  name: "slots",
  initialState,
  reducers: {
    addTimeSlot: (
      state,
      action: PayloadAction<{ day: WeekDay; label: string; isoDate?: string }>
    ) => {
      const { day, isoDate } = action.payload;
      const label = formatTimeSlotLabel(action.payload.label);
      if (!label) return;

      const current = getEditableTarget(state, day, isoDate);
      if (current.some((s) => formatTimeSlotLabel(s.label) === label)) return;

      setEditableTarget(
        state,
        day,
        normalizeAndSortSlots([
          ...current,
          { id: Date.now(), label, enabled: true },
        ]),
        isoDate
      );
      saveTimeSlots(state);
    },

    updateTimeSlot: (
      state,
      action: PayloadAction<{
        day: WeekDay;
        id: number;
        label: string;
        isoDate?: string;
      }>
    ) => {
      const { day, id, isoDate } = action.payload;
      const nextLabel = formatTimeSlotLabel(action.payload.label);
      if (!nextLabel) return;

      const current = getEditableTarget(state, day, isoDate);
      if (
        current.some(
          (s) => s.id !== id && formatTimeSlotLabel(s.label) === nextLabel
        )
      ) {
        return;
      }

      setEditableTarget(
        state,
        day,
        normalizeAndSortSlots(
          current.map((s) => (s.id === id ? { ...s, label: nextLabel } : s))
        ),
        isoDate
      );
      saveTimeSlots(state);
    },

    toggleTimeSlot: (
      state,
      action: PayloadAction<{ day: WeekDay; id: number; isoDate?: string }>
    ) => {
      const { day, id, isoDate } = action.payload;
      const current = getEditableTarget(state, day, isoDate);
      const target = current.find((s) => s.id === id);
      if (target) {
        target.enabled = !target.enabled;
        saveTimeSlots(state);
      }
    },

    deleteTimeSlot: (
      state,
      action: PayloadAction<{ day: WeekDay; id: number; isoDate?: string }>
    ) => {
      const { day, id, isoDate } = action.payload;
      const current = getEditableTarget(state, day, isoDate);
      setEditableTarget(
        state,
        day,
        current.filter((s) => s.id !== id),
        isoDate
      );
      saveTimeSlots(state);
    },

    clearDateOverride: (state, action: PayloadAction<string>) => {
      delete state.dateOverrides[action.payload];
      saveTimeSlots(state);
    },

    applyDayToAllWeek: (state, action: PayloadAction<WeekDay>) => {
      const source = state.weeklySlots[action.payload] ?? [];
      state.weeklySlots = createWeekFromSlots(source);
      saveTimeSlots(state);
    },

    resetDefaultTimeSlots: (
      state,
      action: PayloadAction<WeekDay | undefined>
    ) => {
      if (action.payload) {
        state.weeklySlots[action.payload] = DEFAULT_TIME_SLOTS.map((s) => ({
          ...s,
        }));
      } else {
        state.weeklySlots = DEFAULT_WEEKLY_SLOTS;
        state.dateOverrides = {};
      }
      saveTimeSlots(state);
    },

    syncTimeSlots: (state, action: PayloadAction<PersistedSlotData>) => {
      state.weeklySlots = action.payload.weeklySlots;
      state.dateOverrides = action.payload.dateOverrides;
    },
  },
});

export const {
  addTimeSlot,
  updateTimeSlot,
  toggleTimeSlot,
  deleteTimeSlot,
  clearDateOverride,
  applyDayToAllWeek,
  resetDefaultTimeSlots,
  syncTimeSlots,
} = slotSlice.actions;

export default slotSlice.reducer;
