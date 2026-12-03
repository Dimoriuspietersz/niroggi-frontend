// pages-onboarding.jsx — API-connected onboarding workflow.
// Stepper: Prospect → Child → Caregiver → Permissions → Review.

const ONBOARD_STEPS = ["Select Prospect", "Child Details", "Caregiver Details", "Permissions", "Review & Confirm"];

function createBlankOnboardingData() {
  return {
    prospectId: null,
    child: { name: "", age: "", gender: "", dob: "", school: "", grade: "3rd", allergies: "", notes: "", city: "" },
    caregiver: { name: "", relationship: "Mother", email: "", phone: "", address: "" },
    permissions: {
      shareWithSchool: false, sendCredentials: true,
      includeInResearch: false, weeklySummary: true,
      voiceMessaging: true, emergencyContact: true,
    },
  };
}

function OnboardingPage({ onNav, initialProspectId }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState(createBlankOnboardingData);
  const [prospects, setProspects] = useState([]);
  const [loadingProspects, setLoadingProspects] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [completed, setCompleted] = useState(false);
  const [onboardingResult, setOnboardingResult] = useState(null);
  const toast = useToast();

  const applyProspect = (prospect) => {
    if (!prospect) return;
    setData(current => ({
      ...current,
      prospectId: prospect.id,
      child: {
        ...current.child,
        name: prospect.childName || "",
        age: prospect.age || "",
        gender: prospect.childGender || "",
      },
      caregiver: {
        ...current.caregiver,
        name: prospect.caregiver || "",
        relationship: prospect.caregiverRole || "Mother",
        email: prospect.email || "",
        phone: prospect.phone === "—" ? "" : (prospect.phone || ""),
      },
    }));
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoadingProspects(true);
        setLoadError(null);
        const items = await window.NiroggiApi.listProspects();
        if (cancelled) return;
        const normalized = items.map(window.NiroggiApi.normalizeProspect)
          .filter(item => item.status !== "Onboarded");
        setProspects(normalized);
        const preferred = normalized.find(item => String(item.id) === String(initialProspectId))
          || normalized.find(item => item.status !== "Duplicate Suspected")
          || null;
        applyProspect(preferred);
      } catch (error) {
        if (!cancelled) setLoadError(error.message || "Unable to load prospects");
      } finally {
        if (!cancelled) setLoadingProspects(false);
      }
    })();
    return () => { cancelled = true; };
  }, [initialProspectId]);

  const updChild = (k, v) => setData(d => ({...d, child: {...d.child, [k]: v}}));
  const updCG = (k, v) => setData(d => ({...d, caregiver: {...d.caregiver, [k]: v}}));
  const updPerm = (k, v) => setData(d => ({...d, permissions: {...d.permissions, [k]: v}}));

  const validate = () => {
    const errs = {};
    if (step === 0 && !data.prospectId) errs.prospectId = "Select a prospect";
    if (step === 1) {
      if (!data.child.name.trim()) {

  errs.cName = "Child name is required";

} else if (!/^[\p{L}\p{M} .'’-]+$/u.test(data.child.name.trim())) {

  errs.cName =
    "Child name can contain letters, spaces, apostrophes and hyphens only";

}
      if (!data.child.age || Number(data.child.age) < 1 || Number(data.child.age) > 18) errs.cAge = "Enter an age from 1 to 18";
      if (!data.child.dob) errs.cDob = "Required";
    } else if (step === 2) {
      if (!data.caregiver.name.trim()) errs.gName = "Required";
      if (!data.caregiver.email.trim()) errs.gEmail = "Required";
      else if (!/\S+@\S+\.\S+/.test(data.caregiver.email)) errs.gEmail = "Invalid email";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const next = () => {
    if (validate()) {
      setErrors({});
      setStep(s => Math.min(ONBOARD_STEPS.length - 1, s + 1));
    }
  };
  const back = () => { setErrors({}); setStep(s => Math.max(0, s - 1)); };

  const finish = async () => {
    if (!validate()) return;
    try {
      setSubmitting(true);
      setSubmitError(null);
      const result = await window.NiroggiApi.onboard({
        prospectId: Number(data.prospectId),
        child: {
          name: data.child.name.trim(),
          age: Number(data.child.age),
          dateOfBirth: data.child.dob,
          gender: data.child.gender || null,
          grade: data.child.grade || null,
          school: data.child.school || null,
          allergiesOrMedicalNotes: data.child.allergies || null,
          city: data.child.city || null,
        },
        caregiver: {
          name: data.caregiver.name.trim(),
          relationship: data.caregiver.relationship,
          email: data.caregiver.email.trim(),
          phone: data.caregiver.phone || null,
          address: data.caregiver.address || null,
        },
        permissions: data.permissions,
      });
      setOnboardingResult(result);
      setCompleted(true);
      toast({tone: "success", title: "Onboarding complete", message: `${data.child.name} was saved with the caregiver relationship.`});
    } catch (error) {
      setSubmitError(error.message || "Unable to complete onboarding");
    } finally {
      setSubmitting(false);
    }
  };

  if (completed) {
    return (
      <div className="nfadein" style={{maxWidth: 720, margin: "32px auto"}}>
        <Card padding={48} style={{textAlign: "center"}}>
          <div style={{width: 72, height: 72, borderRadius: "50%", background: "var(--success-bg)", color: "var(--success)", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 20}}>
            <I.checkCircle size={40}/>
          </div>
          <h2 style={{fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em"}}>Onboarding complete</h2>
          <p style={{color: "var(--muted-foreground)", marginTop: 8, fontSize: 15, maxWidth: 480, margin: "8px auto 0"}}>
            <strong style={{color: "var(--foreground)"}}>{data.child.name}</strong> is now in your active roster.
            {onboardingResult?.credentialsQueued && " The caregiver credential request has been recorded for the email module."}
          </p>
          <div style={{marginTop: 28, display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap"}}>
            <Button variant="outline" onClick={() => onNav("my-children", {childId: onboardingResult?.child?.id})}>View child profile</Button>
            <Button icon={<I.clipboard size={14}/>} onClick={() => onNav("caregiver-interview", {childId: onboardingResult?.child?.id})}>Start caregiver interview</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="nfadein" style={{maxWidth: 980, margin: "0 auto"}}>
      <PageHeader title="Onboard a child" description="Convert a prospect into a registered child profile." breadcrumbs={["Customers", "Onboarding"]}/>

      {loadError && <div className="alert alert--destructive" style={{marginBottom: 16}}><I.alertCircle size={16}/><div><div className="alert-title">Unable to load prospects</div><div className="alert-desc">{loadError}</div></div></div>}
      {submitError && <div className="alert alert--destructive" style={{marginBottom: 16}}><I.alertCircle size={16}/><div><div className="alert-title">Onboarding failed</div><div className="alert-desc">{submitError}</div></div></div>}

      <Card padding={20} style={{marginBottom: 20}}><Stepper steps={ONBOARD_STEPS} current={step}/></Card>

      <Card padding={28}>
        {step === 0 && <StepProspect data={data} setData={setData} prospects={prospects} loading={loadingProspects} error={errors.prospectId} applyProspect={applyProspect} onNav={onNav}/>} 
        {step === 1 && <StepChild data={data.child} upd={updChild} errors={errors}/>} 
        {step === 2 && <StepCaregiver data={data.caregiver} upd={updCG} errors={errors}/>} 
        {step === 3 && <StepPermissions perms={data.permissions} upd={updPerm}/>} 
        {step === 4 && <StepReview data={data}/>} 
      </Card>

      <div style={{display: "flex", justifyContent: "space-between", marginTop: 20}}>
        <Button variant="outline" disabled={step === 0} icon={<I.chevronLeft size={14}/>} onClick={back}>Back</Button>
        <div style={{display: "flex", gap: 8}}>
          <Button variant="ghost" onClick={() => onNav("meet-greet")}>Cancel</Button>
          {step < ONBOARD_STEPS.length - 1
            ? <Button disabled={loadingProspects} onClick={next} iconRight={<I.arrowRight size={14}/>}>Continue</Button>
            : <Button disabled={submitting} onClick={finish} icon={<I.check size={14}/>}>{submitting ? "Saving…" : "Confirm & onboard"}</Button>}
        </div>
      </div>
    </div>
  );
}

function StepProspect({ data, setData, prospects, loading, error, applyProspect, onNav }) {
  if (loading) return <div style={{padding: 24, textAlign: "center", color: "var(--muted-foreground)"}}>Loading prospects…</div>;
  return (
    <div>
      <StepTitle title="Select a prospect" subtitle="Pick the prospect record you'd like to onboard."/>
      {error && <div style={{color: "var(--danger)", fontSize: 13, marginBottom: 10}}>{error}</div>}
      {prospects.length === 0 ? (
        <EmptyState icon={<I.users size={22}/>} title="No prospects are ready for onboarding" description="Add a prospect first, then return to this page." action={<Button onClick={() => onNav("meet-greet")}>Add prospect</Button>}/>
      ) : (
        <div className="stack-3" style={{display: "grid", gap: 10}}>
          {prospects.map(p => {
            const selected = String(data.prospectId) === String(p.id);
            const dupe = p.status === "Duplicate Suspected";
            return (
              <button key={p.id} type="button" disabled={dupe}
                onClick={() => { setData(d => ({...d, prospectId: p.id})); applyProspect(p); }}
                style={{display: "flex", alignItems: "center", gap: 14, padding: 14, borderRadius: 12, background: selected ? "var(--brand-purple-soft)" : "var(--card)", border: `1px solid ${selected ? "var(--brand-purple)" : "var(--border)"}`, cursor: dupe ? "not-allowed" : "pointer", textAlign: "left", opacity: dupe ? 0.6 : 1, transition: "all .15s", width: "100%"}}>
                <div style={{width: 20, height: 20, borderRadius: "50%", border: `2px solid ${selected ? "var(--brand-purple)" : "var(--input)"}`, background: selected ? "var(--brand-purple)" : "transparent", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0}}>
                  {selected && <span style={{width: 8, height: 8, borderRadius: "50%", background: "#fff"}}/>}
                </div>
                <Avatar name={p.childName} size="md"/>
                <div style={{flex: 1, minWidth: 0}}>
                  <div style={{fontSize: 14, fontWeight: 600}}>{p.childName} <span style={{color: "var(--muted-foreground)", fontWeight: 400}}>· age {p.age}</span></div>
                  <div style={{fontSize: 12, color: "var(--muted-foreground)"}}>Caregiver: {p.caregiver} · {p.email}</div>
                </div>
                {dupe ? <Badge tone="danger" icon={<I.alertTri size={11}/>}>Duplicate</Badge> : p.status === "New" ? <Badge tone="info" dot>New</Badge> : <Badge tone="purple" dot>{p.status}</Badge>}
              </button>
            );
          })}
        </div>
      )}
      <div style={{padding: 12, background: "var(--info-bg)", border: "1px solid var(--info-border)", borderRadius: 10, marginTop: 16, display: "flex", gap: 10, alignItems: "flex-start"}}>
        <I.info size={16} style={{color: "var(--info)", marginTop: 1, flexShrink: 0}}/>
        <div style={{fontSize: 13, color: "var(--info)"}}>Don't see the prospect? <button type="button" onClick={() => onNav("meet-greet")} style={{border: 0, background: "none", color: "inherit", textDecoration: "underline", fontWeight: 500, cursor: "pointer"}}>Add a new prospect</button>.</div>
      </div>
    </div>
  );
}

function StepChild({ data, upd, errors }) {
  return (
    <div>
      <StepTitle title="Child details" subtitle="Confirm or update the child's information."/>
      <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16}} className="form-grid">
        <Field label="Full name" required error={errors.cName} className="span-2">
          <Input value={data.name} onChange={e => upd("name", e.target.value)} error={errors.cName}/>
        </Field>
        <Field label="Date of birth" required error={errors.cDob}>
          <Input type="date" value={data.dob} onChange={e => upd("dob", e.target.value)} error={errors.cDob}/>
        </Field>
        <Field label="Age" required error={errors.cAge}><Input type="number" value={data.age} onChange={e => upd("age", e.target.value)} error={errors.cAge}/></Field>
        <Field label="Gender">
          <Select value={data.gender} onChange={e => upd("gender", e.target.value)}>
            <option value="">Select…</option><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option>
          </Select>
        </Field>
        <Field label="Grade">
          <Select value={data.grade} onChange={e => upd("grade", e.target.value)}>
            {["Pre-K","K","1st","2nd","3rd","4th","5th","6th","7th","8th"].map(g => <option key={g}>{g}</option>)}
          </Select>
        </Field>
        <Field label="School" className="span-2">
          <Input value={data.school} onChange={e => upd("school", e.target.value)}/>
        </Field>
        <Field label="Known allergies or medical notes" className="span-2">
          <Textarea rows={2} value={data.allergies} onChange={e => upd("allergies", e.target.value)} placeholder="e.g. peanuts, asthma…"/>
        </Field>
      </div>
      <style>{`@media (max-width: 600px) { .form-grid { grid-template-columns: 1fr !important; } } .span-2 { grid-column: 1 / -1; }`}</style>
    </div>
  );
}

function StepCaregiver({ data, upd, errors }) {
  return (
    <div>
      <StepTitle title="Caregiver details" subtitle="Primary caregiver who'll have account access."/>
      <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16}} className="form-grid">
        <Field label="Full name" required error={errors.gName}>
          <Input value={data.name} onChange={e => upd("name", e.target.value)} error={errors.gName}/>
        </Field>
        <Field label="Relationship to child" required>
          <Select value={data.relationship} onChange={e => upd("relationship", e.target.value)}>
            <option>Mother</option><option>Father</option><option>Guardian</option><option>Grandparent</option><option>Other</option>
          </Select>
        </Field>
        <Field label="Email" required hint="Account credentials will be sent here." error={errors.gEmail}>
          <Input type="email" icon={<I.mail size={14}/>} value={data.email} onChange={e => upd("email", e.target.value)} error={errors.gEmail}/>
        </Field>
        <Field label="Phone"><Input icon={<I.phone size={14}/>} value={data.phone} onChange={e => upd("phone", e.target.value)}/></Field>
        <Field label="Mailing address" className="span-2">
          <Textarea rows={2} value={data.address} onChange={e => upd("address", e.target.value)}/>
        </Field>
      </div>
    </div>
  );
}

function StepPermissions({ perms, upd }) {
  const items = [
    { key: "sendCredentials",   title: "Send mobile app credentials",  desc: "Email a password reset link to the caregiver after onboarding completes." },
    { key: "voiceMessaging",    title: "Allow voice messages",         desc: "Caregiver may send voice notes from the mobile app." },
    { key: "weeklySummary",     title: "Weekly progress summary",      desc: "Send a Sunday digest of progress to the caregiver." },
    { key: "emergencyContact",  title: "Designate as emergency contact", desc: "Use this caregiver for critical alerts." },
    { key: "shareWithSchool",   title: "Share progress with school",   desc: "Optionally share weekly summaries with the school nurse." },
    { key: "includeInResearch", title: "Include in anonymized research", desc: "De-identified data may contribute to Niroggi's research." },
  ];
  return (
    <div>
      <StepTitle title="Permissions & consent" subtitle="Configure what the caregiver agrees to and what notifications they'll receive."/>
      <div style={{display: "flex", flexDirection: "column", gap: 10}}>
        {items.map(item => (
          <div key={item.key} style={{
            display: "flex", gap: 14, padding: 14, borderRadius: 12,
            background: perms[item.key] ? "var(--brand-purple-soft)" : "var(--muted)",
            border: `1px solid ${perms[item.key] ? "var(--brand-purple-line)" : "var(--border)"}`,
            transition: "all .15s"
          }}>
            <div style={{flex: 1}}>
              <div style={{fontSize: 14, fontWeight: 600}}>{item.title}</div>
              <div style={{fontSize: 13, color: "var(--muted-foreground)", marginTop: 2}}>{item.desc}</div>
            </div>
            <Toggle checked={perms[item.key]} onChange={(v) => upd(item.key, v)}/>
          </div>
        ))}
      </div>
    </div>
  );
}

function StepReview({ data }) {
  return (
    <div>
      <StepTitle title="Review & confirm" subtitle="Double-check the details below, then confirm to add to your roster."/>
      <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16}} className="form-grid">
        <ReviewSection title="Child" items={[
          ["Name", data.child.name],
          ["DOB", data.child.dob],
          ["Age", data.child.age],
          ["Gender", data.child.gender],
          ["School", data.child.school],
          ["Grade", data.child.grade],
        ]}/>
        <ReviewSection title="Caregiver" items={[
          ["Name", data.caregiver.name],
          ["Relationship", data.caregiver.relationship],
          ["Email", data.caregiver.email],
          ["Phone", data.caregiver.phone],
        ]}/>
      </div>
      <div style={{marginTop: 16}}>
        <ReviewSection title="Permissions" items={Object.entries(data.permissions).map(([k, v]) => [
          k.replace(/([A-Z])/g, " $1").replace(/^./, s => s.toUpperCase()),
          v ? "Enabled" : "Disabled"
        ])}/>
      </div>
      <div className="alert" style={{marginTop: 20, background: "var(--success-bg)", borderColor: "var(--success-border)", color: "var(--success)"}}>
        <I.checkCircle size={16}/>
        <div className="alert-title">Ready to onboard</div>
        <div className="alert-desc">After you confirm, the child will appear in My Children and a caregiver interview can be scheduled.</div>
      </div>
    </div>
  );
}

function ReviewSection({ title, items }) {
  return (
    <div style={{border: "1px solid var(--border)", borderRadius: 12, padding: 16}}>
      <div style={{fontSize: 13, fontWeight: 600, color: "var(--brand-deep)", marginBottom: 10}}>{title}</div>
      <div style={{display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 16, rowGap: 8}}>
        {items.map(([k, v]) => (
          <Fragment key={k}>
            <div style={{fontSize: 12, color: "var(--muted-foreground)"}}>{k}</div>
            <div style={{fontSize: 13, fontWeight: 500, textAlign: "right"}}>{v || "—"}</div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}

function StepTitle({ title, subtitle }) {
  return (
    <div style={{marginBottom: 24}}>
      <h2 style={{fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em"}}>{title}</h2>
      <p style={{color: "var(--muted-foreground)", marginTop: 4, fontSize: 14}}>{subtitle}</p>
    </div>
  );
}

Object.assign(window, { OnboardingPage });
