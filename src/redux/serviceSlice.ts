import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  CreateServicePayload,
  ServiceItem,
  ServiceState,
  UpdateServicePayload,
} from "../types/appointment.types";
import { SERVICES_STORAGE_KEY } from "../utils/constants";
import {
  createServiceApi,
  deleteServiceApi,
  fetchServicesApi,
  loadServices,
  saveServices,
  updateServiceApi,
} from "../services/serviceService";
import { getApiErrorMessage } from "../services/authService";

export { SERVICES_STORAGE_KEY, loadServices };

export const fetchServicesThunk = createAsyncThunk<
  ServiceItem[],
  void,
  { state: { services: ServiceState }; rejectValue: string }
>("services/fetchAll", async (_, { getState, rejectWithValue }) => {
  try {
    return await fetchServicesApi(getState().services.services);
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Failed to load services.")
    );
  }
});

export const createServiceThunk = createAsyncThunk<
  { service: ServiceItem; message: string },
  { payload: CreateServicePayload; uiMeta?: Partial<ServiceItem> },
  { rejectValue: string }
>("services/create", async ({ payload, uiMeta }, { rejectWithValue }) => {
  try {
    return await createServiceApi(payload, uiMeta);
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Failed to create service.")
    );
  }
});

export const updateServiceThunk = createAsyncThunk<
  { id: string; service: ServiceItem; message: string },
  { id: string; payload: UpdateServicePayload; uiMeta?: Partial<ServiceItem> },
  { rejectValue: string }
>("services/update", async ({ id, payload, uiMeta }, { rejectWithValue }) => {
  try {
    const res = await updateServiceApi(id, payload, uiMeta);
    return { id, ...res };
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Failed to update service.")
    );
  }
});

export const deleteServiceThunk = createAsyncThunk<
  { id: string; message: string },
  string,
  { rejectValue: string }
>("services/delete", async (id, { rejectWithValue }) => {
  try {
    return await deleteServiceApi(id);
  } catch (error) {
    return rejectWithValue(
      getApiErrorMessage(error, "Failed to delete service.")
    );
  }
});

const initialState: ServiceState = {
  services: [],
  loadedFromApi: false,
  loading: false,
  submitting: false,
  error: null,
};

const serviceSlice = createSlice({
  name: "services",
  initialState,
  reducers: {
    addService: (state, action: PayloadAction<ServiceItem>) => {
      state.services.push(action.payload);
      saveServices(state.services);
    },

    updateService: (state, action: PayloadAction<ServiceItem>) => {
      const index = state.services.findIndex(
        (item) => item.id === action.payload.id
      );
      if (index !== -1) {
        state.services[index] = action.payload;
        saveServices(state.services);
      }
    },

    deleteService: (state, action: PayloadAction<number | string>) => {
      state.services = state.services.filter(
        (item) => item.id !== action.payload
      );
      saveServices(state.services);
    },

    clearServiceError: (state) => {
      state.error = null;
    },

    syncServices: (state, action: PayloadAction<ServiceItem[]>) => {
      state.services = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchServicesThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchServicesThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.loadedFromApi = true;
        state.services = action.payload;
        saveServices(state.services);
      })
      .addCase(fetchServicesThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to load services.";
      })

      .addCase(createServiceThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createServiceThunk.fulfilled, (state, action) => {
        state.submitting = false;
        state.loadedFromApi = true;
        state.services.push(action.payload.service);
        saveServices(state.services);
      })
      .addCase(createServiceThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? "Failed to create service.";
      })

      .addCase(updateServiceThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateServiceThunk.fulfilled, (state, action) => {
        state.submitting = false;
        const idx = state.services.findIndex(
          (item) =>
            item.backendId === action.payload.id ||
            String(item.id) === action.payload.id
        );
        if (idx !== -1) {
          state.services[idx] = action.payload.service;
          saveServices(state.services);
        }
      })
      .addCase(updateServiceThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? "Failed to update service.";
      })

      .addCase(deleteServiceThunk.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(deleteServiceThunk.fulfilled, (state, action) => {
        state.submitting = false;
        state.services = state.services.filter(
          (item) =>
            item.backendId !== action.payload.id &&
            String(item.id) !== action.payload.id
        );
        saveServices(state.services);
      })
      .addCase(deleteServiceThunk.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? "Failed to delete service.";
      });
  },
});

export const {
  addService,
  updateService,
  deleteService,
  clearServiceError,
  syncServices,
} = serviceSlice.actions;

export default serviceSlice.reducer;
