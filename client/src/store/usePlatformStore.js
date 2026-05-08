import { create } from "zustand";
import api from "../api/client";

const getMessage = (error) =>
  error.response?.data?.message || error.message || "Something went wrong.";

export const usePlatformStore = create((set, get) => ({
  loading: false,
  error: "",
  summary: null,
  listings: [],
  myListings: [],
  agreements: [],
  resetWorkspace: () =>
    set({
      summary: null,
      listings: [],
      myListings: [],
      agreements: [],
      error: ""
    }),
  fetchDashboard: async () => {
    set({ loading: true, error: "" });

    try {
      const { data } = await api.get("/dashboard/summary");
      set({ summary: data, loading: false });
      return data;
    } catch (error) {
      set({ error: getMessage(error), loading: false });
      return null;
    }
  },
  fetchListings: async () => {
    set({ loading: true, error: "" });

    try {
      const [listingsResponse, myListingsResponse] = await Promise.all([
        api.get("/loans/listings"),
        api.get("/loans/listings/mine")
      ]);

      set({
        listings: listingsResponse.data,
        myListings: myListingsResponse.data,
        loading: false
      });
      return listingsResponse.data;
    } catch (error) {
      set({ error: getMessage(error), loading: false });
      return [];
    }
  },
  fetchAgreements: async () => {
    set({ loading: true, error: "" });

    try {
      const { data } = await api.get("/loans/agreements");
      set({ agreements: data, loading: false });
      return data;
    } catch (error) {
      set({ error: getMessage(error), loading: false });
      return [];
    }
  },
  hydrateWorkspace: async () => {
    set({ loading: true, error: "" });

    try {
      const [summary, listings, myListings, agreements] = await Promise.all([
        api.get("/dashboard/summary"),
        api.get("/loans/listings"),
        api.get("/loans/listings/mine"),
        api.get("/loans/agreements")
      ]);

      set({
        summary: summary.data,
        listings: listings.data,
        myListings: myListings.data,
        agreements: agreements.data,
        loading: false
      });
    } catch (error) {
      set({ error: getMessage(error), loading: false });
    }
  },
  createListing: async (payload) => {
    set({ loading: true, error: "" });

    try {
      await api.post("/loans/listings", payload);
      await Promise.all([get().fetchListings(), get().fetchDashboard()]);
      set({ loading: false });
      return true;
    } catch (error) {
      set({ error: getMessage(error), loading: false });
      return false;
    }
  },
  matchListing: async (listingId) => {
    set({ loading: true, error: "" });

    try {
      await api.post(`/loans/listings/${listingId}/match`);
      await Promise.all([
        get().fetchListings(),
        get().fetchAgreements(),
        get().fetchDashboard()
      ]);
      set({ loading: false });
      return true;
    } catch (error) {
      set({ error: getMessage(error), loading: false });
      return false;
    }
  },
  addRepayment: async (agreementId, payload) => {
    set({ loading: true, error: "" });

    try {
      await api.post(`/loans/agreements/${agreementId}/repayments`, payload);
      await Promise.all([get().fetchAgreements(), get().fetchDashboard()]);
      set({ loading: false });
      return true;
    } catch (error) {
      set({ error: getMessage(error), loading: false });
      return false;
    }
  }
}));
