import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import Emergency from "./pages/Emergency";
import Analytics from "./pages/Analytics";
import SafetyMap from "./pages/SafetyMap";
import Community from "./pages/Community";
import AIInsights from "./pages/AIInsights";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import StoryDrive from "./pages/StoryDrive";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#00ff88" },
    secondary: { main: "#ff3366" },
    background: { default: "#0a0a0f", paper: "#1a1a26" },
  },
  typography: {
    fontFamily: "'Inter', 'Roboto', sans-serif",
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { scrollbarWidth: 'thin', scrollbarColor: '#333 transparent' },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          {/* Auth */}
          <Route path="/login" element={<Login />} />

          {/* App Pages */}
          <Route path="/" element={<Dashboard />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/emergency" element={<Emergency />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/map" element={<SafetyMap />} />
          <Route path="/community" element={<Community />} />
          <Route path="/ai" element={<AIInsights />} />
          <Route path="/stories" element={<StoryDrive />} />
          <Route path="/settings" element={<Settings />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
