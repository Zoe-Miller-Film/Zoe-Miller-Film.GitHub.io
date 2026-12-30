import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { ContentErrorBoundary } from "./components/ContentErrorBoundary";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ContentErrorBoundary>
      {/* The body's grout colour shows until the content arrives from Sanity. */}
      <Suspense>
        <App />
      </Suspense>
    </ContentErrorBoundary>
  </StrictMode>,
);
