import { create } from "zustand";
import { persist } from "zustand/middleware";
import api from "../api/client";

const getMessage = (error) =>
  error.response?.data?.message || error.message || "Something went wrong.";

export const useAuthStore = create(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      hydrated: false,
      authLoading: false,
      authError: "",
      setHydrated: (hydrated) => set({ hydrated }),
      clearAuthError: () => set({ authError: "" }),
      login: async (payload) => {
        set({ authLoading: true, authError: "" });

        try {
          const { data } = await api.post("/auth/login", payload);
          set({
            token: data.token,
            user: data.user,
            authLoading: false
          });
          return true;
        } catch (error) {
          set({
            authError: getMessage(error),
            authLoading: false
          });
          return false;
        }
      },
      register: async (payload) => {
        set({ authLoading: true, authError: "" });

        try {
          const { data } = await api.post("/auth/register", payload);
          set({
            token: data.token,
            user: data.user,
            authLoading: false
          });
          return true;
        } catch (error) {
          set({
            authError: getMessage(error),
            authLoading: false
          });
          return false;
        }
      },
      fetchMe: async () => {
        if (!get().token) {
          return null;
        }

        try {
          const { data } = await api.get("/auth/me");
          set({ user: data });
          return data;
        } catch (error) {
          set({
            token: null,
            user: null,
            authError: getMessage(error)
          });
          return null;
        }
      },
      updateProfile: async (payload) => {
        set({ authLoading: true, authError: "" });

        try {
          const { data } = await api.put("/users/profile", payload);
          set({
            user: data,
            authLoading: false
          });
          return data;
        } catch (error) {
          set({
            authError: getMessage(error),
            authLoading: false
          });
          throw error;
        }
      },
      logout: () =>
        set({
          token: null,
          user: null,
          authError: ""
        })
    }),
    {
      name: "peer-help-auth",
      partialize: (state) => ({
        token: state.token,
        user: state.user
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      }
    }
  )
);

