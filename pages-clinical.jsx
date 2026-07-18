// pages-clinical.jsx — API-backed hypothesis, treatment plan and activity plan.

const CLINICAL_CONFIG = {
  HYPOTHESIS: {
    title: "Hypothesis",
    description: "Compare interview findings, document likely root causes, calculate BMI and define initial recommendations.",
    next: "treatment-plan",
    fields: [
      ["heightCm","Height (cm)","number"], ["weightKg","Weight (kg)","number"],
      ["rootCauses","Root causes / contributing factors","textarea"], ["observations","Clinical observations","textarea"],
      ["recommendations","Treatment recommendations","textarea"], ["primaryGoal","Primary treatment goal","text"],
      ["timelineMonths","Timeline (months)","number"], ["targetBmi","Target BMI","number"],
    ],
  },
  TREATMENT_PLAN: {
    title: "Treatment Plan",
    description: "Turn the approved hypothesis into goals, milestones, dates and measurable outcomes.",
    next: "activity-plan",
    fields: [
      ["title","Plan title","text"], ["startDate","Start date","date"], ["endDate","End date","date"],
      ["goals","Treatment goals (one per line)","textarea"], ["milestones","Milestones (one per line)","textarea"],
      ["targetBmi","Target BMI","number"], ["reviewCadence","Review cadence","text"], ["notes","Coach notes","textarea"],
    ],
  },
  ACTIVITY_PLAN: {
    title: "Activity Plan",
    description: "Assign practical activities, frequency, duration, phases and caregiver participation.",
    next: "my-children",
    fields: [
      ["title","Activity plan title","text"], ["assignedTo","Assigned to","select",["Child","Caregiver","Child and caregiver"]],
      ["activities","Activities (one per line)","textarea"], ["frequency","Frequency","text"],
      ["durationMinutes","Duration per session (minutes)","number"], ["phase","Phase","text"],
      ["startDate","Start date","date"], ["endDate","End date","date"], ["notes","Instructions and safety notes","textarea"],
    ],
  },
};

function HypothesisPage({onNav,childId}) { return <ClinicalWorkspace type="HYPOTHESIS" onNav={onNav} childId={childId}/>; }
function TreatmentPlanPage({onNav,childId}) { return <ClinicalWorkspace type="TREATMENT_PLAN" onNav={onNav} childId={childId}/>; }
function ActivityPlanPage({onNav,childId}) { return <ClinicalWorkspace type="ACTIVITY_PLAN" onNav={onNav} childId={childId}/>; }

function ClinicalWorkspace({type,onNav,childId}) {
  const cfg = CLINICAL_CONFIG[type];
  const toast = useToast();
  const [children,setChildren] = useState([]);
  const [selected,setSelected] = useState(childId ? String(childId) : "");
  const [record,setRecord] = useState(null);
  const [form,setForm] = useState({});
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState("");

  useEffect(()=>{let alive=true;(async()=>{try{const list=await window.NiroggiApi.listChildren();if(!alive)return;setChildren(list);if(!selected&&list[0])setSelected(String(childId||list[0].id));}catch(e){if(alive)setError(e.message);}finally{if(alive)setLoading(false);}})();return()=>{alive=false};},[type]);
  useEffect(()=>{if(!selected)return;let alive=true;setLoading(true);setError("");(async()=>{try{const r=await window.NiroggiApi.getClinicalRecord(type,selected);if(!alive)return;setRecord(r);setForm(r.data||{});}catch(e){if(alive)setError(e.message);}finally{if(alive)setLoading(false);}})();return()=>{alive=false};},[selected,type]);

  const update=(key,value)=>setForm(f=>({...f,[key]:value}));
  const bmi = type === "HYPOTHESIS" && Number(form.heightCm)>0 && Number(form.weightKg)>0 ? (Number(form.weightKg)/Math.pow(Number(form.heightCm)/100,2)).toFixed(1) : null;
  const prepared = () => ({...form,...(bmi?{calculatedBmi:Number(bmi)}:{})});

  const save=async()=>{try{setSaving(true);const r=await window.NiroggiApi.saveClinicalRecord(type,selected,prepared());setRecord(r);toast({tone:"success",title:"Draft saved",message:`${cfg.title} saved to the database.`});}catch(e){toast({tone:"error",title:"Could not save",message:e.message});}finally{setSaving(false);}};
  const complete=async()=>{try{setSaving(true);const r=await window.NiroggiApi.completeClinicalRecord(type,selected,prepared());setRecord(r);toast({tone:"success",title:`${cfg.title} completed`,message:"The child workflow was moved to the next stage."});onNav(cfg.next,{childId:Number(selected)});}catch(e){toast({tone:"error",title:"Could not complete",message:e.message});}finally{setSaving(false);}};

  return <div className="nfadein">
    <PageHeader title={cfg.title} breadcrumbs={["Clinical workflow",cfg.title]} description={cfg.description}
      actions={<><Button variant="outline" disabled={saving||!selected} onClick={()=>window.NiroggiApi.downloadClinicalPdf(type,selected)}>Download PDF</Button><Button variant="outline" disabled={saving||!selected} onClick={save}>{saving?"Saving…":"Save draft"}</Button><Button disabled={saving||!selected} onClick={complete} icon={<I.check size={14}/>}>Complete & continue</Button></>}/>
    {error&&<div className="alert alert--destructive" style={{marginBottom:16}}><I.alertCircle size={16}/><div><div className="alert-title">Unable to open {cfg.title.toLowerCase()}</div><div className="alert-desc">{error}</div></div></div>}
    <Card padding={18} style={{marginBottom:16}}><div style={{display:"grid",gridTemplateColumns:"minmax(220px,1fr) 2fr",gap:18,alignItems:"end"}}><Field label="Child"><Select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Select child…</option>{children.map(c=><option key={c.id} value={c.id}>{c.childName} · {window.NiroggiApi.enumLabel(c.workflowStage)}</option>)}</Select></Field><div>{record&&<><div style={{fontWeight:700}}>{record.childName}</div><Badge tone={record.status==="COMPLETED"?"success":"purple"}>{window.NiroggiApi.enumLabel(record.status)}</Badge></>}</div></div></Card>
    {loading?<Card><Skeleton height={220}/></Card>:selected&&!error?<Card padding={26}>
      {bmi&&<div style={{padding:16,background:"var(--brand-purple-soft)",borderRadius:10,marginBottom:20}}><div style={{fontSize:12,color:"var(--muted-foreground)"}}>Calculated BMI</div><div style={{fontSize:28,fontWeight:700,color:"var(--brand-purple)"}}>{bmi}</div></div>}
      <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:18}} className="clinical-grid"><style>{`@media(max-width:800px){.clinical-grid{grid-template-columns:1fr!important}}`}</style>
        {cfg.fields.map(([key,label,inputType,options])=><Field key={key} label={label}>
          {inputType==="textarea"?<Textarea rows={4} value={form[key]||""} onChange={e=>update(key,e.target.value)}/>:inputType==="select"?<Select value={form[key]||""} onChange={e=>update(key,e.target.value)}><option value="">Select…</option>{options.map(o=><option key={o}>{o}</option>)}</Select>:<Input type={inputType} value={form[key]??""} onChange={e=>update(key,e.target.value)}/>} 
        </Field>)}
      </div>
    </Card>:!selected?<EmptyState icon={<I.users size={24}/>} title="No child selected" description="Choose a child to continue."/>:null}
  </div>;
}

Object.assign(window,{HypothesisPage,TreatmentPlanPage,ActivityPlanPage});
