// pages-comms.jsx — API-backed real-time conversations and recording file upload/search.

function MessagesPage({onNav,childId}) {
  const toast=useToast();
  const [conversations,setConversations]=useState([]);
  const [active,setActive]=useState(childId?String(childId):"");
  const [messages,setMessages]=useState([]);
  const [text,setText]=useState("");
  const [replyText,setReplyText]=useState("");
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [currentUser,setCurrentUser]=useState(null);

  const loadConversations = async()=>{

try{

const c = await window.NiroggiApi.listConversations();


const user =
JSON.parse(
localStorage.getItem("niroggi_user")
);



let visible = c || [];

setConversations(visible);



if(
 !active &&
 (childId || visible?.[0]?.childId)
){

setActive(
String(
childId || visible[0].childId
)
);

}


}
catch(e){

setError(e.message);

}
finally{

setLoading(false);

}

};
  useEffect(()=>{

    const user =
    JSON.parse(
        localStorage.getItem("niroggi_user")
    );

    setCurrentUser(user);

    loadConversations();

},[]);
  useEffect(()=>{if(!active)return;(async()=>{try{setMessages(await window.NiroggiApi.listMessages(active)||[]);}catch(e){setError(e.message);}})();},[active]);
  useEffect(()=>{if(!active)return;const ws=window.NiroggiApi.openMessageSocket(active,(msg)=>{setMessages(list=>list.some(x=>x.id===msg.id)?list:[...list,msg]);loadConversations();});return()=>{try{ws.close();}catch(_){}};},[active]);

  const send = async()=>{

if(!text.trim()) return;


try{

let m;


if(currentUser?.role==="PARENT"){


m =
await window.NiroggiApi.replyMessage(
active,
{
content:text.trim(),
messageType:"TEXT"
}
);


}
else{


m =
await window.NiroggiApi.sendMessage(
active,
{
content:text.trim(),
messageType:"TEXT"
}
);


}



setMessages(
list =>
list.some(x=>x.id===m.id)
?
list
:
[...list,m]
);


setText("");

await loadConversations();


}
catch(e){

toast({
tone:"error",
title:"Message not sent",
message:e.message
});

}

};

  return <div className="nfadein"><PageHeader
title="Messages"
description={
currentUser?.role==="PARENT"
?
"Communication with your child's care coach."
:
"Coach-to-family conversation history with real-time WebSocket updates."
}
/>
    {error&&<div className="alert alert--destructive" style={{marginBottom:16}}><I.alertCircle size={16}/><div><div className="alert-title">Messages unavailable</div><div className="alert-desc">{error}</div></div></div>}
    <div style={{display:"grid",gridTemplateColumns:"300px minmax(0,1fr)",gap:16}} className="msg-grid"><style>{`@media(max-width:850px){.msg-grid{grid-template-columns:1fr!important}}`}</style>
      <Card padding={0}><div style={{padding:16,borderBottom:"1px solid var(--border)",fontWeight:700}}>Conversations</div>{loading?<div style={{padding:16}}><Skeleton height={120}/></div>:conversations.length===0?<div style={{padding:20,color:"var(--muted-foreground)"}}>No onboarded children yet.</div>:conversations.map(c=><button key={c.childId} onClick={()=>setActive(String(c.childId))} style={{width:"100%",display:"flex",gap:10,padding:14,border:0,borderBottom:"1px solid var(--border)",background:String(c.childId)===active?"var(--brand-purple-soft)":"transparent",textAlign:"left",cursor:"pointer"}}><Avatar name={c.childName}/><div style={{minWidth:0,flex:1}}><div style={{fontWeight:700}}>{c.childName}</div><div style={{fontSize:12,color:"var(--muted-foreground)"}}>{c.caregiverName||"Caregiver"}</div><div style={{fontSize:12,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{c.lastMessage||"No messages yet"}</div></div>{c.unread>0&&<Badge tone="purple">{c.unread}</Badge>}</button>)}</Card>
      <Card padding={0} style={{minHeight:560,display:"flex",flexDirection:"column"}}>{!active?<EmptyState icon={<I.message size={26}/>} title="Choose a conversation" description="Select a child to open the message history."/>:<><div style={{padding:16,borderBottom:"1px solid var(--border)",fontWeight:700,display:"flex",justifyContent:"space-between"}}><span>{conversations.find(c=>String(c.childId)===active)?.childName||"Conversation"}</span><Badge tone="success">Live</Badge></div><div style={{flex:1,padding:18,display:"flex",flexDirection:"column",gap:10,overflowY:"auto",maxHeight:430}}>{messages.length===0?<div style={{margin:"auto",color:"var(--muted-foreground)"}}>No messages yet. Start the conversation.</div>:messages.map(m=><div key={m.id} style={{alignSelf:m.senderRole==="COACH"?"flex-end":"flex-start",maxWidth:"75%",padding:"10px 12px",borderRadius:12,background:m.senderRole==="COACH"?"var(--brand-purple)":"var(--muted)",color:m.senderRole==="COACH"?"#fff":"var(--foreground)"}}><div>{m.content||m.attachmentUrl||m.messageType}</div><div style={{fontSize:10,opacity:.7,marginTop:4}}>{new Date(m.createdAt).toLocaleString()}</div></div>)}</div><div style={{display:"flex",gap:8,padding:14,borderTop:"1px solid var(--border)"}}><Input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")send();}} placeholder="Write a message…"/><Button onClick={send} icon={<I.send size={14}/>}>Send</Button></div></>}</Card>
    </div>
  </div>;
}

function RecordingsPage({onNav}) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("ALL");

  const [uploadOpen, setUploadOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [childId, setChildId] = useState("");
  const [recordingType, setRecordingType] = useState("MEETING");
  const [fileDuration, setFileDuration] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [player, setPlayer] = useState(null);
  const [playerLoading, setPlayerLoading] = useState(false);
  const [playerError, setPlayerError] = useState("");
  const playerUrlRef = useRef(null);
  const playerRequestRef = useRef(0);

  const formatDuration = (seconds) => {
    if (!seconds && seconds !== 0) return "—";
    const total = Math.max(0, Number(seconds) || 0);
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const secs = Math.floor(total % 60);
    return hours > 0
      ? `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
      : `${minutes}:${String(secs).padStart(2, "0")}`;
  };

  const formatBytes = (bytes) => {
    if (!bytes && bytes !== 0) return "—";
    const value = Number(bytes) || 0;
    if (value < 1024) return `${value} B`;
    if (value < 1024 * 1024) return `${Math.round(value / 1024)} KB`;
    if (value < 1024 * 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(value < 10 * 1024 * 1024 ? 1 : 0)} MB`;
    return `${(value / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  };

  const formatRecordedDate = (value) => {
    if (!value) return "Date unavailable";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString(undefined, {month: "short", day: "numeric", year: "numeric"});
  };

  const toLocalDateTime = (date) => {
    const pad = (number) => String(number).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  };

  const selectedDateRange = () => {
    if (dateFilter === "ALL") return {};
    const now = new Date();
    const from = new Date(now);
    if (dateFilter === "LAST_7_DAYS") from.setDate(now.getDate() - 7);
    if (dateFilter === "LAST_30_DAYS") from.setDate(now.getDate() - 30);
    if (dateFilter === "THIS_YEAR") from.setMonth(0, 1);
    from.setHours(0, 0, 0, 0);
    return {from: toLocalDateTime(from), to: toLocalDateTime(now)};
  };

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const range = selectedDateRange();
      const records = await window.NiroggiApi.listRecordings({
        search: search.trim(),
        from: range.from,
        to: range.to,
        page: 0,
        size: 100,
      });
      setItems(records || []);
    } catch (e) {
      setError(e.message || "Unable to load recordings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        setChildren(await window.NiroggiApi.listChildren() || []);
      } catch (_) {}
    })();
    load();
  }, []);

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [dateFilter]);

  useEffect(() => () => {
    playerRequestRef.current += 1;
    if (playerUrlRef.current) URL.revokeObjectURL(playerUrlRef.current);
  }, []);

  const childMap = useMemo(() => {
    const map = new Map();
    children.forEach(child => map.set(String(child.id), child));
    return map;
  }, [children]);

  const visibleItems = useMemo(() => {
    if (typeFilter === "ALL") return items;
    return items.filter(item => String(item.recordingType || "").toUpperCase() === typeFilter);
  }, [items, typeFilter]);

  const readyCount = items.filter(item => item.status === "READY").length;
  const processingCount = items.filter(item => item.status !== "READY").length;

  const caregiverFor = (recording) => {
    const child = childMap.get(String(recording.childId || ""));
    return child?.primaryCaregiver?.name || child?.caregivers?.[0]?.name || "Caregiver not assigned";
  };

  const mediaKind = (recording, mime) => {
    const type = String(mime || recording?.contentType || "").toLowerCase();
    const filename = String(recording?.originalFilename || "").toLowerCase();
    if (type.startsWith("video/") || /\.(mp4|webm|mov|m4v|ogv)$/.test(filename)) return "video";
    if (type.startsWith("audio/") || /\.(mp3|wav|m4a|aac|ogg|oga|flac)$/.test(filename)) return "audio";
    return "unknown";
  };

  const closePlayer = () => {
    playerRequestRef.current += 1;
    if (playerUrlRef.current) {
      URL.revokeObjectURL(playerUrlRef.current);
      playerUrlRef.current = null;
    }
    setPlayer(null);
    setPlayerLoading(false);
    setPlayerError("");
  };

  const openPlayer = async (recording) => {
    if (recording.status !== "READY" || !recording.storageUrl) {
      toast({tone: "error", title: "Recording unavailable", message: "This recording is still processing or has no playable file."});
      return;
    }

    const requestId = ++playerRequestRef.current;
    if (playerUrlRef.current) {
      URL.revokeObjectURL(playerUrlRef.current);
      playerUrlRef.current = null;
    }
    setPlayer({recording, url: null, kind: mediaKind(recording)});
    setPlayerLoading(true);
    setPlayerError("");

    try {
      const blob = await window.NiroggiApi.getRecordingBlob(recording.id);
      if (requestId !== playerRequestRef.current) return;
      const url = URL.createObjectURL(blob);
      playerUrlRef.current = url;
      setPlayer({recording, url, kind: mediaKind(recording, blob.type)});
    } catch (e) {
      if (requestId !== playerRequestRef.current) return;
      setPlayerError(e.message || "Unable to open this recording.");
    } finally {
      if (requestId === playerRequestRef.current) setPlayerLoading(false);
    }
  };

  const readDuration = (selectedFile) => {
    setFileDuration(null);
    if (!selectedFile || (!selectedFile.type.startsWith("audio/") && !selectedFile.type.startsWith("video/"))) return;
    const media = document.createElement(selectedFile.type.startsWith("video/") ? "video" : "audio");
    const url = URL.createObjectURL(selectedFile);
    media.preload = "metadata";
    media.onloadedmetadata = () => {
      const duration = Number.isFinite(media.duration) ? Math.round(media.duration) : null;
      setFileDuration(duration);
      URL.revokeObjectURL(url);
    };
    media.onerror = () => URL.revokeObjectURL(url);
    media.src = url;
  };

  const upload = async () => {
    if (!file) {
      toast({tone: "error", title: "Choose a recording", message: "Select an audio or video file first."});
      return;
    }
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("file", file);
      if (childId) formData.append("childId", childId);
      formData.append("recordingType", recordingType);
      if (fileDuration) formData.append("durationSeconds", String(fileDuration));
      await window.NiroggiApi.uploadRecording(formData);
      setFile(null);
      setFileDuration(null);
      setChildId("");
      setRecordingType("MEETING");
      setUploadOpen(false);
      toast({tone: "success", title: "Recording uploaded", message: "The recording is ready to play from this page."});
      await load();
    } catch (e) {
      toast({tone: "error", title: "Upload failed", message: e.message || "Unable to upload the recording."});
    } finally {
      setUploading(false);
    }
  };

  const waveformBars = [28, 44, 62, 34, 76, 48, 24, 58, 82, 46, 30, 66, 88, 54, 38, 72, 44, 26, 60, 78, 42, 32, 64, 50, 24, 56, 74, 38, 28, 52];

  return <div className="nfadein">
    <style>{`
      .recordings-toolbar { display:grid; grid-template-columns:minmax(220px,1.2fr) minmax(160px,.65fr) minmax(160px,.65fr); gap:10px; }
      .recordings-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:16px; }
      .recording-card { overflow:hidden; padding:0!important; transition:transform .18s ease, box-shadow .18s ease; }
      .recording-card:hover { transform:translateY(-2px); box-shadow:var(--shadow-lg); }
      .recording-preview { position:relative; min-height:188px; display:flex; align-items:center; justify-content:center; overflow:hidden; background:linear-gradient(135deg,#351266 0%,#7111d7 58%,#8d14ed 100%); }
      .recording-preview:before { content:""; position:absolute; inset:-25%; background:radial-gradient(circle at 68% 28%,rgba(255,255,255,.18),transparent 34%),radial-gradient(circle at 15% 88%,rgba(255,255,255,.12),transparent 30%); }
      .recording-wave { position:absolute; left:9%; right:9%; top:50%; height:108px; transform:translateY(-50%); display:flex; align-items:center; justify-content:center; gap:4px; opacity:.32; }
      .recording-wave span { width:2px; min-height:10px; border-radius:999px; background:#fff; }
      .recording-play { position:relative; z-index:2; width:58px; height:58px; border:0; border-radius:50%; display:flex; align-items:center; justify-content:center; background:#fff; color:var(--brand-purple); cursor:pointer; box-shadow:0 10px 28px rgba(21,0,55,.28); transition:transform .16s ease; }
      .recording-play:hover { transform:scale(1.07); }
      .recording-status { position:absolute; z-index:2; top:12px; right:12px; }
      .recording-duration { position:absolute; z-index:2; right:12px; bottom:12px; padding:4px 7px; border-radius:4px; background:rgba(30,4,58,.84); color:#fff; font-size:11px; font-weight:700; }
      .recording-kind { position:absolute; z-index:2; left:12px; top:12px; display:flex; align-items:center; gap:5px; color:rgba(255,255,255,.9); font-size:11px; font-weight:600; }
      .recording-body { padding:16px; }
      .recording-meta-line { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-top:12px; }
      .recording-footer { display:flex; align-items:center; justify-content:space-between; gap:12px; border-top:1px solid var(--border); margin-top:12px; padding-top:14px; }
      .media-player-stage { border-radius:14px; overflow:hidden; background:#140323; min-height:260px; display:flex; align-items:center; justify-content:center; }
      .audio-player-stage { border-radius:14px; padding:36px 28px; background:linear-gradient(135deg,#351266,#7411db 62%,#9515ef); position:relative; overflow:hidden; }
      .audio-player-stage .recording-wave { opacity:.2; }
      @media(max-width:1050px){ .recordings-grid{grid-template-columns:repeat(2,minmax(0,1fr));} }
      @media(max-width:720px){ .recordings-toolbar{grid-template-columns:1fr;} .recordings-grid{grid-template-columns:1fr;} }
    `}</style>

    <PageHeader
      title="View Recordings"
      description={`${items.length} recording${items.length === 1 ? "" : "s"} · ${readyCount} available · ${processingCount} processing`}
      actions={<>
        <Button variant="outline" icon={<I.refresh size={15}/>} onClick={load} disabled={loading}>Refresh</Button>
        <Button icon={<I.upload size={15}/>} onClick={() => setUploadOpen(true)}>Upload recording</Button>
      </>}
    />

    {error && <div className="alert alert--destructive" style={{marginBottom:16}}>
      <I.alertCircle size={16}/><div><div className="alert-title">Recordings unavailable</div><div className="alert-desc">{error}</div></div>
    </div>}

    <Card padding={16} style={{marginBottom:16}}>
      <div className="recordings-toolbar">
        <Input
          icon={<I.search size={16}/>}
          placeholder="Search by child name, file name or type..."
          value={search}
          onChange={event => setSearch(event.target.value)}
          onKeyDown={event => { if (event.key === "Enter") load(); }}
        />
        <Select value={typeFilter} onChange={event => setTypeFilter(event.target.value)}>
          <option value="ALL">All types</option>
          <option value="MEETING">Meeting</option>
          <option value="ONBOARDING">Onboarding</option>
          <option value="FOLLOW_UP">Follow-Up</option>
          <option value="CAREGIVER_INTERVIEW">Caregiver Interview</option>
          <option value="CHILD_INTERVIEW">Child Interview</option>
          <option value="OTHER">Other</option>
        </Select>
        <Select value={dateFilter} onChange={event => setDateFilter(event.target.value)}>
          <option value="ALL">All dates</option>
          <option value="LAST_7_DAYS">Last 7 days</option>
          <option value="LAST_30_DAYS">Last 30 days</option>
          <option value="THIS_YEAR">This year</option>
        </Select>
      </div>
    </Card>

    {loading ? <div className="recordings-grid">
      {[0,1,2].map(index => <Card key={index} padding={0}><Skeleton height={188} radius={0}/><div style={{padding:16}}><Skeleton width="58%"/><div style={{height:8}}/><Skeleton width="38%"/></div></Card>)}
    </div> : visibleItems.length === 0 ? <Card>
      <EmptyState icon={<I.video size={28}/>} title="No recordings found" description="Upload an audio or video recording, or change the search filters." action={<Button onClick={() => setUploadOpen(true)} icon={<I.upload size={15}/>}>Upload recording</Button>}/>
    </Card> : <div className="recordings-grid">
      {visibleItems.map((recording, cardIndex) => {
        const kind = mediaKind(recording);
        const isReady = recording.status === "READY";
        const typeLabel = window.NiroggiApi.enumLabel(recording.recordingType);
        return <Card key={recording.id} className="recording-card">
          <div className="recording-preview">
            <div className="recording-kind">{kind === "video" ? <I.video size={14}/> : <I.mic size={14}/>} {kind === "video" ? "Video" : kind === "audio" ? "Audio" : "Media"}</div>
            <div className="recording-status"><Badge tone={isReady ? "success" : "warning"}>{isReady ? "Available" : window.NiroggiApi.enumLabel(recording.status)}</Badge></div>
            <div className="recording-wave" aria-hidden="true">
              {waveformBars.map((height, index) => <span key={index} style={{height:`${Math.max(12, (height + ((Number(recording.id) + cardIndex + index) % 5) * 3))}%`}}/>)}
            </div>
            <button className="recording-play" onClick={() => openPlayer(recording)} aria-label={`Play ${recording.childName || "recording"}`} disabled={!isReady} style={{opacity:isReady?1:.6,cursor:isReady?"pointer":"not-allowed"}}>
              {isReady ? <I.play size={25}/> : <I.clock size={23}/>} 
            </button>
            <div className="recording-duration">{formatDuration(recording.durationSeconds)}</div>
          </div>

          <div className="recording-body">
            <div style={{fontSize:15,fontWeight:700,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{recording.childName || "Unassigned recording"}</div>
            <div style={{fontSize:12,color:"var(--muted-foreground)",marginTop:3,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{caregiverFor(recording)}</div>
            <div className="recording-meta-line">
              <Badge tone="neutral">{typeLabel}</Badge>
              <span style={{fontSize:12,color:"var(--muted-foreground)"}}>{formatRecordedDate(recording.recordedAt || recording.createdAt)}</span>
            </div>
            <div className="recording-footer">
              <span style={{fontSize:12,color:"var(--muted-foreground)",minWidth:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}} title={recording.originalFilename || ""}>{formatBytes(recording.fileSizeBytes)}</span>
              <div style={{display:"flex",gap:4}}>
                <Button variant="ghost" size="sm" icon={<I.play size={15}/>} onClick={() => openPlayer(recording)} disabled={!isReady} aria-label="Play recording"/>
                <Button variant="ghost" size="sm" icon={<I.download size={15}/>} onClick={() => window.NiroggiApi.downloadRecording(recording.id, recording.originalFilename || `recording-${recording.id}`)} disabled={!isReady} aria-label="Download recording"/>
              </div>
            </div>
          </div>
        </Card>;
      })}
    </div>}

    <Modal
      open={uploadOpen}
      onClose={() => { if (!uploading) setUploadOpen(false); }}
      title="Upload recording"
      description="Add an audio or video recording and associate it with a child."
      width={620}
      footer={<>
        <Button variant="outline" onClick={() => setUploadOpen(false)} disabled={uploading}>Cancel</Button>
        <Button onClick={upload} disabled={uploading} icon={<I.upload size={15}/>}>{uploading ? "Uploading…" : "Upload recording"}</Button>
      </>}
    >
      <div style={{display:"grid",gap:16}}>
        <Field label="Audio or video file" required hint={file ? `${file.name} · ${formatBytes(file.size)}${fileDuration ? ` · ${formatDuration(fileDuration)}` : ""}` : "Supported playback depends on the browser codec. MP3, WAV, MP4 and WebM are recommended."}>
          <Input type="file" accept="audio/*,video/*" onChange={event => { const selected = event.target.files?.[0] || null; setFile(selected); readDuration(selected); }}/>
        </Field>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}} className="recording-modal-grid">
          <style>{`@media(max-width:620px){.recording-modal-grid{grid-template-columns:1fr!important}}`}</style>
          <Field label="Child">
            <Select value={childId} onChange={event => setChildId(event.target.value)}>
              <option value="">No child selected</option>
              {children.map(child => <option key={child.id} value={child.id}>{child.childName}</option>)}
            </Select>
          </Field>
          <Field label="Recording type" required>
            <Select value={recordingType} onChange={event => setRecordingType(event.target.value)}>
              <option value="MEETING">Meeting</option>
              <option value="ONBOARDING">Onboarding</option>
              <option value="FOLLOW_UP">Follow-Up</option>
              <option value="CAREGIVER_INTERVIEW">Caregiver Interview</option>
              <option value="CHILD_INTERVIEW">Child Interview</option>
              <option value="OTHER">Other</option>
            </Select>
          </Field>
        </div>
      </div>
    </Modal>

    <Modal
      open={!!player}
      onClose={closePlayer}
      title={player?.recording?.childName || "Recording player"}
      description={`${window.NiroggiApi.enumLabel(player?.recording?.recordingType)} · ${formatRecordedDate(player?.recording?.recordedAt || player?.recording?.createdAt)}`}
      width={920}
    >
      {playerLoading ? <div style={{padding:"60px 0",textAlign:"center"}}><Skeleton width="80%" height={220} radius={14}/><div style={{marginTop:14,color:"var(--muted-foreground)"}}>Loading secure recording…</div></div> : playerError ? <div className="alert alert--destructive"><I.alertCircle size={16}/><div><div className="alert-title">Playback failed</div><div className="alert-desc">{playerError}</div></div></div> : player?.url ? <>
        {player.kind === "video" ? <div className="media-player-stage">
          <video src={player.url} controls autoPlay playsInline style={{width:"100%",maxHeight:"65vh",display:"block",background:"#000"}} onError={() => setPlayerError("This video format is not supported by the browser. You can still download the file.")}/>
        </div> : player.kind === "audio" ? <div className="audio-player-stage">
          <div className="recording-wave" aria-hidden="true">{waveformBars.map((height,index)=><span key={index} style={{height:`${height}%`}}/>)}</div>
          <div style={{position:"relative",zIndex:2,textAlign:"center",color:"#fff",marginBottom:24}}><I.mic size={34}/><div style={{fontSize:16,fontWeight:700,marginTop:8}}>{player.recording.originalFilename || "Audio recording"}</div></div>
          <audio src={player.url} controls autoPlay style={{position:"relative",zIndex:2,width:"100%"}} onError={() => setPlayerError("This audio format is not supported by the browser. You can still download the file.")}/>
        </div> : <div className="alert alert--warning"><I.info size={16}/><div><div className="alert-title">Preview is not available</div><div className="alert-desc">The browser cannot identify this media type. Download the recording to open it in another application.</div></div></div>}

        <div style={{display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",gap:10,marginTop:16}} className="player-details-grid">
          <style>{`@media(max-width:720px){.player-details-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}`}</style>
          {[['Type', window.NiroggiApi.enumLabel(player.recording.recordingType)], ['Duration', formatDuration(player.recording.durationSeconds)], ['Size', formatBytes(player.recording.fileSizeBytes)], ['Status', window.NiroggiApi.enumLabel(player.recording.status)]].map(([label,value]) => <div key={label} style={{padding:12,border:"1px solid var(--border)",borderRadius:10}}><div style={{fontSize:11,color:"var(--muted-foreground)",textTransform:"uppercase",letterSpacing:".05em"}}>{label}</div><div style={{fontSize:13,fontWeight:700,marginTop:4}}>{value}</div></div>)}
        </div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,marginTop:16,flexWrap:"wrap"}}>
          <div style={{fontSize:12,color:"var(--muted-foreground)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:"65%"}} title={player.recording.originalFilename || ""}>{player.recording.originalFilename || "Recording file"}</div>
          <Button variant="outline" icon={<I.download size={15}/>} onClick={() => window.NiroggiApi.downloadRecording(player.recording.id, player.recording.originalFilename || `recording-${player.recording.id}`)}>Download</Button>
        </div>
      </> : null}
    </Modal>
  </div>;
}

Object.assign(window,{MessagesPage,RecordingsPage});
