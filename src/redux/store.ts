import { configureStore } from "@reduxjs/toolkit";
import appointmentReducer, { syncAppointments } from "./appointmentSlice";
import serviceReducer, { syncServices } from "./serviceSlice";
import barberReducer, { syncBarberState } from "./barberSlice";
import slotReducer, { syncTimeSlots } from "./slotSlice";
import authReducer, { syncAuthState } from "./authSlice";
import {
  APPOINTMENTS_STORAGE_KEY,
  AUTH_STORAGE_KEY,
  AUTH_TOKEN_STORAGE_KEY,
  BARBERS_STORAGE_KEY,
  SERVICES_STORAGE_KEY,
  SLOTS_STORAGE_KEY,
} from "../utils/constants";
import { loadAppointments } from "../services/bookingService";
import { loadBarberState } from "../services/barberService";
import { loadServices, loadTimeSlots } from "../services/serviceService";
import { getAuthToken, loadAuthSession } from "../services/authService";

export const store = configureStore({
  reducer: {
    appointments: appointmentReducer,
    services: serviceReducer,
    barbers: barberReducer,
    slots: slotReducer,
    auth: authReducer,
  },
});

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === APPOINTMENTS_STORAGE_KEY) {
      store.dispatch(syncAppointments(loadAppointments()));
    }
    if (event.key === SERVICES_STORAGE_KEY) {
      store.dispatch(syncServices(loadServices()));
    }
    if (event.key === BARBERS_STORAGE_KEY) {
      store.dispatch(syncBarberState(loadBarberState()));
    }
    if (event.key === SLOTS_STORAGE_KEY) {
      store.dispatch(syncTimeSlots(loadTimeSlots()));
    }
    if (
      event.key === AUTH_STORAGE_KEY ||
      event.key === AUTH_TOKEN_STORAGE_KEY
    ) {
      store.dispatch(
        syncAuthState({
          session: loadAuthSession(),
          token: getAuthToken(),
        })
      );
    }
  });
}

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
