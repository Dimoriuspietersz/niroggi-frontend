// pages-dashboard.jsx — Approved dashboard design backed by the Spring Boot API.

function DashboardPage({ onNav, onOpenChild }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const summary = await window.NiroggiApi.getDashboard();
        if (active) setData(summary);
      } catch (e) {
        if (active) setError(e.message || "Dashboard could not be loaded.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  if (loading) {
    return (
      <div className="nfadein">
        <PageHeader title="Dashboard" description="Loading your operational summary…"/>
        <Card><Skeleton height={260}/></Card>
      </div>
    );
  }

  const d = data || {
    prospectCount: 0,
    childCount: 0,
    childrenByStage: {},
    todayAppointments: [],
    upcomingAppointments: [],
    recentRecordings: [],
    unreadMessages: 0,
  };

  const coach = typeof currentCoachDisplay === "function"
    ? currentCoachDisplay()
    : { name: "Coach" };
  const firstName = (coach.name || "Coach").split(" ")[0];
  const now = new Date();
  const dateLabel = now.toLocaleDateString(undefined, {
    weekday: "long", month: "long", day: "numeric"
  });

  const stageCount = (stage) => Number(d.childrenByStage?.[stage] || 0);
  const interviewCount = stageCount("CAREGIVER_INTERVIEW") + stageCount("CHILD_INTERVIEW");
  const activeTreatmentCount = stageCount("TREATMENT_PLAN") + stageCount("ACTIVITY_PLAN") + stageCount("ACTIVE_CARE");

  const metrics = [
    { label: "Children in care", value: d.childCount || 0, badge: "Live", tone: "success", icon: I.users, sub: "registered children", nav: "my-children" },
    { label: "Active treatments", value: activeTreatmentCount, badge: "Workflow", tone: "purple", icon: I.target, sub: "treatment through active care", nav: "treatment-plan" },
    { label: "Pending interviews", value: interviewCount, badge: "Action", tone: interviewCount ? "warning" : "success", icon: I.clipboard, sub: "caregiver and child interviews", nav: "caregiver-interview" },
    { label: "Unread messages", value: d.unreadMessages || 0, badge: "Inbox", tone: d.unreadMessages ? "info" : "neutral", icon: I.message, sub: "from caregivers and children", nav: "messages" },
  ];

  const pipeline = [
    { key: "PROSPECTS", label: "Prospects", count: d.prospectCount || 0, nav: "meet-greet", tone: "neutral" },
    { key: "ONBOARDING", label: "Onboarding", count: stageCount("ONBOARDING"), nav: "onboarding", tone: "info" },
    { key: "CAREGIVER_INTERVIEW", label: "Caregiver Interview", count: stageCount("CAREGIVER_INTERVIEW"), nav: "caregiver-interview", tone: "purple" },
    { key: "CHILD_INTERVIEW", label: "Child Interview", count: stageCount("CHILD_INTERVIEW"), nav: "child-interview", tone: "purple" },
    { key: "HYPOTHESIS", label: "Hypothesis", count: stageCount("HYPOTHESIS"), nav: "hypothesis", tone: "purple" },
    { key: "TREATMENT_PLAN", label: "Treatment Plan", count: stageCount("TREATMENT_PLAN"), nav: "treatment-plan", tone: "deep" },
    { key: "ACTIVITY_PLAN", label: "Activity Plan", count: stageCount("ACTIVITY_PLAN"), nav: "activity-plan", tone: "deep" },
    { key: "ACTIVE_CARE", label: "Active Care", count: stageCount("ACTIVE_CARE"), nav: "my-children", tone: "success" },
  ];

  const formatWhen = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return {
      date: date.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };
  };

  return (
    <div className="nfadein">
      <PageHeader
        title={`Good ${now.getHours() < 12 ? "morning" : now.getHours() < 18 ? "afternoon" : "evening"}, ${firstName}`}
        description={`${dateLabel} · Your live Niroggi workflow and upcoming actions.`}
        actions={
          <>
            <Button variant="outline" icon={<I.calendar size={16}/>} onClick={() => onNav("schedule")}>View schedule</Button>
            <Button icon={<I.plus size={16}/>} onClick={() => onNav("meet-greet")}>Add prospect</Button>
          </>
        }
      />

      {error && (
        <div className="alert alert--destructive" style={{marginBottom:16}}>
          <I.alertCircle size={16}/>
          <div>
            <div className="alert-title">Dashboard unavailable</div>
            <div className="alert-desc">{error}</div>
          </div>
        </div>
      )}

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:16,marginBottom:20}}>
        {metrics.map(m => {
          const Icon = m.icon;
          return (
            <button key={m.label} onClick={() => onNav(m.nav)} style={{textAlign:"left",padding:0,background:"transparent",border:"none",cursor:"pointer"}}>
              <Card padding={18} className="approved-metric-card">
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                  <span style={{width:36,height:36,borderRadius:10,background:"var(--brand-purple-soft)",color:"var(--brand-purple)",display:"inline-flex",alignItems:"center",justifyContent:"center"}}>
                    <Icon size={18}/>
                  </span>
                  <Badge tone={m.tone}>{m.badge}</Badge>
                </div>
                <div style={{fontSize:13,color:"var(--muted-foreground)",marginBottom:2}}>{m.label}</div>
                <div style={{fontSize:28,fontWeight:700,lineHeight:1,letterSpacing:"-0.02em"}}>{m.value}</div>
                <div style={{fontSize:12,color:"var(--muted-foreground)",marginTop:5}}>{m.sub}</div>
              </Card>
            </button>
          );
        })}
      </div>
      <style>{`.approved-metric-card{transition:all .2s}.approved-metric-card:hover{box-shadow:var(--shadow-md);transform:translateY(-1px);border-color:var(--brand-purple-line)}`}</style>

      <Card padding={20} style={{marginBottom:20}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,marginBottom:16,flexWrap:"wrap"}}>
          <div>
            <div style={{fontSize:16,fontWeight:600}}>Workflow pipeline</div>
            <div style={{fontSize:13,color:"var(--muted-foreground)"}}>Select a stage to continue the child journey.</div>
          </div>
          <Button variant="link" iconRight={<I.arrowRight size={14}/>} onClick={() => onNav("my-children")}>View all children</Button>
        </div>
        <div style={{display:"flex",alignItems:"stretch",gap:4,overflowX:"auto",paddingBottom:4}}>
          {pipeline.map((stage, index) => (
            <Fragment key={stage.key}>
              <button onClick={() => onNav(stage.nav)} style={{flex:1,minWidth:126,textAlign:"left",padding:"12px 14px",borderRadius:10,background:stage.tone === "success" ? "var(--success-bg)" : stage.tone === "info" ? "var(--info-bg)" : stage.tone === "purple" || stage.tone === "deep" ? "var(--brand-purple-soft)" : "var(--muted)",border:stage.tone === "purple" || stage.tone === "deep" ? "1px solid var(--brand-purple-line)" : "1px solid var(--border)",cursor:"pointer"}}>
                <div style={{fontSize:11,fontWeight:600,color:"var(--muted-foreground)",textTransform:"uppercase",letterSpacing:".04em",whiteSpace:"nowrap"}}>{stage.label}</div>
                <div style={{display:"flex",alignItems:"baseline",gap:6,marginTop:4}}>
                  <span style={{fontSize:24,fontWeight:700}}>{stage.count}</span>
                  <span style={{fontSize:11,color:"var(--muted-foreground)"}}>{stage.count === 1 ? "child" : "children"}</span>
                </div>
              </button>
              {index < pipeline.length - 1 && <div style={{display:"flex",alignItems:"center",color:"var(--muted-foreground)",flexShrink:0}}><I.chevronRight size={14}/></div>}
            </Fragment>
          ))}
        </div>
      </Card>

      <div className="approved-dashboard-grid" style={{display:"grid",gridTemplateColumns:"minmax(0,1.35fr) minmax(0,1fr)",gap:20}}>
        <style>{`@media(max-width:1050px){.approved-dashboard-grid{grid-template-columns:1fr!important}}`}</style>

        <Card padding={0}>
          <div style={{padding:"18px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid var(--border)"}}>
            <div>
              <div style={{fontSize:16,fontWeight:600}}>Upcoming appointments</div>
              <div style={{fontSize:13,color:"var(--muted-foreground)"}}>{d.upcomingAppointments?.length || 0} scheduled</div>
            </div>
            <Button variant="outline" size="sm" onClick={() => onNav("schedule")}>Full calendar</Button>
          </div>
          {!d.upcomingAppointments?.length ? (
            <EmptyState icon={<I.calendar size={22}/>} title="No upcoming appointments" description="Create an appointment to begin filling the schedule." action={<Button variant="outline" onClick={() => onNav("schedule")}>Open schedule</Button>}/>
          ) : d.upcomingAppointments.slice(0,7).map((a, index) => {
            const when = formatWhen(a.startAt);
            return (
              <div key={a.id || index} style={{display:"grid",gridTemplateColumns:"70px 1fr auto",gap:14,alignItems:"center",padding:"13px 20px",borderBottom:index < Math.min(d.upcomingAppointments.length,7)-1 ? "1px solid var(--border)" : "none"}}>
                <div style={{textAlign:"right"}}>
                  <div style={{fontSize:13,fontWeight:600}}>{when.time}</div>
                  <div style={{fontSize:11,color:"var(--muted-foreground)"}}>{when.date}</div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:11,minWidth:0}}>
                  <span style={{width:36,height:36,borderRadius:10,background:"var(--brand-purple-soft)",color:"var(--brand-purple)",display:"inline-flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><I.calendar size={16}/></span>
                  <div style={{minWidth:0}}>
                    <div style={{fontSize:14,fontWeight:600,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{a.title || window.NiroggiApi.enumLabel(a.purpose)}</div>
                    <div style={{fontSize:12,color:"var(--muted-foreground)"}}>{a.childName || "External appointment"}</div>
                  </div>
                </div>
                <Badge tone="purple">{window.NiroggiApi.enumLabel(a.purpose)}</Badge>
              </div>
            );
          })}
        </Card>

        <Card padding={0}>
          <div style={{padding:"18px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid var(--border)"}}>
            <div>
              <div style={{fontSize:16,fontWeight:600}}>Recent recordings</div>
              <div style={{fontSize:13,color:"var(--muted-foreground)"}}>Latest uploaded session files</div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNav("recordings")}>View all</Button>
          </div>
          {!d.recentRecordings?.length ? (
            <EmptyState icon={<I.video size={22}/>} title="No recordings yet" description="Uploaded recordings will appear here."/>
          ) : d.recentRecordings.slice(0,6).map((r, index) => (
            <div key={r.id || index} style={{padding:"14px 20px",borderBottom:index < Math.min(d.recentRecordings.length,6)-1 ? "1px solid var(--border)" : "none",display:"flex",alignItems:"center",gap:12}}>
              <span style={{width:36,height:36,borderRadius:10,background:"var(--info-bg)",color:"var(--info)",display:"inline-flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><I.video size={16}/></span>
              <div style={{minWidth:0,flex:1}}>
                <div style={{fontSize:14,fontWeight:600,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{r.childName || r.fileName || "Recording"}</div>
                <div style={{fontSize:12,color:"var(--muted-foreground)"}}>{window.NiroggiApi.enumLabel(r.recordingType)} · {window.NiroggiApi.enumLabel(r.status)}</div>
              </div>
              <I.chevronRight size={15} style={{color:"var(--muted-foreground)"}}/>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

function stageRoute(stage) {
  return {
    CAREGIVER_INTERVIEW: "caregiver-interview",
    CHILD_INTERVIEW: "child-interview",
    HYPOTHESIS: "hypothesis",
    TREATMENT_PLAN: "treatment-plan",
    ACTIVITY_PLAN: "activity-plan",
    ACTIVE_CARE: "my-children",
    ONBOARDING: "onboarding",
  }[stage] || "my-children";
}

Object.assign(window, { DashboardPage });
