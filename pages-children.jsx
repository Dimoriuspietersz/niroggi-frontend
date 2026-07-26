// pages-children.jsx — My Children + Meet & Greet (prospects)

/* ────────────────────────────────────────────────────────────────────────── */
/* My Children                                                               */
/* ────────────────────────────────────────────────────────────────────────── */
function MyChildrenPage({ onNav, onOpenChild, selectedChild, setSelectedChild }) {
  const [view, setView] = useState("table");
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("All");
  const [ageFilter, setAgeFilter] = useState("All");
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const loadChildren = async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const items = await window.NiroggiApi.listChildren();
      setChildren(items.map(window.NiroggiApi.normalizeChild));
    } catch (error) {
      setLoadError(error.message || "Unable to load children");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadChildren(); }, []);

  const filtered = children.filter(c => {
    if (query && !c.name.toLowerCase().includes(query.toLowerCase()) && !c.caregiver.toLowerCase().includes(query.toLowerCase())) return false;
    if (stageFilter !== "All" && c.stage !== stageFilter) return false;
    if (ageFilter === "6-8" && (c.age < 6 || c.age > 8)) return false;
    if (ageFilter === "9-11" && (c.age < 9 || c.age > 11)) return false;
    if (ageFilter === "12+" && c.age < 12) return false;
    return true;
  });

  if (selectedChild) {
    return <ChildProfile child={selectedChild} onBack={() => setSelectedChild(null)} onNav={onNav}/>;
  }

  const attentionCount = children.filter(c => c.attention).length;

  return (
    <div className="nfadein">
      <PageHeader
        title="My Children"
        description={`${children.length} children · ${attentionCount} need attention`}
        actions={
          <>
            <Button variant="outline" icon={<I.refresh size={15}/>} onClick={loadChildren}>Refresh</Button>
            <Button icon={<I.userPlus size={15}/>} onClick={() => onNav("onboarding")}>Add child</Button>
          </>
        }
      />

      {loadError && (
        <div className="alert alert--destructive" style={{marginBottom: 16}}>
          <I.alertCircle size={16}/><div><div className="alert-title">Unable to load children</div><div className="alert-desc">{loadError}</div></div>
        </div>
      )}

      <Card padding={16} style={{marginBottom: 16}}>
        <div style={{display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap"}}>
          <div style={{position: "relative", flex: "1 1 240px", maxWidth: 360}}>
            <span style={{position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--muted-foreground)"}}>
              <I.search size={15}/>
            </span>
            <Input placeholder="Search by child or caregiver name…" value={query} onChange={e => setQuery(e.target.value)} style={{paddingLeft: 36}}/>
          </div>

          <Select value={stageFilter} onChange={e => setStageFilter(e.target.value)} style={{maxWidth: 180}}>
            <option value="All">All stages</option>
            {Object.keys(STAGE_META).map(s => <option key={s} value={s}>{s}</option>)}
          </Select>

          <Select value={ageFilter} onChange={e => setAgeFilter(e.target.value)} style={{maxWidth: 140}}>
            <option value="All">All ages</option>
            <option value="6-8">6–8 years</option>
            <option value="9-11">9–11 years</option>
            <option value="12+">12+ years</option>
          </Select>

          <div style={{flex: 1}}/>
          <div className="tabs-list" style={{height: 36, flexShrink: 0}}>
            <button className={`tabs-trigger ${view === "table" ? "active" : ""}`} onClick={() => setView("table")} title="Table view"><I.list size={14}/></button>
            <button className={`tabs-trigger ${view === "cards" ? "active" : ""}`} onClick={() => setView("cards")} title="Card view"><I.grid size={14}/></button>
          </div>
        </div>
      </Card>

      {loading ? (
        <Card padding={28}><div style={{textAlign: "center", color: "var(--muted-foreground)"}}>Loading children…</div></Card>
      ) : filtered.length === 0 ? (
        <Card padding={0}>
          <EmptyState icon={<I.users size={24}/>} title={children.length ? "No children match those filters" : "No children have been onboarded yet"}
            description={children.length ? "Try removing a filter or clearing the search." : "Create a prospect and complete onboarding to add the first child."}
            action={children.length
              ? <Button variant="outline" onClick={() => { setQuery(""); setStageFilter("All"); setAgeFilter("All"); }}>Clear filters</Button>
              : <Button onClick={() => onNav("meet-greet")}>Add prospect</Button>}/>
        </Card>
      ) : view === "table" ? (
        <ChildrenTable rows={filtered} onOpenChild={onOpenChild}/>
      ) : (
        <ChildrenCards rows={filtered} onOpenChild={onOpenChild}/>
      )}
    </div>
  );
}

function ChildrenTable({ rows, onOpenChild }) {
  return (
    <Card padding={0} style={{overflow: "hidden"}}>
      <div style={{overflowX: "auto"}}>
        <table className="ntable">
          <thead>
            <tr>
              <th>Child</th>
              <th>Age</th>
              <th>Caregiver</th>
              <th>Workflow stage</th>
              <th>BMI</th>
              <th>Progress</th>
              <th>Last activity</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(c => (
              <tr key={c.id} onClick={() => onOpenChild(c)} style={{cursor: "pointer"}}>
                <td>
                  <div style={{display: "flex", alignItems: "center", gap: 10}}>
                    <Avatar name={c.name} size="md"/>
                    <div style={{minWidth: 0}}>
                      <div style={{fontWeight: 600, fontSize: 14}}>{c.name}</div>
                      <div style={{fontSize: 12, color: "var(--muted-foreground)"}}>{c.city}</div>
                    </div>
                  </div>
                </td>
                <td><span style={{fontSize: 14}}>{c.age}</span> <span style={{color: "var(--muted-foreground)", fontSize: 12}}>· {c.gender}</span></td>
                <td>
                  <div style={{fontSize: 14}}>{c.caregiver}</div>
                  <div style={{fontSize: 12, color: "var(--muted-foreground)"}}>{c.caregiverRole}</div>
                </td>
                <td><StageBadge stage={c.stage}/></td>
                <td>
                  {c.bmi ? (
                    <div>
                      <div style={{fontSize: 14, fontWeight: 600}}>{c.bmi}</div>
                      <div style={{fontSize: 11, color: c.bmiCat === "Overweight" ? "var(--warning)" : "var(--success)"}}>{c.bmiCat}</div>
                    </div>
                  ) : <span style={{color: "var(--muted-foreground)"}}>—</span>}
                </td>
                <td style={{minWidth: 120}}>
                  {c.treatmentProgress > 0 ? (
                    <div>
                      <Progress value={c.treatmentProgress} tone={c.stage === "Needs Attention" ? "warning" : "purple"}/>
                      <div style={{fontSize: 11, color: "var(--muted-foreground)", marginTop: 4}}>{c.treatmentProgress}%</div>
                    </div>
                  ) : <span style={{color: "var(--muted-foreground)", fontSize: 12}}>Not started</span>}
                </td>
                <td><span style={{fontSize: 13, color: "var(--muted-foreground)"}}>{c.lastActivity}</span></td>
                <td>
                  <Button variant="ghost" size="sm" icon={<I.more size={15}/>} onClick={e => { e.stopPropagation(); }} aria-label="Actions"/>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function ChildrenCards({ rows, onOpenChild }) {
  return (
    <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16}}>
      {rows.map(c => (
        <Card key={c.id} padding={18} onClick={() => onOpenChild(c)} style={{cursor: "pointer", transition: "all .15s"}}>
          <div style={{display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12}}>
            <Avatar name={c.name} size="lg"/>
            <Button variant="ghost" size="sm" icon={<I.more size={15}/>} onClick={e => e.stopPropagation()}/>
          </div>
          <div style={{fontSize: 16, fontWeight: 600}}>{c.name}</div>
          <div style={{fontSize: 13, color: "var(--muted-foreground)", marginBottom: 12}}>Age {c.age} · {c.caregiver} ({c.caregiverRole})</div>
          <StageBadge stage={c.stage}/>
          <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--border)"}}>
            <div>
              <div style={{fontSize: 11, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: ".04em"}}>BMI</div>
              <div style={{fontSize: 15, fontWeight: 600, marginTop: 2}}>{c.bmi || "—"}</div>
            </div>
            <div>
              <div style={{fontSize: 11, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: ".04em"}}>Progress</div>
              <div style={{marginTop: 6}}><Progress value={c.treatmentProgress} tone={c.stage === "Needs Attention" ? "warning" : "purple"}/></div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Child profile (drill-down)                                                */
/* ────────────────────────────────────────────────────────────────────────── */
function ChildProfile({ child, onBack, onNav }) {
  const [tab, setTab] = useState("overview");
  return (
    <div className="nfadein">
      <div style={{display: "flex", alignItems: "center", gap: 8, marginBottom: 16, fontSize: 13, color: "var(--muted-foreground)"}}>
        <button onClick={onBack} style={{background: "none", border: "none", cursor: "pointer", color: "inherit", display: "inline-flex", alignItems: "center", gap: 4}}>
          <I.chevronLeft size={14}/> My Children
        </button>
        <I.chevronRight size={12}/>
        <span style={{color: "var(--foreground)", fontWeight: 500}}>{child.name}</span>
      </div>

      {/* Profile header */}
      <Card padding={24} style={{marginBottom: 20}}>
        <div style={{display: "flex", gap: 20, alignItems: "flex-start", flexWrap: "wrap"}}>
          <Avatar name={child.name} size="xl"/>
          <div style={{flex: 1, minWidth: 200}}>
            <div style={{display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap"}}>
              <h2 style={{fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em"}}>{child.name}</h2>
              <StageBadge stage={child.stage}/>
              {child.attention && <Badge tone="warning" icon={<I.alertTri size={11}/>}>Needs attention</Badge>}
            </div>
            <div style={{fontSize: 14, color: "var(--muted-foreground)", marginTop: 4}}>Age {child.age} · {child.gender} · {child.city}</div>
            <div style={{display: "flex", gap: 24, marginTop: 16, flexWrap: "wrap"}}>
              <Stat label="Caregiver" value={child.caregiver} sub={child.caregiverRole}/>
              <Stat label="BMI" value={child.bmi || "—"} sub={child.bmiCat}/>
              <Stat label="Treatment progress" value={`${child.treatmentProgress}%`} sub="of plan complete"/>
              <Stat label="Next appointment" value={child.nextAppt} sub=""/>
            </div>
          </div>
          <div style={{display: "flex", flexDirection: "column", gap: 8}}>
            <Button icon={<I.message size={14}/>} onClick={() => onNav("messages", {childId: child.id})}>Message caregiver</Button>
            <Button variant="outline" icon={<I.calendar size={14}/>} onClick={() => onNav("schedule", {childId: child.id})}>Book appointment</Button>
            <Button variant="outline" icon={<I.target size={14}/>} onClick={() => onNav("treatment-plan", {childId: child.id})}>View treatment plan</Button>
          </div>
        </div>
      </Card>

      <Tabs variant="underline" value={tab} onChange={setTab} tabs={[
        {value: "overview", label: "Overview"},
        {value: "interviews", label: "Interviews", count: 2},
        {value: "treatment", label: "Treatment plan"},
        {value: "activity", label: "Activity plan"},
        {value: "history", label: "History"},
      ]}/>

      <div style={{marginTop: 20}}>
        {tab === "overview" && (
          <div style={{display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)", gap: 16}}>
            <Card padding={20}>
              <div style={{fontSize: 15, fontWeight: 600, marginBottom: 12}}>Workflow timeline</div>
              {["Prospect", "Onboarding", "Caregiver Interview", "Child Interview", "Hypothesis", "Treatment Plan", "Active Care"].map((stage, i) => {
                const stages = ["Prospect", "Onboarding", "Caregiver Interview", "Child Interview", "Hypothesis", "Treatment Plan", "Active Care"];
                const cur = stages.indexOf(child.stage);
                const done = i < cur;
                const active = i === cur;
                return (
                  <div key={stage} style={{display: "flex", gap: 14, alignItems: "flex-start", paddingBottom: i < 6 ? 14 : 0}}>
                    <div style={{position: "relative", flexShrink: 0}}>
                      <div style={{
                        width: 28, height: 28, borderRadius: "50%",
                        background: done ? "var(--brand-purple)" : active ? "#fff" : "var(--muted)",
                        border: `2px solid ${done || active ? "var(--brand-purple)" : "var(--border)"}`,
                        color: done ? "#fff" : active ? "var(--brand-purple)" : "var(--muted-foreground)",
                        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600
                      }}>{done ? <I.check size={12}/> : i + 1}</div>
                      {i < 6 && <div style={{position: "absolute", left: 13, top: 28, bottom: -14, width: 2, background: done ? "var(--brand-purple)" : "var(--border)"}}/>}
                    </div>
                    <div style={{flex: 1, paddingBottom: 6}}>
                      <div style={{fontSize: 14, fontWeight: 600, color: done || active ? "var(--foreground)" : "var(--muted-foreground)"}}>
                        {stage}
                        {active && <Badge tone="purple" dot style={{marginLeft: 8}}>Current</Badge>}
                        {done && <Badge tone="success" icon={<I.check size={10}/>} style={{marginLeft: 8}}>Done</Badge>}
                      </div>
                      <div style={{fontSize: 12, color: "var(--muted-foreground)", marginTop: 2}}>
                        {done ? "Completed " + ["3 weeks ago", "2 weeks ago", "10 days ago", "1 week ago", "5 days ago", "3 days ago"][i] : active ? "In progress" : "Not started"}
                      </div>
                    </div>
                  </div>
                );
              })}
            </Card>

            <div style={{display: "flex", flexDirection: "column", gap: 16}}>
              <Card padding={18}>
                <div style={{fontSize: 14, fontWeight: 600, marginBottom: 10}}>Caregiver</div>
                <div style={{display: "flex", alignItems: "center", gap: 10, marginBottom: 12}}>
                  <Avatar name={child.caregiver} size="md"/>
                  <div>
                    <div style={{fontSize: 14, fontWeight: 600}}>{child.caregiver}</div>
                    <div style={{fontSize: 12, color: "var(--muted-foreground)"}}>{child.caregiverRole}</div>
                  </div>
                </div>
                <div style={{display: "flex", gap: 6}}>
                  <Button variant="outline" size="sm" icon={<I.mail size={13}/>}>Email</Button>
                  <Button variant="outline" size="sm" icon={<I.phone size={13}/>}>Call</Button>
                </div>
              </Card>
              <Card padding={18}>
                <div style={{fontSize: 14, fontWeight: 600, marginBottom: 10}}>Vitals</div>
                <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, fontSize: 13}}>
                  <div><div style={{color: "var(--muted-foreground)", fontSize: 11}}>BMI</div><div style={{fontWeight: 600, fontSize: 16}}>{child.bmi || "—"}</div></div>
                  <div><div style={{color: "var(--muted-foreground)", fontSize: 11}}>Category</div><div style={{fontWeight: 600}}>{child.bmiCat || "—"}</div></div>
                  <div><div style={{color: "var(--muted-foreground)", fontSize: 11}}>Last weigh-in</div><div style={{fontWeight: 600}}>5 days ago</div></div>
                  <div><div style={{color: "var(--muted-foreground)", fontSize: 11}}>Trend</div><div style={{fontWeight: 600, color: child.status === "BMI rising" ? "var(--warning)" : "var(--success)"}}>{child.status === "BMI rising" ? "↑ Rising" : "→ Stable"}</div></div>
                </div>
              </Card>
            </div>
          </div>
        )}
        {tab !== "overview" && (
          <Card padding={0}>
            <EmptyState icon={<I.fileText size={22}/>} title={`${tab.charAt(0).toUpperCase() + tab.slice(1)} details`}
              description={`Use the ${PAGE_TITLES[tab === "treatment" ? "treatment-plan" : tab === "activity" ? "activity-plan" : tab + "-interview"] || tab} page to manage this section.`}
              action={<Button variant="outline" onClick={() => onNav(tab === "treatment" ? "treatment-plan" : tab === "activity" ? "activity-plan" : tab === "interviews" ? "caregiver-interview" : "dashboard")}>Open page</Button>}/>
          </Card>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, sub }) {
  return (
    <div>
      <div style={{fontSize: 11, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: ".04em"}}>{label}</div>
      <div style={{fontSize: 16, fontWeight: 600, marginTop: 4}}>{value}</div>
      {sub && <div style={{fontSize: 11, color: "var(--muted-foreground)", marginTop: 2}}>{sub}</div>}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Meet & Greet (Prospects)                                                  */
/* ────────────────────────────────────────────────────────────────────────── */
function MeetGreetPage({ onNav }) {
  const [showAdd, setShowAdd] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [prospects, setProspects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const toast = useToast();

  const loadProspects = async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const items = await window.NiroggiApi.listProspects();
      setProspects(items.map(window.NiroggiApi.normalizeProspect));
    } catch (error) {
      setLoadError(error.message || "Unable to load prospects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProspects(); }, []);

  const filtered = prospects.filter(p => {
    if (query) {
      const q = query.toLowerCase();
      if (!p.childName.toLowerCase().includes(q) && !p.caregiver.toLowerCase().includes(q)) return false;
    }
    if (statusFilter !== "All" && p.status !== statusFilter) return false;
    return true;
  });

  const count = (status) => prospects.filter(p => p.status === status).length;

  const saveProspect = async (form) => {
    await window.NiroggiApi.createProspect({
      callerName: form.callerName,
      callerRelationship: form.callerRelationship,
      childName: form.childName,
      childAge: Number(form.childAge),
      childGender: form.childGender || null,
      caregiverName: form.caregiverName,
      caregiverRelationship: form.caregiverRelationship,
      phone: form.phone || null,
      email: form.email,
      source: "Direct enquiry",
      notes: form.notes || null,
    });
    setShowAdd(false);
    toast({tone: "success", title: "Prospect added", message: "The record has been saved to PostgreSQL."});
    await loadProspects();
  };

  return (
    <div className="nfadein">
      <PageHeader
        title="Meet & Greet"
        description="Manage prospects before they become registered children."
        breadcrumbs={["Customers", "Meet & Greet"]}
        actions={<Button icon={<I.plus size={15}/>} onClick={() => setShowAdd(true)}>Add prospect</Button>}
      />

      <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: 16}}>
        {[
          {label: "New", count: count("New"), tone: "info"},
          {label: "Contacted", count: count("Contacted"), tone: "purple"},
          {label: "Meet & greet scheduled", count: count("Meet And Greet Scheduled"), tone: "warning"},
          {label: "Duplicates flagged", count: count("Duplicate Suspected"), tone: "danger"},
        ].map(s => (
          <Card key={s.label} padding={14}>
            <div style={{fontSize: 12, color: "var(--muted-foreground)"}}>{s.label}</div>
            <div style={{fontSize: 22, fontWeight: 700, marginTop: 4, letterSpacing: "-0.02em"}}>{s.count}</div>
          </Card>
        ))}
      </div>

      {loadError && (
        <div className="alert alert--destructive" style={{marginBottom: 16}}>
          <I.alertCircle size={16}/><div><div className="alert-title">Unable to load prospects</div><div className="alert-desc">{loadError}</div></div>
        </div>
      )}

      <Card padding={16} style={{marginBottom: 16}}>
        <div style={{display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap"}}>
          <Input icon={<I.search size={15}/>} placeholder="Search prospects…" value={query} onChange={e => setQuery(e.target.value)} style={{maxWidth: 320}}/>
          <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{maxWidth: 220}}>
            <option value="All">All statuses</option>
            <option>New</option><option>Contacted</option><option>Meet And Greet Scheduled</option><option>Duplicate Suspected</option><option>Onboarded</option>
          </Select>
          <Button variant="outline" size="sm" icon={<I.refresh size={14}/>} onClick={loadProspects}>Refresh</Button>
        </div>
      </Card>

      <Card padding={0} style={{overflow: "hidden"}}>
        {loading ? <div style={{padding: 28, textAlign: "center", color: "var(--muted-foreground)"}}>Loading prospects…</div> :
         filtered.length === 0 ? <EmptyState icon={<I.users size={22}/>} title="No prospects found" description="Add a prospect to begin the onboarding workflow."/> :
        <div style={{overflowX: "auto"}}>
          <table className="ntable">
            <thead><tr><th>Child</th><th>Caregiver</th><th>Contact</th><th>Source</th><th>Status</th><th>Created</th><th></th></tr></thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td><div style={{fontWeight: 600, fontSize: 14}}>{p.childName}</div><div style={{fontSize: 12, color: "var(--muted-foreground)"}}>Age {p.age}</div></td>
                  <td><div style={{fontSize: 14}}>{p.caregiver}</div><div style={{fontSize: 12, color: "var(--muted-foreground)"}}>{p.caregiverRole}</div></td>
                  <td><div style={{fontSize: 13}}>{p.phone}</div><div style={{fontSize: 12, color: "var(--muted-foreground)"}}>{p.email}</div></td>
                  <td><Badge tone="neutral">{p.source}</Badge></td>
                  <td>
                    {p.status === "Duplicate Suspected" ? <Badge tone="danger" icon={<I.alertTri size={11}/>}>{p.status}</Badge> :
                     p.status === "Meet And Greet Scheduled" ? <Badge tone="warning" dot>{p.status}</Badge> :
                     p.status === "Contacted" ? <Badge tone="purple" dot>{p.status}</Badge> :
                     p.status === "Onboarded" ? <Badge tone="success" dot>{p.status}</Badge> :
                     <Badge tone="info" dot>{p.status}</Badge>}
                  </td>
                  <td><span style={{fontSize: 13, color: "var(--muted-foreground)"}}>{p.createdAt}</span></td>
                  <td style={{textAlign: "right"}}>
                    <Button variant="outline" size="sm"
                      disabled={p.status === "Duplicate Suspected" || p.status === "Onboarded"}
                      onClick={() => onNav("onboarding", {prospectId: p.id})}>Onboard</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>}
      </Card>

      <AddProspectModal open={showAdd} onClose={() => setShowAdd(false)} onSave={saveProspect}/>
    </div>
  );
}

function AddProspectModal({ open, onClose, onSave }) {
  const [form, setForm] = useState({
    callerName: "", callerRelationship: "Parent",
    childName: "", childAge: "", childGender: "",
    caregiverName: "", caregiverRelationship: "Mother",
    phone: "", email: "", notes: "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState(null);
  const upd = (k) => (e) => setForm(f => ({...f, [k]: e.target.value}));

  const submit = async () => {
    const errs = {};
    if (!form.callerName.trim()) {

    errs.callerName = "Caller name is required";

}
else if(!/^[A-Za-z\s]+$/.test(form.callerName)){

    errs.callerName = "Only letters are allowed";

}
    if (!form.childName.trim()) {

    errs.childName = "Child name is required";

}
else if (!/^[A-Za-z\s]+$/.test(form.childName.trim())) {

    errs.childName = "Child name can contain only letters";

}
else if(form.childName.trim().length < 2){

    errs.childName = "Child name must contain at least 2 characters";

}
    if(form.phone.trim()){

const phoneRegex = /^[0-9+\-\s()]{7,20}$/;


if(!phoneRegex.test(form.phone)){

    errs.phone =
    "Enter a valid phone number";

}

}
    if (!form.childAge || Number(form.childAge) < 1 || Number(form.childAge) > 18) errs.childAge = "Enter an age from 1 to 18";
    if (!form.caregiverName.trim()) {

    errs.caregiverName = "Caregiver name is required";

}
else if(!/^[A-Za-z\s]+$/.test(form.caregiverName)){

    errs.caregiverName = "Only letters are allowed";

}
    if(form.notes.length > 500){

    errs.notes =
    "Notes cannot exceed 500 characters";

}
    if (!form.email.trim()) errs.email = "Caregiver email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Enter a valid email";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    try {
      setSaving(true);
      setServerError(null);
      await onSave?.(form);
      setForm({callerName: "", callerRelationship: "Parent", childName: "", childAge: "", childGender: "", caregiverName: "", caregiverRelationship: "Mother", phone: "", email: "", notes: ""});
    } catch (error) {
      setServerError(error.message || "Unable to save prospect");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Add prospect"
      description="Capture caller, child, and caregiver details. Required fields are marked."
      width={680}
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button disabled={saving} onClick={submit}>{saving ? "Saving…" : "Save prospect"}</Button></>}>
      {serverError && <div className="alert alert--destructive" style={{marginBottom: 14}}><I.alertCircle size={16}/><div className="alert-desc">{serverError}</div></div>}
      <div className="stack-6">
        <Section title="Caller Information">
          <Field label="Caller name" required error={errors.callerName}><Input placeholder="Who is calling?" value={form.callerName} onChange={upd("callerName")}/></Field>
          <Field label="Relationship to child"><Select value={form.callerRelationship} onChange={upd("callerRelationship")}><option>Parent</option><option>Guardian</option><option>Grandparent</option><option>Other</option></Select></Field>
        </Section>
        <Section title="Child Information">
          <Field label="Child's full name" required error={errors.childName}><Input value={form.childName} onChange={upd("childName")}/></Field>
          <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12}}>
            <Field label="Age" required error={errors.childAge}><Input type="number" min="1" max="18" value={form.childAge} onChange={upd("childAge")}/></Field>
            <Field label="Gender"><Select value={form.childGender} onChange={upd("childGender")}><option value="">Select…</option><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option></Select></Field>
          </div>
        </Section>
        <Section title="Caregiver / Guardian">
          <Field label="Caregiver name" required error={errors.caregiverName}><Input value={form.caregiverName} onChange={upd("caregiverName")}/></Field>
          <Field label="Relationship"><Select value={form.caregiverRelationship} onChange={upd("caregiverRelationship")}><option>Mother</option><option>Father</option><option>Guardian</option><option>Grandparent</option><option>Other</option></Select></Field>
        </Section>
        <Section title="Contact Details">
          <Field label="Phone"><Input placeholder="(555) 555-0000" value={form.phone} onChange={upd("phone")}/></Field>
          <Field label="Email" required error={errors.email}><Input type="email" placeholder="caregiver@email.com" value={form.email} onChange={upd("email")}/></Field>
        </Section>
        <Section title="Notes"><Textarea rows={3} placeholder="Any context from the call…" value={form.notes} onChange={upd("notes")}/></Section>
      </div>
    </Modal>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <div style={{fontSize: 13, fontWeight: 600, color: "var(--brand-deep)", marginBottom: 10, paddingBottom: 6, borderBottom: "1px solid var(--border)"}}>{title}</div>
      <div style={{display: "grid", gap: 12}}>{children}</div>
    </div>
  );
}

Object.assign(window, { MyChildrenPage, MeetGreetPage, ChildProfile, Section });
