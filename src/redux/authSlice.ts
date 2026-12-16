import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthSession } from "../types/user.types";
import {
  clearAuthSession,
  getAuthToken,
  loadAuthSession,
  saveAuthSession,
  saveAuthToken,
} from "../services/authService";

export interface AuthState {
  session: Partial<AuthSession> | null;
  token: string | null;
}

const initialState: AuthState = {
  session: loadAuthSession(),
  token: getAuthToken(),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthCredentials: (
      state,
      action: PayloadAction<{ session: AuthSession; token: string }>
    ) => {
      state.session = action.payload.session;
      state.token = action.payload.token;
      saveAuthSession(action.payload.session);
      saveAuthToken(action.payload.token);
    },

    setAuthSession: (state, action: PayloadAction<AuthSession | null>) => {
      state.session = action.payload;
      if (action.payload) {
        saveAuthSession(action.payload);
      }
    },

    logoutAuth: (state) => {
      state.session = null;
      state.token = null;
      clearAuthSession();
    },

    syncAuthState: (state, action: PayloadAction<AuthState>) => {
      state.session = action.payload.session;
      state.token = action.payload.token;
    },
  },
});

export const {
  setAuthCredentials,
  setAuthSession,
  logoutAuth,
  syncAuthState,
} = authSlice.actions;

export default authSlice.reducer;

