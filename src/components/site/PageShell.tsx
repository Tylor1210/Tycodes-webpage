import type { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import { BackgroundGlow, MotionRoot } from "./motion";

/** Common frame for every prerendered page: motion config, background glow, header, footer. */
export default function PageShell({ children, glow = true }: { children: ReactNode; /** Off where a scene has its own light. */ glow?: boolean }) {
  return (
    <MotionRoot>
      {glow && <BackgroundGlow />}
      <Header />
      <main>{children}</main>
      <Footer />
    </MotionRoot>
  );
}
