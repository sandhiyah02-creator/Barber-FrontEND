import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  BarberPersistedState,
  BarberProfileInfo,
  BarberReviewItem,
  BarberSliceState,
  CreateBarberPayload,
  UpdateBarberPayload,
} from "../types/barber.types";
import {
  BARBER_ROSTER,
  BARBERS_STORAGE_KEY,
  DEFAULT_BARBER_REVIEWS,
} from "../utils/constants";
import {
  createBarberApi,
  deleteBarberApi,
  fetchBarbersApi,
  loadBarberState,
  saveBarberState,
  updateBarberApi,
} from "../services/barberService";
import { getApiErrorMessage } from "../services/authService";
import { getBarberAverageRating, getBarberReviews } from "../utils/helpers";

export type {
  BarberPersistedState,
  BarberProfileInfo,
  BarberReviewItem,
  BarberSliceState,
};
export {
  BARBER_ROSTER,
  BARBERS_STORAGE_KEY,
  DEFAULT_BARBER_REVIEWS,
  getBarberAverageRating,
  getBarberReviews,
  loadBarberState,
};

function toPersistedState(state: BarberSliceState): BarberPersistedState {
  return {
    activeBarber: state.activeBarber,
    availabilityMap: state.availabilityMap,
    breakWindows: state.breakWindows,
  };
}

export const fetchBarbersThunk = createAsyncThunk<
  BarberProfileInfo[],
  void,
  { rejectValue: string }
>("barbers/fetchAll", async (_, { rejectWithValue }) => {
  try {
    return await fetchBarbersApi();
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Failed to load barbers.")
    );
  }
});

export const createBarberThunk = createAsyncThunk<
  { barber: BarberProfileInfo; message: string },
  CreateBarberPayload,
  { rejectValue: string }
>("barbers/create", async (payload, { rejectWithValue }) => {
  try {
    return await createBarberApi(payload);
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Failed to create barber.")
    );
  }
});

export const updateBarberThunk = createAsyncThunk<
  { id: string; barber: BarberProfileInfo; message: string },
  { id: string; updates: UpdateBarberPayload },
  { rejectValue: string }
>("barbers/update", async ({ id, updates }, { rejectWithValue }) => {
  try {
    const res = await updateBarberApi(id, updates);
    return {
      id,
      barber: res.barber,
      message: res.message,
    };
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Failed to update barber.")
    );
  }
});

export const deleteBarberThunk = createAsyncThunk<
  { id: string; message: string },
  string,
  { rejectValue: string }
>("barbers/delete", async (id, { rejectWithValue }) => {
  try {
    return await deleteBarberApi(id);
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Failed to delete barber.")
    );
  }
});

const persisted = loadBarberState();

const initialState: BarberSliceState = {
  ...persisted,
  barbers: [],
  loadedFromApi: false,
  loading: false,
  submitting: false,
  error: null,
};

const barberSlice = createSlice({
  name: "barbers",
  initialState,
  reducers: {
    setActiveBarber: (state, action: PayloadAction<string>) => {
      const exists =
        state.barbers.some((b) => b.name === action.payload) ||
        BARBER_ROSTER.some((b) => b.name === action.payload);
      if (exists) {
        state.activeBarber = action.payload;
        saveBarberState(toPersistedState(state));
      }
    },

    setBarberAvailability: (
      state,
      action: PayloadAction<{ barberName: string; isAvailable: boolean }>
    ) => {
      state.availabilityMap[action.payload.barberName] =
        action.payload.isAvailable;
      saveBarberState(toPersistedState(state));
    },

    setBarberBreak: (
      state,
      action: PayloadAction<{ barberName: string; breakWindow: string }>
    ) => {
      state.breakWindows[action.payload.barberName] =
        action.payload.breakWindow;
      saveBarberState(toPersistedState(state));
    },

    clearBarberError: (state) => {
      state.error = null;
    },

    syncBarberState: (state, action: PayloadAction<BarberPersistedState>) => {
      state.activeBarber = action.payload.activeBarber;
      state.availabilityMap = action.payload.availabilityMap;
      state.breakWindows = action.payload.breakWindows;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBarbersThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBarbersThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.loadedFromApi = true;
        state.barbers = action.payload;
        for (const b of action.payload) {
          if (typeof b.isAvailable === "boolean") {
            state.availabilityMap[b.name] = b.isAvailable;
          }
        }
        saveBarberState(toPersistedState(state));
      })
      .addCase(fetchBarbersThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to load barbers.";
      })

      .addCase(createBarberThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createBarberThunk.fulfilled, (state, action) => {
        state.submitting = false;
        state.loadedFromApi = true;
        state.barbers.push(action.payload.barber);
        state.availabilityMap[action.payload.barber.name] =
          action.payload.barber.isAvailable ?? true;
        saveBarberState(toPersistedState(state));
      })
      .addCase(createBarberThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? "Failed to create barber.";
      })

      .addCase(updateBarberThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateBarberThunk.fulfilled, (state, action) => {
        state.submitting = false;
        const idx = state.barbers.findIndex(
          (b) => b.backendId === action.payload.id || b.id === action.payload.id
        );
        if (idx !== -1) {
          state.barbers[idx] = action.payload.barber;
        }
        state.availabilityMap[action.payload.barber.name] =
          action.payload.barber.isAvailable ?? true;
        saveBarberState(toPersistedState(state));
      })
      .addCase(updateBarberThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? "Failed to update barber.";
      })

      .addCase(deleteBarberThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(deleteBarberThunk.fulfilled, (state, action) => {
        state.submitting = false;
        state.barbers = state.barbers.filter(
          (b) => b.backendId !== action.payload.id && b.id !== action.payload.id
        );
      })
      .addCase(deleteBarberThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? "Failed to delete barber.";
      });
  },
});

export const {
  setActiveBarber,
  setBarberAvailability,
  setBarberBreak,
  clearBarberError,
  syncBarberState,
} = barberSlice.actions;

export default barberSlice.reducer;
