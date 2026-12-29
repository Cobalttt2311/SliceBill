import { useState } from "react";
import { useBillStore } from "./store/useBillStore";
import { LandingPage } from "./pages/Landing/LandingPage";
import { SessionsHubPage } from "./pages/SessionsHub/SessionsHubPage";
import { SessionWorkspacePage } from "./pages/SessionWorkspace/SessionWorkspacePage";

export function App() {
  const sessions = useBillStore((s) => s.sessions);
  const activeSessionId = useBillStore((s) => s.activeSessionId);
  const closeActiveSession = useBillStore((s) => s.closeActiveSession);

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null;
  const hasExistingSessions = sessions.length > 0;

  const [inApp, setInApp] = useState<boolean>(() => hasExistingSessions);

  if (!inApp) {
    return (
      <LandingPage
        onStartApp={() => {
          setInApp(true);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  if (activeSession) {
    return (
      <SessionWorkspacePage
        key={activeSession.id}
        session={activeSession}
        onBackToHub={() => {
          closeActiveSession();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  return (
    <SessionsHubPage
      onBackToLanding={() => {
        setInApp(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    />
  );
}

export default App;
