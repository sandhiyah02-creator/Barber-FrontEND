import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  Appointment,
  AppointmentState,
  BackendAppointmentItem,
  CancelAppointmentPayload,
  CancelledByRole,
  CancelRequest,
  CreateAppointmentPayload,
  UpdateAppointmentStatusPayload,
} from "../types/appointment.types";
import { APPOINTMENTS_STORAGE_KEY } from "../utils/constants";
import {
  cancelMyAppointmentApi,
  createAppointmentApi,
  fetchAdminAppointmentsApi,
  fetchBarberAppointmentsApi,
  fetchMyAppointmentsApi,
  loadAppointments,
  mapBackendAppointment,
  saveAppointments,
  updateAppointmentStatusApi,
} from "../services/bookingService";
import { getApiErrorMessage } from "../services/authService";

export type {
  Appointment,
  AppointmentState,
  CancelAppointmentPayload,
  CancelledByRole,
  CancelRequest,
  UpdateAppointmentStatusPayload,
};
export { APPOINTMENTS_STORAGE_KEY, loadAppointments };

export const createAppointmentThunk = createAsyncThunk<
  { appointment: Appointment; message: string },
  { payload: CreateAppointmentPayload; uiContext?: Partial<Appointment> },
  { rejectValue: string }
>("appointments/create", async ({ payload, uiContext }, { rejectWithValue }) => {
  try {
    return await createAppointmentApi(payload, uiContext);
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Failed to book appointment.")
    );
  }
});

export const fetchMyAppointmentsThunk = createAsyncThunk<
  Appointment[],
  void,
  { state: { appointments: AppointmentState }; rejectValue: string }
>("appointments/fetchMy", async (_, { getState, rejectWithValue }) => {
  try {
    return await fetchMyAppointmentsApi(getState().appointments.appointments);
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Failed to fetch appointments.")
    );
  }
});

export const fetchBarberAppointmentsThunk = createAsyncThunk<
  Appointment[],
  void,
  { state: { appointments: AppointmentState }; rejectValue: string }
>("appointments/fetchBarber", async (_, { getState, rejectWithValue }) => {
  try {
    return await fetchBarberAppointmentsApi(
      getState().appointments.appointments
    );
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Failed to fetch barber appointments.")
    );
  }
});

export const fetchAdminAppointmentsThunk = createAsyncThunk<
  Appointment[],
  void,
  { state: { appointments: AppointmentState }; rejectValue: string }
>("appointments/fetchAdmin", async (_, { getState, rejectWithValue }) => {
  try {
    return await fetchAdminAppointmentsApi(
      getState().appointments.appointments
    );
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Failed to fetch appointments.")
    );
  }
});

export const updateAppointmentStatusThunk = createAsyncThunk<
  {
    id: string;
    appointment: BackendAppointmentItem;
    message: string;
    updatedBy?: "Admin" | "Barber";
    updatedByName?: string;
    reason?: string;
  },
  {
    id: string;
    status: Appointment["status"];
    updatedBy?: "Admin" | "Barber";
    updatedByName?: string;
    reason?: string;
  },
  { rejectValue: string }
>(
  "appointments/updateStatus",
  async ({ id, status, updatedBy, updatedByName, reason }, { rejectWithValue }) => {
    try {
      const res = await updateAppointmentStatusApi(id, status, reason);
      return { ...res, updatedBy, updatedByName, reason };
    } catch (error) {
      return rejectWithValue(
        getApiErrorMessage(error, "Failed to update appointment status.")
      );
    }
  }
);

export const cancelMyAppointmentThunk = createAsyncThunk<
  {
    id: string;
    appointment: BackendAppointmentItem;
    message: string;
    reason?: string;
  },
  { id: string; reason?: string },
  { rejectValue: string }
>("appointments/cancelMy", async ({ id, reason }, { rejectWithValue }) => {
  try {
    const res = await cancelMyAppointmentApi(id, reason);
    return { ...res, reason };
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Failed to cancel appointment.")
    );
  }
});

const initialState: AppointmentState = {
  appointments: loadAppointments(),
  loadedFromApi: false,
  loading: false,
  submitting: false,
  error: null,
};

const appointmentSlice = createSlice({
  name: "appointments",
  initialState,

  reducers: {
    addAppointment: (state, action: PayloadAction<Appointment>) => {
      state.appointments.push(action.payload);
      saveAppointments(state.appointments);
    },

    cancelAppointment: (
      state,
      action: PayloadAction<number | string | CancelAppointmentPayload>
    ) => {
      const payload: CancelAppointmentPayload =
        typeof action.payload === "number" || typeof action.payload === "string"
          ? { id: action.payload, cancelledBy: "Customer" }
          : action.payload;

      const appointment = state.appointments.find(
        (item) => item.id === payload.id
      );

      if (!appointment) return;

      if (
        payload.cancelledBy === "Customer" &&
        appointment.status !== "Pending"
      ) {
        return;
      }

      appointment.status = "Cancelled";
      appointment.cancelledBy = payload.cancelledBy;
      appointment.cancelledByName = payload.cancelledByName;
      appointment.cancellationReason =
        payload.reason?.trim() || "No reason provided";
      appointment.cancelledAt = new Date().toLocaleString();
      saveAppointments(state.appointments);
    },

    requestCancellation: (
      state,
      action: PayloadAction<{ id: number | string; reason: string }>
    ) => {
      const appointment = state.appointments.find(
        (item) => item.id === action.payload.id
      );
      if (!appointment || appointment.status !== "Confirmed") return;

      appointment.cancelRequest = {
        status: "Pending",
        reason: action.payload.reason.trim() || "No reason provided",
        requestedAt: new Date().toLocaleString(),
      };
      saveAppointments(state.appointments);
    },

    respondCancelRequest: (
      state,
      action: PayloadAction<{
        id: number | string;
        decision: "Approved" | "Rejected";
      }>
    ) => {
      const appointment = state.appointments.find(
        (item) => item.id === action.payload.id
      );
      if (!appointment?.cancelRequest) return;

      const now = new Date().toLocaleString();
      appointment.cancelRequest.status = action.payload.decision;
      appointment.cancelRequest.reviewedAt = now;

      if (action.payload.decision === "Approved") {
        appointment.status = "Cancelled";
        appointment.cancelledBy = "Admin";
        appointment.cancellationReason = `Cancel request approved: ${appointment.cancelRequest.reason}`;
        appointment.cancelledAt = now;
      }

      saveAppointments(state.appointments);
    },

    updateAppointmentStatus: (
      state,
      action: PayloadAction<UpdateAppointmentStatusPayload>
    ) => {
      const appointment = state.appointments.find(
        (item) => item.id === action.payload.id
      );

      if (appointment) {
        if (
          action.payload.status === "Completed" &&
          appointment.cancelRequest?.status === "Pending"
        ) {
          return;
        }
        appointment.status = action.payload.status;
        if (action.payload.status === "Confirmed") {
          appointment.confirmedBy = action.payload.updatedBy;
          appointment.confirmedByName = action.payload.updatedByName;
          appointment.confirmedAt = new Date().toLocaleString();
        }
        if (action.payload.status !== "Cancelled") {
          delete appointment.cancelledBy;
          delete appointment.cancelledByName;
          delete appointment.cancellationReason;
          delete appointment.cancelledAt;
        }
        saveAppointments(state.appointments);
      }
    },

    rateAppointment: (
      state,
      action: PayloadAction<{
        id: number | string;
        rating: number;
        review?: string;
        customerName?: string;
      }>
    ) => {
      const appointment = state.appointments.find(
        (item) => item.id === action.payload.id
      );
      if (!appointment || appointment.status !== "Completed") return;

      appointment.rating = Math.min(
        5,
        Math.max(1, Math.round(action.payload.rating))
      );
      appointment.review = action.payload.review?.trim() || undefined;
      appointment.customerName =
        action.payload.customerName?.trim() ||
        appointment.customerName ||
        "Sathish";
      appointment.ratedAt = new Date().toLocaleString();
      saveAppointments(state.appointments);
    },

    clearAppointmentError: (state) => {
      state.error = null;
    },

    syncAppointments: (state, action: PayloadAction<Appointment[]>) => {
      state.appointments = action.payload;
    },
  },
  extraReducers: (builder) => {
    const handleFetchPending = (state: AppointmentState) => {
      state.loading = true;
      state.error = null;
    };
    const handleFetchFulfilled = (
      state: AppointmentState,
      action: PayloadAction<Appointment[]>
    ) => {
      state.loading = false;
      state.loadedFromApi = true;
      state.appointments = action.payload;
      saveAppointments(state.appointments);
    };
    const handleFetchRejected = (
      state: AppointmentState,
      action: PayloadAction<string | undefined>
    ) => {
      state.loading = false;
      state.error = action.payload ?? "Failed to fetch appointments.";
    };

    builder
      .addCase(createAppointmentThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createAppointmentThunk.fulfilled, (state, action) => {
        state.submitting = false;
        state.appointments.push(action.payload.appointment);
        saveAppointments(state.appointments);
      })
      .addCase(createAppointmentThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? "Failed to book appointment.";
      })

      .addCase(fetchMyAppointmentsThunk.pending, handleFetchPending)
      .addCase(fetchMyAppointmentsThunk.fulfilled, handleFetchFulfilled)
      .addCase(fetchMyAppointmentsThunk.rejected, handleFetchRejected)

      .addCase(fetchBarberAppointmentsThunk.pending, handleFetchPending)
      .addCase(fetchBarberAppointmentsThunk.fulfilled, handleFetchFulfilled)
      .addCase(fetchBarberAppointmentsThunk.rejected, handleFetchRejected)

      .addCase(fetchAdminAppointmentsThunk.pending, handleFetchPending)
      .addCase(fetchAdminAppointmentsThunk.fulfilled, handleFetchFulfilled)
      .addCase(fetchAdminAppointmentsThunk.rejected, handleFetchRejected)

      .addCase(updateAppointmentStatusThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateAppointmentStatusThunk.fulfilled, (state, action) => {
        state.submitting = false;
        const idx = state.appointments.findIndex(
          (a) =>
            a.backendId === action.payload.id ||
            String(a.id) === action.payload.id
        );
        if (idx !== -1) {
          const merged = mapBackendAppointment(
            action.payload.appointment,
            state.appointments[idx]
          );
          if (merged.status !== "Cancelled") {
            delete merged.cancelledBy;
            delete merged.cancelledByName;
            delete merged.cancellationReason;
            delete merged.cancelledAt;
          }
          state.appointments[idx] = merged;
          saveAppointments(state.appointments);
        }
      })
      .addCase(updateAppointmentStatusThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? "Failed to update appointment status.";
      })

      .addCase(cancelMyAppointmentThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(cancelMyAppointmentThunk.fulfilled, (state, action) => {
        state.submitting = false;
        const idx = state.appointments.findIndex(
          (a) =>
            a.backendId === action.payload.id ||
            String(a.id) === action.payload.id
        );
        if (idx !== -1) {
          state.appointments[idx] = mapBackendAppointment(
            action.payload.appointment,
            state.appointments[idx]
          );
          saveAppointments(state.appointments);
        }
      })
      .addCase(cancelMyAppointmentThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? "Failed to cancel appointment.";
      });
  },
});

export const {
  addAppointment,
  cancelAppointment,
  requestCancellation,
  respondCancelRequest,
  updateAppointmentStatus,
  rateAppointment,
  clearAppointmentError,
  syncAppointments,
} = appointmentSlice.actions;

export default appointmentSlice.reducer;
