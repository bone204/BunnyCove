"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "../../infrastructure/rtk/store";
import { initializeAuth, setUser, logout } from "../../infrastructure/rtk/slices/authSlice";
import { authRepository } from "../../infrastructure/repositories/rtk-auth.repository";
import { HttpClient } from "../../infrastructure/http/http-client";

interface ReduxProviderProps {
  children: React.ReactNode;
}

export function ReduxProvider({ children }: ReduxProviderProps) {
  useEffect(() => {
    store.dispatch(initializeAuth());

    const token = HttpClient.getAccessToken();
    if (token) {
      authRepository
        .getMe()
        .then((user) => {
          store.dispatch(setUser(user));
        })
        .catch(() => {
          // If token verification fails, clear corrupted or expired session
          store.dispatch(logout());
        });
    }
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
