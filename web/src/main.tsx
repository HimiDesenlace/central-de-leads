import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import { ToastProvider } from "kit-ui-portfolio";
import "kit-ui-portfolio/tokens.css";
import "./styles.css";
import "kit-ui-portfolio/polish.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </StrictMode>,
);
