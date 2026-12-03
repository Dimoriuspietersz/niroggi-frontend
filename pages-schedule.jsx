// pages-schedule.jsx — API-backed appointment management.

function SchedulePage({onNav,childId}) {
  const toast=useToast();
  const [appointments,setAppointments]=useState([]);
  const [children,setChildren]=useState([]);
  const [open,setOpen]=useState(false);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [errors,setErrors]=useState({});
  const [form,setForm]=useState(()=>newAppointmentForm(childId));

  const load=async()=>{try{setLoading(true);setErrors({});const [a,c]=await Promise.all([window.NiroggiApi.listAppointments(),window.NiroggiApi.listChildren()]);setAppointments(a||[]);setChildren(c||[]);}catch(e){setErrors({general:e.message});}finally{setLoading(false);}};
  useEffect(()=>{load();},[]);
  useEffect(()=>{if(childId)setForm(f=>({...f,childId:String(childId)}));},[childId]);

const submit=async()=>{

const errors={};


// Title validation
if(!form.title.trim()){

    errors.title="Appointment title is required";

}


// Purpose validation
if(!form.purpose){

    errors.purpose="Appointment purpose is required";

}


// Start date validation
if(!form.startAt){

    errors.startAt="Start date and time is required";

}


// End date validation
if(!form.endAt){

    errors.endAt="End date and time is required";

}


// Check start and end time
if(form.startAt && form.endAt){

    const start=new Date(form.startAt);
    const end=new Date(form.endAt);


    if(end <= start){

        errors.endAt=
        "End time must be after start time";

    }


    const now=new Date();


    if(start < now){

        errors.startAt=
        "Appointment date cannot be in the past";

    }

}


// Recurrence validation
if(
form.recurrenceType !== "NONE" &&
!form.recurrenceEndDate
){

    errors.recurrenceEndDate=
    "Repeat until date is required";

}


// Invitee email validation

if(form.invitees.trim()){


const emails=form.invitees
.split(",")
.map(x=>x.trim())
.filter(Boolean);


const emailRegex=
/^[^\s@]+@[^\s@]+\.[^\s@]+$/;


emails.forEach(email=>{

if(!emailRegex.test(email)){

errors.invitees=
"Enter valid email addresses";

}

});


}


// Stop submit if errors

if(Object.keys(errors).length){

setErrors(errors);  

toast({
tone:"error",
title:"Validation error",
message:Object.values(errors)[0]
});

return;

}
const conflict = appointments.some(a=>{

const existingStart=new Date(a.startAt);
const existingEnd=new Date(a.endAt);

const newStart=new Date(form.startAt);
const newEnd=new Date(form.endAt);


return (
newStart < existingEnd &&
newEnd > existingStart &&
a.status !== "CANCELLED"
);

});


if(conflict){

toast({
tone:"error",
title:"Schedule conflict",
message:"Another appointment already exists during this time."
});

return;

}


try{

setSaving(true);


const invitees=form.invitees
.split(",")
.map(x=>x.trim())
.filter(Boolean);


await window.NiroggiApi.createAppointment({

...form,

childId:
form.childId?
Number(form.childId):
null,

invitees,

recurrenceEndDate:
form.recurrenceType==="NONE"
?
null
:
(form.recurrenceEndDate||null)

});


toast({
tone:"success",
title:"Appointment created",
message:"The appointment is now visible in the schedule."
});


setOpen(false);

setForm(newAppointmentForm(childId));

await load();


}

catch(e){

toast({
tone:"error",
title:"Could not create appointment",
message:e.message
});

}

finally{

setSaving(false);

}

};
  const cancel=async id=>{try{await window.NiroggiApi.cancelAppointment(id);toast({tone:"success",title:"Appointment cancelled"});await load();}catch(e){toast({tone:"error",title:"Could not cancel",message:e.message});}};

  return <div className="nfadein">
    <PageHeader title="Schedule" breadcrumbs={["Operations","Schedule"]} description="Create one-time or recurring appointments and retain invitee details."
      actions={<Button icon={<I.plus size={14}/>} onClick={()=>setOpen(true)}>New appointment</Button>}/>
    {errors.general && (
  <div className="alert alert--destructive" style={{marginBottom:16}}>
    <I.alertCircle size={16}/>
    <div>
      <div className="alert-title">
        Schedule unavailable
      </div>
      <div className="alert-desc">
        {errors.general}
      </div>
    </div>
  </div>
)}
    <Card padding={0}>
      {loading?<div style={{padding:24}}><Skeleton height={180}/></div>:appointments.length===0?<EmptyState icon={<I.calendar size={28}/>} title="No appointments yet" description="Create the first appointment for a child, caregiver or external invitee." action={<Button onClick={()=>setOpen(true)}>New appointment</Button>}/>:<div style={{overflowX:"auto"}}><table className="ntable"><thead><tr><th>Date & time</th><th>Appointment</th><th>Child</th><th>Purpose</th><th>Status</th><th></th></tr></thead><tbody>{appointments.map(a=><tr key={a.id}><td><strong>{new Date(a.startAt).toLocaleDateString()}</strong><div style={{fontSize:12,color:"var(--muted-foreground)"}}>{new Date(a.startAt).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})} – {new Date(a.endAt).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</div></td><td>{a.title}{a.recurrenceType!=="NONE"&&<div><Badge tone="info">{window.NiroggiApi.enumLabel(a.recurrenceType)}</Badge></div>}</td><td>{a.childName||"External"}</td><td>{a.purpose}</td><td><Badge tone={a.status==="CANCELLED"?"neutral":"success"}>{window.NiroggiApi.enumLabel(a.status)}</Badge></td><td>{a.status!=="CANCELLED"&&<Button size="sm" variant="outline" onClick={()=>cancel(a.id)}>Cancel</Button>}</td></tr>)}</tbody></table></div>}
    </Card>
    <Modal open={open} onClose={()=>setOpen(false)} title="New appointment" description="Date, time, duration and purpose are required." width={680}
      footer={<><Button variant="outline" onClick={()=>setOpen(false)}>Close</Button><Button disabled={saving} onClick={submit}>{saving?"Creating…":"Create appointment"}</Button></>}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <Field label="Child"><Select value={form.childId} onChange={e=>setForm(f=>({...f,childId:e.target.value}))}><option value="">External / no child</option>{children.map(c=><option key={c.id} value={c.id}>{c.childName}</option>)}</Select></Field>
        <Field label="Purpose" required error={errors.purpose}><Select value={form.purpose} onChange={e=>setForm(f=>({...f,purpose:e.target.value}))}>{["Meet and Greet","Onboarding","Caregiver Interview","Child Interview","Follow-Up","Other"].map(x=><option key={x}>{x}</option>)}</Select></Field>
        <Field label="Title" required error={errors.title}><Input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}/></Field>
        <Field label="Recurrence"><Select value={form.recurrenceType} onChange={e=>setForm(f=>({...f,recurrenceType:e.target.value}))}>{["NONE","DAILY","WEEKLY","MONTHLY"].map(x=><option key={x} value={x}>{window.NiroggiApi.enumLabel(x)}</option>)}</Select></Field>
        <Field label="Start" required error={errors.startAt}><Input type="datetime-local" value={form.startAt} onChange={e=>setForm(f=>({...f,startAt:e.target.value}))}/></Field>
        <Field label="End" required error={errors.endAt}><Input type="datetime-local" value={form.endAt} onChange={e=>setForm(f=>({...f,endAt:e.target.value}))}/></Field>
        {form.recurrenceType!=="NONE"&&<Field label="Repeat until" error={errors.recurrenceEndDate}><Input type="date" value={form.recurrenceEndDate} onChange={e=>setForm(f=>({...f,recurrenceEndDate:e.target.value}))}/></Field>}
        <Field label="Invitee emails" hint="Separate multiple emails with commas" error={errors.invitees}><Input value={form.invitees} onChange={e=>setForm(f=>({...f,invitees:e.target.value}))}/></Field>
        <div style={{gridColumn:"1 / -1"}}><Field label="Description"><Textarea rows={3} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))}/></Field></div>
      </div>
    </Modal>
  </div>;
}

function newAppointmentForm(childId){const now=new Date();now.setMinutes(now.getMinutes()-now.getTimezoneOffset());const end=new Date(now.getTime()+60*60*1000);return{childId:childId?String(childId):"",title:"",purpose:"Follow-Up",description:"",startAt:now.toISOString().slice(0,16),endAt:end.toISOString().slice(0,16),recurrenceType:"NONE",recurrenceEndDate:"",invitees:""};}
Object.assign(window,{SchedulePage});
