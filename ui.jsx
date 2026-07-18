// ui.jsx — Niroggi shared UI primitives. Composes shadcn classes + brand styles.
// Components exposed to window for cross-file access (Babel scope isolation).

const { useState, useEffect, useRef, useMemo, useCallback, createContext, useContext, Fragment } = React;

/* ────────────────────────────────────────────────────────────────────────── */
/* Button                                                                    */
/* ────────────────────────────────────────────────────────────────────────── */
function Button({
  variant = "primary", size = "md", icon, iconRight, children, className = "",
  disabled, onClick, type = "button", ...rest
}) {
  const variantClass = {
    primary:     "btn",                       // brand purple (default in niroggi.css)
    secondary:   "btn btn--secondary",
    outline:     "btn btn--outline",
    ghost:       "btn btn--ghost",
    destructive: "btn btn--destructive",
    link:        "btn btn--link",
  }[variant];
  const sizeClass = size === "sm" ? "btn--sm" : size === "lg" ? "btn--lg" : "";
  const iconOnly = !children && (icon || iconRight) ? "btn--icon" : "";
  return (
    <button type={type} disabled={disabled} onClick={onClick}
      className={`${variantClass} ${sizeClass} ${iconOnly} ${className}`} {...rest}>
      {icon}
      {children}
      {iconRight}
    </button>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Input + Label + Helper                                                    */
/* ────────────────────────────────────────────────────────────────────────── */
function Field({ label, hint, error, required, children, className = "" }) {
  return (
    <div className={`field ${className}`}>
      {label && (
        <label className="lbl" style={{marginBottom: 6, display: "flex", alignItems: "center", gap: 4}}>
          {label}
          {required && <span style={{color: "var(--danger)"}}>*</span>}
        </label>
      )}
      {children}
      {error && (
        <div style={{fontSize: 12, color: "var(--danger)", marginTop: 6, display: "flex", alignItems: "center", gap: 4}}>
          <I.alertCircle size={12} />{error}
        </div>
      )}
      {!error && hint && <div style={{fontSize: 12, color: "var(--muted-foreground)", marginTop: 6}}>{hint}</div>}
    </div>
  );
}

function Input({ icon, error, className = "", ...rest }) {
  if (icon) {
    return (
      <div style={{position: "relative"}}>
        <span style={{position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--muted-foreground)", display: "inline-flex"}}>{icon}</span>
        <input className={`input ${className}`} aria-invalid={!!error || undefined}
               style={{paddingLeft: 36}} {...rest} />
      </div>
    );
  }
  return <input className={`input ${className}`} aria-invalid={!!error || undefined} {...rest} />;
}

function Textarea({ className = "", rows = 4, error, ...rest }) {
  return <textarea rows={rows} className={`input ${className}`}
                   aria-invalid={!!error || undefined}
                   style={{height: "auto", padding: "10px 12px", resize: "vertical", lineHeight: 1.5}} {...rest} />;
}

function Select({ children, className = "", error, ...rest }) {
  return (
    <div style={{position: "relative"}}>
      <select className={`input ${className}`} aria-invalid={!!error || undefined}
              style={{appearance: "none", paddingRight: 36, cursor: "pointer"}} {...rest}>
        {children}
      </select>
      <span style={{position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "var(--muted-foreground)"}}>
        <I.chevronDown size={16} />
      </span>
    </div>
  );
}

function Checkbox({ checked, onChange, label, id }) {
  const _id = id || useMemo(() => `cb-${Math.random().toString(36).slice(2,8)}`, []);
  return (
    <label htmlFor={_id} style={{display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", userSelect: "none"}}>
      <span style={{
        width: 16, height: 16, borderRadius: 4,
        border: `1.5px solid ${checked ? "var(--brand-purple)" : "var(--input)"}`,
        background: checked ? "var(--brand-purple)" : "transparent",
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        color: "#fff", transition: "all .15s"
      }}>
        {checked && <I.check size={11} />}
      </span>
      <input id={_id} type="checkbox" checked={checked} onChange={e => onChange?.(e.target.checked)} style={{position:"absolute", opacity:0, pointerEvents:"none"}} />
      {label && <span style={{fontSize: 14}}>{label}</span>}
    </label>
  );
}

function Radio({ checked, onChange, label, name, value }) {
  return (
    <label style={{display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", userSelect: "none"}}>
      <span style={{
        width: 16, height: 16, borderRadius: "50%",
        border: `1.5px solid ${checked ? "var(--brand-purple)" : "var(--input)"}`,
        background: checked ? "var(--brand-purple)" : "transparent",
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        transition: "all .15s"
      }}>
        {checked && <span style={{width: 6, height: 6, borderRadius: "50%", background: "#fff"}}/>}
      </span>
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange?.(value)} style={{position:"absolute", opacity:0, pointerEvents:"none"}}/>
      {label && <span style={{fontSize: 14}}>{label}</span>}
    </label>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button type="button" onClick={() => onChange?.(!checked)} aria-pressed={checked}
      style={{
        width: 36, height: 20, borderRadius: 9999,
        background: checked ? "var(--brand-purple)" : "#D8D2E3",
        border: "none", padding: 0, position: "relative", cursor: "pointer", transition: "background .15s"
      }}>
      <span style={{
        position: "absolute", top: 2, left: checked ? 18 : 2,
        width: 16, height: 16, borderRadius: "50%", background: "#fff",
        boxShadow: "0 1px 2px rgba(0,0,0,0.2)", transition: "left .15s"
      }}/>
    </button>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Card                                                                      */
/* ────────────────────────────────────────────────────────────────────────── */
function Card({ children, className = "", padding = 24, style, ...rest }) {
  return <div className={`ncard ${className}`} style={{padding, ...style}} {...rest}>{children}</div>;
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Badge                                                                     */
/* ────────────────────────────────────────────────────────────────────────── */
function Badge({ tone = "neutral", icon, dot, children, className = "" }) {
  return (
    <span className={`nbadge nbadge-${tone} ${className}`}>
      {dot && <span className="dot" />}
      {icon}
      {children}
    </span>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Avatar (initials)                                                         */
/* ────────────────────────────────────────────────────────────────────────── */
function Avatar({ name = "", size = "md", colorFromName = true, src }) {
  const initials = useMemo(() => {
    const parts = name.trim().split(/\s+/);
    return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "?";
  }, [name]);

  // Stable color picker from name hash
  const PALETTES = [
    {bg: "#EDDBF7", fg: "#7A00D8", bd: "#E2CFF0"},
    {bg: "#DCE9FB", fg: "#2C5BAF", bd: "#C2D6F2"},
    {bg: "#D7F0E1", fg: "#15803D", bd: "#BFE3D0"},
    {bg: "#FCE6CC", fg: "#B25E09", bd: "#F5D6AC"},
    {bg: "#F5D2D2", fg: "#B42318", bd: "#EFBABA"},
    {bg: "#E0D7F7", fg: "#5436A8", bd: "#CCC0EE"},
  ];
  let pal = PALETTES[0];
  if (colorFromName) {
    let h = 0; for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    pal = PALETTES[h % PALETTES.length];
  }
  const cls = size === "sm" ? "navatar navatar--sm" : size === "lg" ? "navatar navatar--lg" : size === "xl" ? "navatar navatar--xl" : "navatar";
  return (
    <span className={cls} style={{background: pal.bg, color: pal.fg, borderColor: pal.bd}}>
      {src ? <img src={src} alt={name} style={{width:"100%",height:"100%",objectFit:"cover",borderRadius:"inherit"}}/> : initials}
    </span>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Modal                                                                     */
/* ────────────────────────────────────────────────────────────────────────── */
function Modal({ open, onClose, title, description, children, footer, width = 520 }) {
  useEffect(() => {
    if (!open) return;
    const h = (e) => { if (e.key === "Escape") onClose?.(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(31, 27, 46, 0.5)",
      backdropFilter: "blur(2px)", zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 16
    }} onClick={onClose}>
      <div className="nfadein" onClick={e => e.stopPropagation()}
           style={{
             background: "var(--card)", borderRadius: 16, width: "100%", maxWidth: width,
             maxHeight: "90vh", overflow: "auto", boxShadow: "var(--shadow-xl)",
             border: "1px solid var(--border)"
           }}>
        <div style={{padding: "20px 24px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16}}>
          <div>
            <h3 style={{fontSize: 18, fontWeight: 700}}>{title}</h3>
            {description && <p style={{fontSize: 14, color: "var(--muted-foreground)", marginTop: 4}}>{description}</p>}
          </div>
          <Button variant="ghost" size="sm" icon={<I.x size={16}/>} onClick={onClose} aria-label="Close"/>
        </div>
        <div style={{padding: 24}}>{children}</div>
        {footer && <div style={{padding: "16px 24px", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "flex-end", gap: 8, background: "var(--muted)"}}>{footer}</div>}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Tabs                                                                      */
/* ────────────────────────────────────────────────────────────────────────── */
function Tabs({ value, onChange, tabs, variant = "pill" }) {
  if (variant === "underline") {
    return (
      <div style={{display: "flex", gap: 24, borderBottom: "1px solid var(--border)", overflowX: "auto"}}>
        {tabs.map(t => {
          const active = value === t.value;
          return (
            <button key={t.value} onClick={() => onChange?.(t.value)}
              style={{
                padding: "10px 0", background: "transparent", border: "none", cursor: "pointer",
                fontSize: 14, fontWeight: 500,
                color: active ? "var(--brand-purple)" : "var(--muted-foreground)",
                borderBottom: `2px solid ${active ? "var(--brand-purple)" : "transparent"}`,
                marginBottom: -1, display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap"
              }}>
              {t.label}
              {t.count !== undefined && (
                <span style={{
                  background: active ? "var(--brand-purple-soft)" : "var(--muted)",
                  color: active ? "var(--brand-purple)" : "var(--muted-foreground)",
                  fontSize: 11, fontWeight: 600, padding: "1px 6px", borderRadius: 9999
                }}>{t.count}</span>
              )}
            </button>
          );
        })}
      </div>
    );
  }
  // pill
  return (
    <div className="tabs-list" style={{height: 36}}>
      {tabs.map(t => (
        <button key={t.value} onClick={() => onChange?.(t.value)}
          className={`tabs-trigger ${value === t.value ? "active" : ""}`}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Stepper                                                                   */
/* ────────────────────────────────────────────────────────────────────────── */
function Stepper({ steps, current }) {
  return (
    <div className="stepper" style={{display: "flex", alignItems: "stretch", gap: 0}}>
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={i} style={{flex: 1, display: "flex", alignItems: "center", gap: 12, minWidth: 0}}>
            <div style={{display: "flex", alignItems: "center", gap: 12, minWidth: 0}}>
              <div style={{
                width: 32, height: 32, borderRadius: "50%",
                background: done ? "var(--brand-purple)" : active ? "#fff" : "var(--muted)",
                color: done ? "#fff" : active ? "var(--brand-purple)" : "var(--muted-foreground)",
                border: `2px solid ${active || done ? "var(--brand-purple)" : "transparent"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 13, fontWeight: 600, flexShrink: 0
              }}>
                {done ? <I.check size={14}/> : i + 1}
              </div>
              <div style={{minWidth: 0}}>
                <div style={{fontSize: 11, fontWeight: 600, color: "var(--muted-foreground)", textTransform: "uppercase", letterSpacing: ".06em"}}>Step {i+1}</div>
                <div style={{fontSize: 13, fontWeight: 600, color: active || done ? "var(--foreground)" : "var(--muted-foreground)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"}}>{s}</div>
              </div>
            </div>
            {i < steps.length - 1 && (
              <div style={{flex: 1, height: 2, background: done ? "var(--brand-purple)" : "var(--border)", margin: "0 12px", minWidth: 20}}/>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Progress bar                                                              */
/* ────────────────────────────────────────────────────────────────────────── */
function Progress({ value = 0, max = 100, tone = "purple", height = 6 }) {
  const colors = {
    purple: "var(--brand-purple)",
    success: "var(--success)",
    warning: "var(--warning)",
    danger: "var(--danger)",
  };
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div style={{width: "100%", height, background: "#EFEAF6", borderRadius: 9999, overflow: "hidden"}}>
      <span style={{display: "block", height: "100%", width: `${pct}%`, background: colors[tone] || colors.purple, borderRadius: "inherit", transition: "width .3s"}}/>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Toast                                                                     */
/* ────────────────────────────────────────────────────────────────────────── */
const ToastCtx = createContext(null);
function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((toast) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(t => [...t, { id, ...toast }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), toast.duration || 4000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div style={{position: "fixed", bottom: 20, right: 20, zIndex: 9999, display: "flex", flexDirection: "column", gap: 8, maxWidth: 380}}>
        {toasts.map(t => {
          const icons = { success: <I.checkCircle size={18}/>, error: <I.alertCircle size={18}/>, warning: <I.alertTri size={18}/>, info: <I.info size={18}/> };
          const colors = { success: "var(--success)", error: "var(--danger)", warning: "var(--warning)", info: "var(--info)" };
          const tone = t.tone || "info";
          return (
            <div key={t.id} className="nfadein" style={{
              background: "#fff", border: "1px solid var(--border)", borderRadius: 12,
              padding: 14, boxShadow: "var(--shadow-lg)",
              display: "flex", alignItems: "flex-start", gap: 12
            }}>
              <span style={{color: colors[tone]}}>{icons[tone]}</span>
              <div style={{flex: 1, minWidth: 0}}>
                <div style={{fontSize: 14, fontWeight: 600}}>{t.title}</div>
                {t.message && <div style={{fontSize: 13, color: "var(--muted-foreground)", marginTop: 2}}>{t.message}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}
function useToast() { return useContext(ToastCtx); }

/* ────────────────────────────────────────────────────────────────────────── */
/* Empty state                                                               */
/* ────────────────────────────────────────────────────────────────────────── */
function EmptyState({ icon, title, description, action }) {
  return (
    <div style={{textAlign: "center", padding: "48px 24px"}}>
      {icon && <div style={{
        width: 56, height: 56, borderRadius: "50%", background: "var(--brand-purple-soft)",
        color: "var(--brand-purple)", display: "inline-flex", alignItems: "center", justifyContent: "center",
        marginBottom: 16
      }}>{icon}</div>}
      <div style={{fontSize: 16, fontWeight: 600, marginBottom: 4}}>{title}</div>
      {description && <div style={{fontSize: 14, color: "var(--muted-foreground)", maxWidth: 400, margin: "0 auto"}}>{description}</div>}
      {action && <div style={{marginTop: 16}}>{action}</div>}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Status badge mapping for the workflow stages                              */
/* ────────────────────────────────────────────────────────────────────────── */
const STAGE_META = {
  "Prospect":              { tone: "neutral", label: "Prospect" },
  "Onboarding":            { tone: "info",    label: "Onboarding" },
  "Caregiver Interview":   { tone: "purple",  label: "Caregiver Interview" },
  "Child Interview":       { tone: "purple",  label: "Child Interview" },
  "Hypothesis":            { tone: "purple",  label: "Hypothesis" },
  "Treatment Plan":        { tone: "deep",    label: "Treatment Plan" },
  "Active Care":           { tone: "success", label: "Active Care" },
  "Needs Attention":       { tone: "warning", label: "Needs Attention" },
  "Paused":                { tone: "neutral", label: "Paused" },
};
function StageBadge({ stage }) {
  const m = STAGE_META[stage] || { tone: "neutral", label: stage };
  return <Badge tone={m.tone} dot>{m.label}</Badge>;
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Page chrome — title + breadcrumbs                                         */
/* ────────────────────────────────────────────────────────────────────────── */
function PageHeader({ title, breadcrumbs, description, actions }) {
  return (
    <div style={{marginBottom: 24}}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <div style={{display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--muted-foreground)", marginBottom: 8}}>
          {breadcrumbs.map((b, i) => (
            <Fragment key={i}>
              {i > 0 && <I.chevronRight size={12}/>}
              <span style={{color: i === breadcrumbs.length - 1 ? "var(--foreground)" : undefined, fontWeight: i === breadcrumbs.length - 1 ? 500 : 400}}>{b}</span>
            </Fragment>
          ))}
        </div>
      )}
      <div style={{display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap"}}>
        <div>
          <h1 className="page-title">{title}</h1>
          {description && <p className="page-sub">{description}</p>}
        </div>
        {actions && <div style={{display: "flex", gap: 8, flexWrap: "wrap"}}>{actions}</div>}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Skeleton                                                                  */
/* ────────────────────────────────────────────────────────────────────────── */
function Skeleton({ width = "100%", height = 12, radius = 6 }) {
  return <span style={{
    display: "inline-block", width, height, borderRadius: radius,
    background: "linear-gradient(90deg, #F1ECF7 0%, #E6DFF0 50%, #F1ECF7 100%)",
    backgroundSize: "200% 100%", animation: "nshimmer 1.5s linear infinite"
  }}/>;
}
const _skelStyle = document.createElement("style");
_skelStyle.textContent = "@keyframes nshimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }";
document.head.appendChild(_skelStyle);

/* Expose */
Object.assign(window, {
  Button, Input, Textarea, Select, Field, Checkbox, Radio, Toggle,
  Card, Badge, Avatar, Modal, Tabs, Stepper, Progress,
  ToastProvider, useToast, EmptyState, StageBadge, PageHeader, Skeleton,
  STAGE_META, Fragment, useState, useEffect, useRef, useMemo, useCallback,
  createContext, useContext,
});
