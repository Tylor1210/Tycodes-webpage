import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import AiVisibility from "./pages/AiVisibility";
import TechPartner from "./pages/TechPartner";
import Scroll3D from "./pages/Scroll3D";
import AiAutomation from "./pages/AiAutomation";
import Portfolio from "./pages/Portfolio";
import { PORTFOLIO_PATH } from "./data/portfolio";
import { AUTOMATION_PATH, MAP_PATH } from "./lib/constants";

// The audit tool is client-only and only needed on /audit, so it loads as its own chunk.
const AuditPage = lazy(() => import("./pages/AuditPage"));
// WHY: the customer map is client-only and large, so it is its own chunk and adds nothing to the home page bundle.
const WorkflowMapPage = lazy(() => import("./pages/WorkflowMapPage"));

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/ai-visibility" element={<AiVisibility />} />
      <Route path="/tech-partner" element={<TechPartner />} />
      <Route path={AUTOMATION_PATH} element={<AiAutomation />} />
      <Route path="/3d-scroll-shop" element={<Scroll3D />} />
      <Route path={PORTFOLIO_PATH} element={<Portfolio />} />
      <Route
        path="/audit"
        element={
          <Suspense fallback={null}>
            <AuditPage />
          </Suspense>
        }
      />
      <Route
        path={MAP_PATH}
        element={
          <Suspense fallback={null}>
            <WorkflowMapPage />
          </Suspense>
        }
      />
      {/* Old pages were merged away. public/_redirects sends crawlers to / with a 301. */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
