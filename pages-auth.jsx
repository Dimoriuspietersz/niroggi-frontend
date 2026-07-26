// pages-auth.jsx — Login, forgot password, and reset password page.

function LoginPage({ onLogin }) {
  const resetToken = new URLSearchParams(window.location.search).get("resetToken");
  const [email, setEmail] = useState("coach@niroggi.com");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [registerForm, setRegisterForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
  });
  const [registerErrors, setRegisterErrors] = useState({});
  const [registerError, setRegisterError] = useState("");
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setAuthError(null);
    const errs = {};
    if (!email.trim()) errs.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(email)) errs.email = "Enter a valid email address";
    if (!password) errs.password = "Password is required";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    try {
      setSubmitting(true);
      const auth = await window.NiroggiApi.login(email.trim(), password);
      localStorage.setItem("niroggi_token", auth.token);
      onLogin?.(auth);
    } catch (error) {
      setAuthError(error.message || "The email or password you entered is incorrect.");
    } finally {
      setSubmitting(false);
    }
  };

  const sendResetLink = async () => {

    if(!email.trim()) {
        setMessage("Email is required");
        return;
    }

    if(!/^\S+@\S+\.\S+$/.test(email)){
        setMessage("Enter a valid email address");
        return;
    }

    try {
      setSubmitting(true);
      const msg = await window.NiroggiApi.forgotPassword(email.trim());
      setMessage(msg);
    } catch (e) {
      setMessage(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setAuthError(null);
    if (!newPassword || newPassword.length < 8) {
      setAuthError("Password must contain at least 8 characters.");
      return;
    }
    try {
      setSubmitting(true);
      const msg = await window.NiroggiApi.resetPassword(resetToken, newPassword);
      setMessage(msg + " You can sign in now.");
      window.history.replaceState({}, document.title, window.location.pathname);
      setTimeout(() => window.location.reload(), 900);
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const openRegister = () => {
    setAuthError(null);
    setMessage("");
    setRegisterError("");
    setRegisterErrors({});
    setRegisterOpen(true);
  };

  const closeRegister = () => {
    if (submitting) return;
    setRegisterOpen(false);
    setRegisterError("");
    setRegisterErrors({});
    setShowRegisterPassword(false);
    setShowConfirmPassword(false);
  };

  const updateRegisterField = (field, value) => {

    setRegisterForm(current => ({
        ...current,
        [field]: value
    }));

    setRegisterErrors(current => ({
        ...current,
        [field]: ""
    }));

    setRegisterError("");

};
  const validateEmail = (email) => {

  const emailPattern =
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  return emailPattern.test(email);

};

  const registerCoach = async (e) => {
    e.preventDefault();
    setRegisterError("");
    setMessage("");

    const firstName = registerForm.firstName.trim();
    const lastName = registerForm.lastName.trim();
    const registerEmail = registerForm.email.trim().toLowerCase();
    const phoneNumber = registerForm.phoneNumber.trim();
    const errs = {};

    const nameRegex = /^[A-Za-z\s]+$/;

const passwordRegex =
/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

    if (!firstName) {
    errs.firstName = "First name is required";
}
else if (!nameRegex.test(firstName)) {
    errs.firstName = "Only letters are allowed";
}
    if (!lastName) {
    errs.lastName = "Last name is required";
}
else if (!nameRegex.test(lastName)) {
    errs.lastName = "Only letters are allowed";
}
    if (!registerEmail) {

    errs.email = "Email is required";

} else if (!validateEmail(registerEmail)) {

    errs.email = "Enter a valid email address";

} else if (registerEmail.length > 100) {

    errs.email = "Email address is too long";

} else if (registerEmail.includes(" ")) {

    errs.email = "Email cannot contain spaces";

}
    if (phoneNumber && !/^[0-9+()\-\s]{7,20}$/.test(phoneNumber)) errs.phoneNumber = "Enter a valid phone number";
    if (!registerForm.password) {

    errs.password = "Password is required";

} else if (registerForm.password.length < 8) {

    errs.password = "Password must contain at least 8 characters";

} else if (!/[A-Z]/.test(registerForm.password)) {

    errs.password = "Password must contain at least one uppercase letter";

} else if (!/[a-z]/.test(registerForm.password)) {

    errs.password = "Password must contain at least one lowercase letter";

} else if (!/[0-9]/.test(registerForm.password)) {

    errs.password = "Password must contain at least one number";

} else if (!/[!@#$%^&*]/.test(registerForm.password)) {

    errs.password = "Password must contain at least one special character";

}
    if (!registerForm.confirmPassword) errs.confirmPassword = "Confirm your password";
    else if (registerForm.confirmPassword !== registerForm.password) errs.confirmPassword = "Passwords do not match";

    setRegisterErrors(errs);
    if (Object.keys(errs).length) return;

    try {
      setSubmitting(true);
      const result = await window.NiroggiApi.register({
        firstName,
        lastName,
        email: registerEmail,
        password: registerForm.password,
        phoneNumber: phoneNumber || null,
      });

      setEmail(registerEmail);
      setPassword("");
      setRegisterForm({
        firstName: "",
        lastName: "",
        email: "",
        phoneNumber: "",
        password: "",
        confirmPassword: "",
      });
      setRegisterOpen(false);
      setRegisterErrors({});
      setRegisterError("");
      setShowRegisterPassword(false);
      setShowConfirmPassword(false);
      setMessage(
  `${result?.message || result || "Account created successfully"}. Sign in with your new account.`
);
    } catch (error) {
      setRegisterError(error.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{minHeight:"100dvh",display:"grid",gridTemplateColumns:"minmax(0,1fr) minmax(0,1fr)",background:"#fff"}} className="login-page">
      <style>{`@media (max-width:900px){.login-page{grid-template-columns:1fr!important}.login-art{display:none!important}}`}</style>
      <div style={{display:"flex",flexDirection:"column",padding:"32px 40px",minHeight:"100dvh"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <img src={window.__resources?.logo || "assets/niroggi-logo.png"} alt="Niroggi" style={{height:32}}/>
        </div>
        <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <div style={{width:"100%",maxWidth:390}}>
            <Badge tone="purple" icon={<I.shield size={12}/>}>Coach Portal</Badge>
            <h1 style={{fontSize:28,fontWeight:700,marginTop:12,letterSpacing:"-0.02em"}}>{resetToken ? "Reset password" : "Welcome back"}</h1>
            <p style={{color:"var(--muted-foreground)",marginTop:6,marginBottom:28}}>{resetToken ? "Enter a new secure password for your Niroggi account." : "Sign in to manage children, plans, schedules, messages and recordings."}</p>

            {authError && <div className="alert alert--destructive nfadein" style={{marginBottom:16}}><I.alertCircle size={16}/><div>{authError}</div></div>}
            {message && <div className="alert nfadein" style={{marginBottom:16}}><I.check size={16}/><div>{message}</div></div>}

            {resetToken ? (
              <form onSubmit={resetPassword} style={{display:"grid",gap:16}}>
                <Field label="New password" required>
                  <Input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} placeholder="Minimum 8 characters" />
                </Field>
                <Button type="submit" size="lg" disabled={submitting} style={{width:"100%"}}>{submitting ? "Updating…" : "Reset password"}</Button>
              </form>
            ) : (
              <form onSubmit={submit} style={{display:"grid",gap:16}}>
                <Field label="Work email" required error={errors.email}>
                  <Input icon={<I.mail size={16}/>} value={email} onChange={e=>setEmail(e.target.value)} placeholder="coach@niroggi.com" />
                </Field>
                <Field label="Password" required error={errors.password}>
                  <div style={{position:"relative"}}>
                    <Input icon={<I.lock size={16}/>} type={showPwd?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Coach@123" />
                    <button type="button" onClick={()=>setShowPwd(s=>!s)} style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",background:"transparent",border:"none",cursor:"pointer",padding:8,color:"var(--muted-foreground)"}}>{showPwd ? <I.eyeOff size={16}/> : <I.eye size={16}/>}</button>
                  </div>
                </Field>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                  <Checkbox checked={true} onChange={()=>{}} label="Remember me"/>
                  <a href="#" onClick={e=>{e.preventDefault();setForgotOpen(true);}} style={{fontSize:13,color:"var(--brand-purple)",fontWeight:500}}>Forgot password?</a>
                </div>
                <Button type="submit" size="lg" disabled={submitting} style={{width:"100%"}} icon={submitting?null:<I.logIn size={16}/>}>{submitting ? "Signing in…" : "Sign in"}</Button>
                <div style={{fontSize:13,color:"var(--muted-foreground)",textAlign:"center"}}>
                  New coach?{" "}
                  <button
                    type="button"
                    onClick={openRegister}
                    style={{border:"none",background:"transparent",padding:0,color:"var(--brand-purple)",fontWeight:700,cursor:"pointer"}}
                  >
                    Register account
                  </button>
                </div>
                <div style={{fontSize:12,color:"var(--muted-foreground)",textAlign:"center"}}>Demo login: coach@niroggi.com / Coach@123</div>
              </form>
            )}
          </div>
        </div>
      </div>

      <div className="login-art" style={{
        background: "linear-gradient(155deg, #331958 0%, #5436A8 60%, #7A00D8 100%)",
        position: "relative", overflow: "hidden", padding: 48,
        display: "flex", flexDirection: "column", justifyContent: "flex-end",
        color: "#fff"
      }}>
        <div style={{position:"absolute",top:-120,right:-120,width:360,height:360,borderRadius:"50%",background:"rgba(255,255,255,0.06)"}}/>
        <div style={{position:"absolute",top:100,right:-60,width:200,height:200,borderRadius:"50%",background:"rgba(255,255,255,0.05)"}}/>
        <div style={{position:"absolute",bottom:-80,left:-80,width:280,height:280,borderRadius:"50%",background:"rgba(255,255,255,0.04)"}}/>

        <div style={{position:"absolute",top:"16%",left:"12%",right:"28%",background:"rgba(255,255,255,0.08)",backdropFilter:"blur(8px)",border:"1px solid rgba(255,255,255,0.18)",borderRadius:14,padding:16,display:"flex",alignItems:"center",gap:12}}>
          <span style={{width:40,height:40,borderRadius:"50%",background:"rgba(255,255,255,0.15)",display:"inline-flex",alignItems:"center",justifyContent:"center"}}><I.users size={18}/></span>
          <div style={{minWidth:0}}>
            <div style={{fontSize:12,opacity:.75}}>Secure coach access</div>
            <div style={{fontSize:20,fontWeight:700}}>Role-based <span style={{fontSize:12,opacity:.7,fontWeight:500}}>portal</span></div>
          </div>
        </div>

        <div style={{position:"absolute",top:"33%",right:"8%",left:"30%",background:"rgba(255,255,255,0.1)",backdropFilter:"blur(8px)",border:"1px solid rgba(255,255,255,0.22)",borderRadius:14,padding:16}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
            <span style={{width:8,height:8,borderRadius:"50%",background:"#7BE6A6"}}/>
            <div style={{fontSize:12,fontWeight:600}}>Complete care workflow</div>
          </div>
          <div style={{display:"flex",gap:4}}>
            {[72,84,45,92,68,78,88].map((v,i)=><div key={i} style={{flex:1,height:36,background:"rgba(255,255,255,0.15)",borderRadius:4,display:"flex",alignItems:"flex-end"}}><div style={{width:"100%",height:`${v}%`,background:"rgba(255,255,255,0.7)",borderRadius:4}}/></div>)}
          </div>
        </div>

        <div style={{position:"absolute",top:"54%",left:"8%",right:"44%",background:"rgba(255,255,255,0.1)",backdropFilter:"blur(8px)",border:"1px solid rgba(255,255,255,0.22)",borderRadius:14,padding:14,display:"flex",alignItems:"center",gap:10}}>
          <span style={{width:32,height:32,borderRadius:"50%",background:"rgba(255,255,255,0.18)",display:"inline-flex",alignItems:"center",justifyContent:"center"}}><I.shield size={15}/></span>
          <div style={{minWidth:0,flex:1}}>
            <div style={{fontSize:11,opacity:.75}}>Protected backend</div>
            <div style={{fontSize:13,fontWeight:600}}>JWT + BCrypt security</div>
          </div>
        </div>

        <div style={{position:"relative",zIndex:1,maxWidth:480}}>
          <div style={{fontSize:36,fontWeight:700,lineHeight:1.15,letterSpacing:"-0.02em"}}>Care that scales without losing the human in the loop.</div>
          <div style={{marginTop:24,display:"flex",alignItems:"center",gap:12}}>
            <div style={{width:40,height:40,borderRadius:"50%",background:"rgba(255,255,255,0.2)",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700}}>NK</div>
            <div>
              <div style={{fontSize:14,fontWeight:600}}>Niroggi Coach</div>
              <div style={{fontSize:12,opacity:.75}}>Coach Web Application</div>
            </div>
          </div>
        </div>
      </div>

      <Modal open={forgotOpen} onClose={()=>setForgotOpen(false)} title="Forgot password" description="Enter the coach email address. A reset link will be sent if the account exists.">
        <Field label="Work email" required>
          <Input value={email} onChange={e=>setEmail(e.target.value)} />
        </Field>
        {message && <div className="alert" style={{marginTop:12}}>{message}</div>}
        <div style={{display:"flex",justifyContent:"flex-end",gap:8,marginTop:16}}>
          <Button variant="outline" onClick={()=>setForgotOpen(false)}>Close</Button>
          <Button disabled={submitting} onClick={sendResetLink}>{submitting ? "Sending…" : "Send reset link"}</Button>
        </div>
      </Modal>

      <Modal
        open={registerOpen}
        onClose={closeRegister}
        title="Register coach account"
        description="Create a coach account, then sign in to the Niroggi Coach Portal."
        width={620}
      >
        <form onSubmit={registerCoach} style={{display:"grid",gap:16}}>
          {registerError && (
            <div className="alert alert--destructive nfadein">
              <I.alertCircle size={16}/><div>{registerError}</div>
            </div>
          )}

          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12}}>
            <Field label="First name" required error={registerErrors.firstName}>
              <Input
                value={registerForm.firstName}
                onChange={e=>updateRegisterField("firstName", e.target.value)}
                placeholder="Amina"
                autoComplete="given-name"
                maxLength={80}
                error={registerErrors.firstName}
              />
            </Field>
            <Field label="Last name" required error={registerErrors.lastName}>
              <Input
                value={registerForm.lastName}
                onChange={e=>updateRegisterField("lastName", e.target.value)}
                placeholder="Silva"
                autoComplete="family-name"
                maxLength={80}
                error={registerErrors.lastName}
              />
            </Field>
          </div>

          <Field label="Work email" required error={registerErrors.email}>
            <Input
              icon={<I.mail size={16}/>}
              type="email"
              value={registerForm.email}
              onChange={e=>updateRegisterField("email", e.target.value)}
              placeholder="amina@niroggi.com"
              autoComplete="email"
              error={registerErrors.email}
            />
          </Field>

          <Field label="Phone number" hint="Optional" error={registerErrors.phoneNumber}>
            <Input
              icon={<I.phone size={16}/>}
              type="tel"
              value={registerForm.phoneNumber}
              onChange={e=>updateRegisterField("phoneNumber", e.target.value)}
              placeholder="+94770001122"
              autoComplete="tel"
              maxLength={20}
              error={registerErrors.phoneNumber}
            />
          </Field>

          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12}}>
            <Field label="Password" required hint="Minimum 8 characters" error={registerErrors.password}>
              <div style={{position:"relative"}}>
                <Input
                  icon={<I.lock size={16}/>}
                  type={showRegisterPassword ? "text" : "password"}
                  value={registerForm.password}
                  onChange={e=>updateRegisterField("password", e.target.value)}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  error={registerErrors.password}
                />
                <button type="button" onClick={()=>setShowRegisterPassword(value=>!value)} aria-label={showRegisterPassword ? "Hide password" : "Show password"} style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",background:"transparent",border:"none",cursor:"pointer",padding:8,color:"var(--muted-foreground)"}}>
                  {showRegisterPassword ? <I.eyeOff size={16}/> : <I.eye size={16}/>} 
                </button>
              </div>
            </Field>

            <Field label="Confirm password" required error={registerErrors.confirmPassword}>
              <div style={{position:"relative"}}>
                <Input
                  icon={<I.lock size={16}/>}
                  type={showConfirmPassword ? "text" : "password"}
                  value={registerForm.confirmPassword}
                  onChange={e=>updateRegisterField("confirmPassword", e.target.value)}
                  placeholder="Repeat password"
                  autoComplete="new-password"
                  error={registerErrors.confirmPassword}
                />
                <button type="button" onClick={()=>setShowConfirmPassword(value=>!value)} aria-label={showConfirmPassword ? "Hide password" : "Show password"} style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",background:"transparent",border:"none",cursor:"pointer",padding:8,color:"var(--muted-foreground)"}}>
                  {showConfirmPassword ? <I.eyeOff size={16}/> : <I.eye size={16}/>} 
                </button>
              </div>
            </Field>
          </div>

          <div style={{fontSize:12,color:"var(--muted-foreground)",lineHeight:1.5}}>
            This creates an active coach account. Use a unique email address that is not already registered.
          </div>

          <div style={{display:"flex",justifyContent:"flex-end",gap:8,marginTop:4}}>
            <Button type="button" variant="outline" disabled={submitting} onClick={closeRegister}>Cancel</Button>
            <Button type="submit" disabled={submitting} icon={submitting ? null : <I.userPlus size={16}/>}>{submitting ? "Creating account…" : "Register account"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

Object.assign(window, { LoginPage });
