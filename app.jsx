// app.jsx — Top-level router + Tweaks integration.

const PAGE_TITLES = {
  "dashboard": "Dashboard",
  "my-children": "My Children",
  "meet-greet": "Meet & Greet",
  "onboarding": "Onboarding",
  "caregiver-interview": "Caregiver Interview",
  "child-interview": "Child Interview",
  "hypothesis": "Hypothesis",
  "treatment-plan": "Treatment Plan",
  "activity-plan": "Activity Plan",
  "schedule": "Schedule",
  "messages": "Messages",
  "recordings": "View Recordings",
  "credentials": "Manage Credentials",
  "settings": "Profile & Settings",
};

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "neutral"
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [signedIn, setSignedIn] = useState(Boolean(localStorage.getItem("niroggi_token")));
  const [route, setRoute] = useState("dashboard");
  const [selectedChild, setSelectedChild] = useState(null);
  const [selectedProspectId, setSelectedProspectId] = useState(null);
  const [activeChildId, setActiveChildId] = useState(null);
  const [activeInterviewId, setActiveInterviewId] = useState(null);

  useEffect(() => {
    document.body.className = `theme-${t.theme || "neutral"}`;
  }, [t.theme]);

  useEffect(() => {
    const signedOut = () => {
      setSignedIn(false);
      setRoute("dashboard");
      setSelectedChild(null);
    };
    window.addEventListener("niroggi:unauthorized", signedOut);
    return () => window.removeEventListener("niroggi:unauthorized", signedOut);
  }, []);

  const navigate = (page, payload = {}) => {
    if (payload.prospectId) setSelectedProspectId(payload.prospectId);
    if (payload.childId) setActiveChildId(payload.childId);
    if (payload.interviewId) setActiveInterviewId(payload.interviewId);
    setRoute(page);
  };

  const openChild = (child) => {
    setSelectedChild(child);
    setActiveChildId(child?.id || null);
    setRoute("my-children");
  };

  const logout = () => {
    localStorage.removeItem("niroggi_token");
    localStorage.removeItem("niroggi_user");
    setSignedIn(false);
    setRoute("dashboard");
    setSelectedChild(null);
    setActiveChildId(null);
  };

  if (!signedIn) {
    return (
      <ToastProvider>
        <LoginPage onLogin={(auth) => {
          localStorage.setItem("niroggi_user", JSON.stringify({email: auth.email, role: auth.role}));
          setSignedIn(true);
        }}/>
        <TweaksPanelControls t={t} setTweak={setTweak}/>
      </ToastProvider>
    );
  }

  const page = (() => {
    switch (route) {
      case "dashboard":           return <DashboardPage onNav={navigate} onOpenChild={openChild}/>;
      case "my-children":         return <MyChildrenPage onNav={navigate} onOpenChild={openChild} selectedChild={selectedChild} setSelectedChild={setSelectedChild}/>;
      case "meet-greet":          return <MeetGreetPage onNav={navigate}/>;
      case "onboarding":          return <OnboardingPage onNav={navigate} initialProspectId={selectedProspectId}/>;
      case "caregiver-interview":
  return (
    <CaregiverInterviewPage
      onNav={navigate}
      childId={activeChildId}
    />
  );
      case "child-interview":     return <ChildInterviewPage onNav={navigate} childId={activeChildId}/>;
      case "hypothesis":          return <HypothesisPage onNav={navigate} childId={activeChildId}/>;
      case "treatment-plan":      return <TreatmentPlanPage onNav={navigate} childId={activeChildId}/>;
      case "activity-plan":       return <ActivityPlanPage onNav={navigate} childId={activeChildId}/>;
      case "schedule":            return <SchedulePage onNav={navigate} childId={activeChildId}/>;
      case "messages":            return <MessagesPage onNav={navigate} childId={activeChildId}/>;
      case "recordings":          return <RecordingsPage onNav={navigate}/>;
      case "credentials":         return <CredentialsPage onNav={navigate}/>;
      case "settings":            return <SettingsPage onNav={navigate} onLogout={logout}/>;
      default:                    return <DashboardPage onNav={navigate} onOpenChild={openChild}/>;
    }
  })();

  return (
    <ToastProvider>
      <AppShell active={route} onNav={navigate}>{page}</AppShell>
      <TweaksPanelControls t={t} setTweak={setTweak}/>
    </ToastProvider>
  );
}

function TweaksPanelControls({ t, setTweak }) {
  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Theme"/>
      <TweakRadio
        label="Sidebar theme"
        value={t.theme}
        options={["neutral", "lavender", "deep"]}
        onChange={(v) => setTweak("theme", v)}
      />
      <div style={{marginTop: 8, fontSize: 12, color: "var(--muted-foreground)", padding: "8px 10px", background: "var(--muted)", borderRadius: 8, lineHeight: 1.5}}>
        <strong>Neutral</strong>: shadcn-style, purple surgical.<br/>
        <strong>Lavender</strong>: warm wellness wash.<br/>
        <strong>Deep</strong>: premium clinical SaaS.
      </div>
    </TweaksPanel>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App/>);
