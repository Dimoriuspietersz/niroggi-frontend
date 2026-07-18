// pages-interviews.jsx — API-backed caregiver and child interviews.

function CaregiverInterviewPage({ onNav, childId }) {
  return <InterviewShell title="Caregiver Interview" interviewType="CAREGIVER" childId={childId} onNav={onNav}/>;
}

function ChildInterviewPage({ onNav, childId }) {
  return <InterviewShell title="Child Interview" interviewType="CHILD" childId={childId} onNav={onNav} childOnly/>;
}

function InterviewShell({ title, interviewType, childId, onNav, childOnly = false }) {
  const toast = useToast();
  const [children, setChildren] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState(childId ? String(childId) : "");
  const [child, setChild] = useState(null);
  const [interview, setInterview] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [observations, setObservations] = useState("");
  const [treatmentNotes, setTreatmentNotes] = useState("");
  const [sectionIdx, setSectionIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const list = await window.NiroggiApi.listChildren();
        if (!alive) return;
        setChildren(list);
        const desired = childId || list[0]?.id;
        if (desired) setSelectedChildId(String(desired));
        else setLoading(false);
      } catch (e) {
        if (alive) { setError(e.message); setLoading(false); }
      }
    })();
    return () => { alive = false; };
  }, [childId]);

  useEffect(() => {
    if (!selectedChildId) return;
    let alive = true;
    setLoading(true);
    setError("");
    (async () => {
      try {
        const [childData, questionData, interviewData] = await Promise.all([
          window.NiroggiApi.getChild(selectedChildId),
          window.NiroggiApi.getInterviewQuestions(interviewType),
          window.NiroggiApi.startInterview({childId: Number(selectedChildId), type: interviewType}),
        ]);
        if (!alive) return;
        setChild(childData);
        setQuestions(questionData || []);
        setInterview(interviewData);
        setObservations(interviewData?.observations || "");
        setTreatmentNotes(interviewData?.treatmentNotes || "");
        const saved = {};
        (interviewData?.answers || []).forEach(a => { saved[a.questionId] = a.answerText; });
        setAnswers(saved);
        setSectionIdx(0);
      } catch (e) {
        if (alive) setError(e.message);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [selectedChildId, interviewType]);

  const sections = useMemo(() => {
    const grouped = [];
    const byName = {};
    questions.forEach(q => {
      const name = q.section || "General";
      if (!byName[name]) {
        byName[name] = {id: name, title: name, questions: []};
        grouped.push(byName[name]);
      }
      byName[name].questions.push(q);
    });
    return grouped;
  }, [questions]);

  useEffect(() => {
    if (sectionIdx >= sections.length && sections.length) setSectionIdx(0);
  }, [sections.length, sectionIdx]);

  const payload = () => ({
    observations,
    treatmentNotes,
    notes: "",
    answers: Object.entries(answers)
      .filter(([, value]) => String(value || "").trim())
      .map(([questionId, answerText]) => ({questionId: Number(questionId), answerText: String(answerText).trim()})),
  });

  const saveDraft = async () => {
    if (!interview?.id) return;
    try {
      setSaving(true);
      const saved = await window.NiroggiApi.saveInterviewDraft(interview.id, payload());
      setInterview(saved);
      toast({tone: "success", title: "Draft saved", message: "Interview answers and notes were saved."});
    } catch (e) {
      toast({tone: "error", title: "Could not save", message: e.message});
    } finally { setSaving(false); }
  };

  const complete = async () => {
    const missing = questions.filter(q => q.required && !String(answers[q.id] || "").trim());
    if (missing.length) {
      toast({tone: "error", title: "Required answers missing", message: `${missing.length} required question(s) still need an answer.`});
      return;
    }
    try {
      setSaving(true);
      await window.NiroggiApi.saveInterviewDraft(interview.id, payload());
      await window.NiroggiApi.completeInterview(interview.id);
      toast({tone: "success", title: "Interview completed", message: `${title} was completed successfully.`});
      onNav(interviewType === "CAREGIVER" ? "child-interview" : "hypothesis", {childId: Number(selectedChildId)});
    } catch (e) {
      toast({tone: "error", title: "Could not complete", message: e.message});
    } finally { setSaving(false); }
  };

  if (loading) return <div className="nfadein"><PageHeader title={title}/><Card><Skeleton height={24}/><div style={{height:12}}/><Skeleton height={160}/></Card></div>;

  return (
    <div className="nfadein">
      <PageHeader title={title} breadcrumbs={["Assessments", title]}
        description="Questionnaires are loaded from the backend and drafts are saved to PostgreSQL."
        actions={<><Button variant="outline" disabled={saving || !interview} onClick={saveDraft}>{saving ? "Saving…" : "Save draft"}</Button><Button disabled={saving || !interview} onClick={complete} icon={<I.check size={14}/>}>Complete interview</Button></>}/>

      {error && <div className="alert alert--destructive" style={{marginBottom:16}}><I.alertCircle size={16}/><div><div className="alert-title">Interview unavailable</div><div className="alert-desc">{error}</div></div></div>}

      <Card padding={18} style={{marginBottom:16}}>
        <div style={{display:"grid", gridTemplateColumns:"minmax(220px, 1fr) 2fr", gap:16, alignItems:"end"}}>
          <Field label="Child">
            <Select value={selectedChildId} onChange={e => setSelectedChildId(e.target.value)}>
              <option value="">Select child…</option>
              {children.map(c => <option key={c.id} value={c.id}>{c.childName} · {window.NiroggiApi.enumLabel(c.workflowStage)}</option>)}
            </Select>
          </Field>
          <div style={{display:"flex", gap:12, alignItems:"center", minHeight:40}}>
            {child && <><Avatar name={child.childName}/><div><div style={{fontWeight:700}}>{child.childName}</div><div style={{fontSize:12,color:"var(--muted-foreground)"}}>Age {child.age} · <StageBadge stage={window.NiroggiApi.enumLabel(child.workflowStage)}/></div></div></>}
            {interview?.status && <Badge tone={interview.status === "COMPLETED" ? "success" : "purple"}>{window.NiroggiApi.enumLabel(interview.status)}</Badge>}
          </div>
        </div>
      </Card>

      {!error && !selectedChildId && <EmptyState icon={<I.users size={24}/>} title="No child selected" description="Onboard a child first, then begin the interview." action={<Button onClick={() => onNav("onboarding")}>Go to onboarding</Button>}/>}

      {!error && selectedChildId && sections.length === 0 && <EmptyState icon={<I.clipboard size={24}/>} title="No questions configured" description={`Add active ${interviewType.toLowerCase()} questions in the seed migration.`}/>}

      {sections.length > 0 && <div className="iv-grid" style={{display:"grid",gridTemplateColumns:"240px minmax(0,1fr)",gap:18}}>
        <style>{`@media(max-width:900px){.iv-grid{grid-template-columns:1fr!important}}`}</style>
        <Card padding={12}>
          <div style={{fontSize:11,fontWeight:700,color:"var(--muted-foreground)",padding:"6px 8px 10px",textTransform:"uppercase"}}>Sections</div>
          {sections.map((s,i) => {
            const done = s.questions.filter(q => String(answers[q.id] || "").trim()).length;
            return <button key={s.id} onClick={() => setSectionIdx(i)} style={{display:"flex",width:"100%",gap:8,alignItems:"center",padding:"10px",border:0,borderRadius:8,cursor:"pointer",background:i===sectionIdx?"var(--brand-purple-soft)":"transparent",color:i===sectionIdx?"var(--brand-purple)":"var(--foreground)",textAlign:"left"}}><span style={{fontWeight:700}}>{i+1}</span><span style={{flex:1}}>{s.title}</span><small>{done}/{s.questions.length}</small></button>;
          })}
        </Card>
        <div>
          <Card padding={26}>
            <h2 style={{fontSize:22,marginBottom:20}}>{sections[sectionIdx]?.title}</h2>
            <div style={{display:"flex",flexDirection:"column",gap:24}}>
              {(sections[sectionIdx]?.questions || []).map((q,i) => <ApiQuestion key={q.id} index={i+1} q={q} value={answers[q.id] || ""} onChange={v => setAnswers(a => ({...a,[q.id]:v}))} childOnly={childOnly}/>) }
            </div>
            <div style={{marginTop:28,paddingTop:22,borderTop:"1px solid var(--border)",display:"grid",gap:18}}>
              <Field label="Coach observations"><Textarea rows={3} value={observations} onChange={e=>setObservations(e.target.value)} placeholder="Behavioral cues and observations…"/></Field>
              <Field label="Treatment notes"><Textarea rows={3} value={treatmentNotes} onChange={e=>setTreatmentNotes(e.target.value)} placeholder="Ideas to revisit during hypothesis and treatment planning…"/></Field>
            </div>
          </Card>
          <div style={{display:"flex",justifyContent:"space-between",marginTop:14}}>
            <Button variant="outline" disabled={sectionIdx===0} onClick={()=>setSectionIdx(i=>i-1)}>Previous</Button>
            {sectionIdx < sections.length-1 ? <Button onClick={()=>setSectionIdx(i=>i+1)}>Next section</Button> : <Button disabled={saving} onClick={complete} icon={<I.check size={14}/>}>Complete interview</Button>}
          </div>
        </div>
      </div>}
    </div>
  );
}

function ApiQuestion({index,q,value,onChange,childOnly}) {
  const type = String(q.answerType || "TEXT").toUpperCase();
  return <div>
    <div style={{display:"flex",gap:10,marginBottom:10}}><span style={{width:24,height:24,borderRadius:"50%",display:"inline-flex",alignItems:"center",justifyContent:"center",background:value?"var(--brand-purple)":"var(--muted)",color:value?"#fff":"var(--muted-foreground)",fontSize:11,fontWeight:700}}>{index}</span><div><div style={{fontWeight:600}}>{q.questionText}{q.required&&<span style={{color:"var(--danger)"}}> *</span>}</div>{childOnly&&<div style={{fontSize:12,color:"var(--muted-foreground)"}}>Ask the child directly and capture their own words.</div>}</div></div>
    <div style={{marginLeft:34}}>
      {type === "TEXT" && <Input value={value} onChange={e=>onChange(e.target.value)} placeholder="Type response…"/>}
      {type === "TEXTAREA" && <Textarea rows={3} value={value} onChange={e=>onChange(e.target.value)} placeholder="Type response…"/>}
      {type === "SELECT" && <Select value={value} onChange={e=>onChange(e.target.value)}><option value="">Select…</option>{(q.options||[]).map(o=><option key={o}>{o}</option>)}</Select>}
      {type === "RADIO" && <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{(q.options||[]).map(o=><Button key={o} size="sm" variant={value===o?"default":"outline"} onClick={()=>onChange(o)}>{o}</Button>)}</div>}
    </div>
  </div>;
}

Object.assign(window,{CaregiverInterviewPage,ChildInterviewPage});
