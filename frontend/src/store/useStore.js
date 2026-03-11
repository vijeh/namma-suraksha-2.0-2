import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useStore = create(
  persist(
    (set, get) => ({
      // ─── Theme ────────────────────────────────────────
      theme: 'dark',
      toggleTheme: () => set(s => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),

      // ─── Language ─────────────────────────────────────
      lang: 'en',         // UI/profile language: 'en' | 'kn' | 'hi' | 'ta'
      setLang: (lang) => set({ lang }),
      storyLang: 'en',  // 'en' | 'kn' — Story Drive narrator
      setStoryLang: (lang) => set({ storyLang: lang }),

      // ─── Sidebar ─────────────────────────────────────
      sidebarCollapsed: false,
      toggleSidebar: () => set(s => ({ sidebarCollapsed: !s.sidebarCollapsed })),

      // ─── User ─────────────────────────────────────────
      user: null,
      setUser: (user) => set({ user }),
      logout: () => set({ user: null }),

      // ─── Reports ─────────────────────────────────────
      reports: [],
      reportsLoading: false,
      reportsError: null,
      reportFilters: { type: '', status: '', severity: '', search: '' },
      setReports: (reports) => set({ reports }),
      setReportsLoading: (v) => set({ reportsLoading: v }),
      setReportsError: (e) => set({ reportsError: e }),
      setReportFilters: (filters) => set(s => ({ reportFilters: { ...s.reportFilters, ...filters } })),
      addReport: (report) => set(s => ({ reports: [report, ...s.reports] })),
      updateReport: (id, data) => set(s => ({
        reports: s.reports.map(r => r.id === id ? { ...r, ...data } : r)
      })),

      // ─── Emergency Contacts ──────────────────────────
      // User must save 2-3 personal emergency contacts — persisted to localStorage
      emergencyContacts: [
        { name: '', phone: '', relation: '' },
        { name: '', phone: '', relation: '' },
        { name: '', phone: '', relation: '' },
      ],
      setEmergencyContacts: (contacts) => set({ emergencyContacts: contacts }),

      // ─── Emergency ───────────────────────────────────
      activeEmergencies: [],
      sosActive: false,
      setSosActive: (v) => set({ sosActive: v }),
      addEmergency: (e) => set(s => ({ activeEmergencies: [e, ...s.activeEmergencies] })),
      resolveEmergency: (id) => set(s => ({
        activeEmergencies: s.activeEmergencies.filter(e => e.id !== id)
      })),

      // ─── Notifications ────────────────────────────────
      notifications: [],
      unreadCount: 0,
      addNotification: (n) => set(s => ({
        notifications: [{ ...n, id: Date.now(), read: false, timestamp: new Date() }, ...s.notifications.slice(0, 49)],
        unreadCount: s.unreadCount + 1
      })),
      markAllRead: () => set(s => ({
        notifications: s.notifications.map(n => ({ ...n, read: true })),
        unreadCount: 0
      })),
      clearNotifications: () => set({ notifications: [], unreadCount: 0 }),

      // ─── Analytics ───────────────────────────────────
      analyticsData: null,
      analyticsLoading: false,
      setAnalyticsData: (data) => set({ analyticsData: data }),
      setAnalyticsLoading: (v) => set({ analyticsLoading: v }),

      // ─── Socket/Real-time ─────────────────────────────
      isConnected: false,
      setConnected: (v) => set({ isConnected: v }),

      // ─── Map State ───────────────────────────────────
      mapCenter: [77.5946, 12.9716],
      mapZoom: 12,
      selectedLocation: null,
      setMapCenter: (center) => set({ mapCenter: center }),
      setSelectedLocation: (loc) => set({ selectedLocation: loc }),
    }),
    {
      name: 'namma-suraksha-store', // localStorage key
      // Only persist settings that should survive refresh
      partialize: (s) => ({
        theme: s.theme,
        lang: s.lang,
        storyLang: s.storyLang,
        sidebarCollapsed: s.sidebarCollapsed,
        emergencyContacts: s.emergencyContacts,
      }),
    }
  )
);

export default useStore;
