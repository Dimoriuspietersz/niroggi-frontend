// layout.jsx — App shell: sidebar + header + main scroll area. Responsive.

const NAV_GROUPS = [
  { label: null, items: [
    { id: "dashboard", label: "Dashboard", icon: I.dashboard },
  ]},
  { label: "Customers", items: [
    { id: "my-children",  label: "My Children",   icon: I.users },
    { id: "meet-greet",   label: "Meet & Greet",  icon: I.handshake },
    { id: "onboarding",   label: "Onboarding",    icon: I.userPlus },
  ]},
  { label: "Assessments", items: [
    { id: "caregiver-interview", label: "Caregiver Interview", icon: I.clipboard },
    { id: "child-interview",     label: "Child Interview",     icon: I.bookOpen },
    { id: "hypothesis",          label: "Hypothesis",          icon: I.brain },
  ]},
  { label: "Plans", items: [
    { id: "treatment-plan", label: "Treatment Plan", icon: I.target },
    { id: "activity-plan",  label: "Activity Plan",  icon: I.activity },
  ]},
  { label: "Communication", items: [
    { id: "schedule",   label: "Schedule",       icon: I.calendar },
    { id: "messages",   label: "Messages",       icon: I.message },
    { id: "recordings", label: "View Recordings", icon: I.video },
  ]},
  { label: "Account", items: [
    { id: "credentials", label: "Manage Credentials", icon: I.key },
    { id: "settings",    label: "Profile & Settings", icon: I.settings },
  ]},
];


function currentCoachDisplay() {
  try {
    const raw = JSON.parse(localStorage.getItem("niroggi_user") || "{}");
    const email = raw.email || "coach@niroggi.com";
    const localPart = email.split("@")[0] || "Coach";
    const name = localPart
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
    return {
      name: name || "Coach",
      role: window.NiroggiApi?.enumLabel?.(raw.role || "COACH") || "Coach",
    };
  } catch (_) {
    return { name: "Coach", role: "Coach" };
  }
}

const _sidebarStyle = document.createElement("style");
_sidebarStyle.textContent = `
.sidebar {
  width: 256px; flex-shrink: 0; background: var(--sidebar); color: var(--sidebar-foreground);
  border-right: 1px solid var(--sidebar-border);
  display: flex; flex-direction: column;
  height: 100dvh; position: sticky; top: 0; z-index: 30;
}
.sidebar-logo { padding: 18px 20px; border-bottom: 1px solid var(--sidebar-border); display:flex; align-items: center; gap: 10px; }
.sidebar-logo img { height: 28px; width: auto; filter: var(--sidebar-logo-filter); }
.sidebar-nav { flex: 1; overflow-y: auto; padding: 14px 12px 16px; }
.sidebar-group + .sidebar-group { margin-top: 18px; }
.sidebar-group-label {
  font-size: 11px; text-transform: uppercase; font-weight: 600; letter-spacing: .08em;
  color: var(--sidebar-muted); padding: 0 12px 6px;
}
.sidebar-item {
  display: flex; align-items: center; gap: 11px;
  padding: 8px 12px; margin: 2px 0; border-radius: 8px;
  font-size: 14px; font-weight: 500;
  color: var(--sidebar-foreground); cursor: pointer; user-select: none;
  position: relative; transition: background .15s, color .15s;
}
.sidebar-item:hover { background: var(--sidebar-hover); }
.sidebar-item.active {
  background: var(--sidebar-active-bg); color: var(--sidebar-active-fg);
  font-weight: 600;
}
.sidebar-item.active::before {
  content: ""; position: absolute; left: 0; top: 8px; bottom: 8px;
  width: 3px; border-radius: 2px; background: var(--sidebar-active-bar);
}
.sidebar-item svg { width: 18px; height: 18px; flex-shrink: 0; opacity: .85; }
.sidebar-item.active svg { opacity: 1; }
.sidebar-badge {
  margin-left: auto; background: var(--brand-purple); color: #fff;
  font-size: 11px; font-weight: 700; padding: 1px 6px; border-radius: 9999px; min-width: 18px; text-align: center;
}
.sidebar-footer { padding: 12px; border-top: 1px solid var(--sidebar-border); }
.sidebar-profile {
  display:flex; align-items: center; gap: 10px; padding: 6px 8px; border-radius: 8px; cursor: pointer;
}
.sidebar-profile:hover { background: var(--sidebar-hover); }
.sidebar-profile-name { font-size: 13px; font-weight: 600; color: var(--sidebar-foreground); }
.sidebar-profile-role { font-size: 12px; color: var(--sidebar-muted); }

/* Mobile drawer */
.mobile-backdrop {
  position: fixed; inset: 0; background: rgba(31,27,46,.5); z-index: 40;
  opacity: 0; pointer-events: none; transition: opacity .2s;
}
.mobile-backdrop.open { opacity: 1; pointer-events: auto; }

@media (max-width: 1023px) {
  .sidebar {
    position: fixed; left: 0; top: 0; transform: translateX(-100%);
    transition: transform .2s;
    z-index: 50;
    width: 280px;
  }
  .sidebar.open { transform: translateX(0); }
}

/* Header */
.appheader {
  height: 64px; background: var(--header-bg); border-bottom: 1px solid var(--header-border);
  padding: 0 24px; display: flex; align-items: center; gap: 16px;
  position: sticky; top: 0; z-index: 20;
}
@media (max-width: 768px) { .appheader { padding: 0 16px; height: 56px; } }
.appmain { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.appbody { flex: 1; padding: 24px; }
@media (max-width: 768px) { .appbody { padding: 16px; } }
.appsearch {
  flex: 1; max-width: 420px; position: relative;
}
@media (max-width: 768px) { .appsearch { display: none; } }
.appsearch input { padding-left: 36px; background: var(--muted); border-color: transparent; }
.appsearch input:focus { background: #fff; border-color: var(--brand-purple); }

.app-root { display: flex; min-height: 100dvh; background: var(--background); }
`;
document.head.appendChild(_sidebarStyle);

/* ────────────────────────────────────────────────────────────────────────── */
function Sidebar({ active, onNav, open, onClose }) {
  const coach = currentCoachDisplay();
  return (
    <Fragment>
      <div className={`mobile-backdrop ${open ? "open" : ""}`} onClick={onClose}/>
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-logo">
          <img src={window.__resources?.logo || "assets/niroggi-logo.png"} alt="Niroggi" />
        </div>
        <nav className="sidebar-nav scroll-thin">
          {NAV_GROUPS.map((group, gi) => (
            <div key={gi} className="sidebar-group">
              {group.label && <div className="sidebar-group-label">{group.label}</div>}
              {group.items.map(item => {
                const Icon = item.icon;
                const isActive = active === item.id;
                const badgeVal = item.badge?.();
                return (
                  <div key={item.id}
                    className={`sidebar-item ${isActive ? "active" : ""}`}
                    onClick={() => { onNav(item.id); onClose?.(); }}>
                    <Icon size={18} />
                    <span>{item.label}</span>
                    {!!badgeVal && <span className="sidebar-badge">{badgeVal}</span>}
                  </div>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-profile" onClick={() => { onNav("settings"); onClose?.(); }}>
            <Avatar name={coach.name} size="sm"/>
            <div style={{minWidth: 0, flex: 1}}>
              <div className="sidebar-profile-name" style={{whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{coach.name}</div>
              <div className="sidebar-profile-role">{coach.role}</div>
            </div>
          </div>
        </div>
      </aside>
    </Fragment>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
function AppHeader({ onMenuClick, onNav, active }) {
  const coach = currentCoachDisplay();
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    const h = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <header className="appheader">
      <Button variant="ghost" icon={<I.menu size={18}/>} onClick={onMenuClick}
        className="show-mobile" style={{display: "inline-flex"}}
        aria-label="Open menu" />
      <style>{`@media (min-width: 1024px) { .show-mobile { display: none !important; } }`}</style>

      <div className="appsearch">
        <span style={{position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--muted-foreground)"}}>
          <I.search size={16}/>
        </span>
        <input className="input" placeholder="Search children, prospects, appointments…"/>
      </div>

      <div style={{flex: 1}}/>

      <div ref={notifRef} style={{position: "relative"}}>
        <Button variant="ghost" icon={<I.bell size={18}/>} onClick={() => setNotifOpen(o => !o)} aria-label="Notifications"/>
        {notifOpen && (
          <div className="nfadein" style={{
            position: "absolute", right: 0, top: "calc(100% + 8px)",
            width: 360, background: "#fff", border: "1px solid var(--border)",
            borderRadius: 12, boxShadow: "var(--shadow-lg)", zIndex: 50, overflow: "hidden"
          }}>
            <div style={{padding: "12px 16px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between"}}>
              <div style={{fontWeight: 600, fontSize: 14}}>Notifications</div>

            </div>
            <div style={{padding: 24, textAlign: "center", color: "var(--muted-foreground)", fontSize: 13, lineHeight: 1.6}}>
              Notifications will appear here after an email or push notification provider is connected.
            </div>
          </div>
        )}
      </div>

      <button onClick={() => onNav?.("settings")}
        style={{display: "flex", alignItems: "center", gap: 8, background: "transparent", border: "none", padding: 4, borderRadius: 8, cursor: "pointer"}}
        aria-label="Account">
        <Avatar name={coach.name} size="sm"/>
        <span className="hide-md" style={{fontSize: 13, fontWeight: 500}}>{coach.name.split(" ").slice(-1)}</span>
      </button>
    </header>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
function AppShell({ children, active, onNav }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  return (
    <div className="app-root">
      <Sidebar active={active} onNav={onNav} open={drawerOpen} onClose={() => setDrawerOpen(false)}/>
      <div className="appmain">
        <AppHeader onMenuClick={() => setDrawerOpen(true)} onNav={onNav} active={active}/>
        <div className="appbody scroll-thin">{children}</div>
      </div>
    </div>
  );
}

Object.assign(window, { AppShell, Sidebar, AppHeader, NAV_GROUPS });
