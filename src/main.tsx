import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { applyTheme, loadCachedTheme } from "./lib/theme";
import "./styles/app.css";
import App from "./App";

// Apply cached theme immediately before first paint to prevent flash
applyTheme(loadCachedTheme());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
