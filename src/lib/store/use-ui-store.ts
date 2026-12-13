import { create } from "zustand";

interface UiState {
  sidebarOpen: boolean;
  sidebarPinned: boolean;
  setSidebarOpen: (open: boolean) => void;
  setSidebarPinned: (pinned: boolean) => void;
  toggleSidebar: () => void;
  toggleSidebarPinned: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  sidebarOpen: false,
  sidebarPinned: false,
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setSidebarPinned: (sidebarPinned) => set({ sidebarPinned }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  toggleSidebarPinned: () =>
    set((state) => ({ sidebarPinned: !state.sidebarPinned })),
}));
