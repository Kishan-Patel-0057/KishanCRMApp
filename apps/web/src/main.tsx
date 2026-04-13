import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App.js";
import { AuthProvider } from "./features/auth/AuthContext.js";
import { UiConfigProvider } from "./features/config/UiConfigContext.js";
import { ThemeProvider } from "./features/theme/ThemeContext.js";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <UiConfigProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </UiConfigProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
