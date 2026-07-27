"use client";

import { FormEvent, ReactNode, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Building2, CheckCircle2, Eye, EyeOff, LogOut, RotateCcw, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import { defaultDashboard, demoUsers, useAuth, UserRole } from "../state/AuthStore";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isReady } = useAuth();
  const location = useLocation();
  if (!isReady) return <div className="boot-screen"><b>LH AI Review Copilot</b><span>사용자 권한을 확인하고 있습니다.</span></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }}/>;
  return <>{children}</>;
}

export function RoleBasedRoute({ role, children }: { role: UserRole; children: ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace/>;
  if (user.role !== role) return <Navigate to="/unauthorized" replace/>;
  return <>{children}</>;
}

export function RoleBadge({ role }: { role: UserRole }) {
  return <span className={`role-badge ${role}`}>{role === "reviewer" ? "외부 검토자" : "LH 담당자"}</span>;
}

export function UserProfileMenu() {
  const { user, logout, loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  if (!user) return null;
  const demoMode = import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true";
  const signOut = () => { logout(); navigate("/login", { replace: true }); };
  const switchRole = () => {
    const next: UserRole = user.role === "reviewer" ? "lhManager" : "reviewer";
    loginAsDemo(next);
    navigate(defaultDashboard(next), { replace: true });
    setOpen(false);
  };
  return <div className="profile-menu">
    <button className="profile-trigger" onClick={() => setOpen(value => !value)} aria-expanded={open}>
      <span>{user.name.slice(0, 1)}</span><div><b>{user.name}</b><small>{user.organization}</small></div>
    </button>
    {open && <div className="profile-popover">
      <div className="profile-heading"><span>{user.name.slice(0, 1)}</span><div><b>{user.name}</b><small>{user.email}</small><RoleBadge role={user.role}/></div></div>
      {demoMode && <button className="demo-switch" onClick={switchRole}><RotateCcw size={14}/><span><b>DEMO 역할 전환</b><small>{user.role === "reviewer" ? "LH 담당자 화면으로" : "검토자 화면으로"}</small></span></button>}
      <button className="logout-button" onClick={signOut}><LogOut size={14}/>로그아웃</button>
    </div>}
  </div>;
}

export function LoginPage() {
  const { isAuthenticated, user, login, loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  if (isAuthenticated && user) return <Navigate to={defaultDashboard(user.role)} replace/>;
  const afterLogin = (role: UserRole) => {
    const requested = (location.state as { from?: string } | null)?.from;
    const allowed = requested?.startsWith(role === "reviewer" ? "/reviewer/" : "/manager/");
    navigate(allowed && requested ? requested : defaultDashboard(role), { replace: true });
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!login(identifier, password, remember)) return setError("계정 정보가 올바르지 않습니다. 데모 계정을 사용해보세요.");
    const role = Object.values(demoUsers).find(item => item.email.toLowerCase() === identifier.trim().toLowerCase() || item.id === identifier.trim().toLowerCase())?.role || "reviewer";
    afterLogin(role);
  };
  const demo = (role: UserRole) => { loginAsDemo(role); afterLogin(role); };
  return <main className="login-page">
    <section className="login-visual">
      <div className="login-brand"><span>LH</span><div><b>AI REVIEW COPILOT</b><small>DESIGN INTELLIGENCE</small></div></div>
      <div className="bim-login-scene"><div className="bim-grid"/><div className="bim-structure"><i/><i/><i/><i/></div><div className="lens-orbit"><span>램프 종점</span><i/><i/><i/></div></div>
      <div className="visual-copy"><small>CONTEXT LENS</small><h1>설계의 맥락을<br/>판단 가능한 근거로.</h1><p>지하주차장 BIM 공간에서 검토 지점과 법령, 유사사례, 전문가 판단을 하나의 흐름으로 연결합니다.</p><div><span><CheckCircle2 size={14}/>354개 검토 근거 연결</span><span><ShieldCheck size={14}/>역할별 안전한 업무 흐름</span></div></div>
    </section>
    <section className="login-panel">
      <div className="login-box">
        <div className="mobile-brand"><span>LH</span><b>AI Review Copilot</b></div>
        <small className="login-eyebrow">WELCOME BACK</small><h2>LH AI Review Copilot</h2><p>설계검토 경험을 다음 프로젝트의 조직지식으로 연결합니다.</p>
        <form onSubmit={submit}>
          <label>사번 또는 이메일<div className="login-input"><UserRound size={16}/><input value={identifier} onChange={e => setIdentifier(e.target.value)} placeholder="reviewer@demo.lh.kr" autoComplete="username"/></div></label>
          <label>비밀번호<div className="login-input"><ShieldCheck size={16}/><input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="비밀번호 입력" autoComplete="current-password"/><button type="button" onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={15}/> : <Eye size={15}/>}</button></div></label>
          <label className="remember"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}/>로그인 상태 유지</label>
          {error && <p className="login-error">{error}</p>}
          <button className="login-submit">로그인<ArrowRight size={17}/></button>
        </form>
        <div className="demo-divider"><span>프로토타입 데모 계정</span></div>
        <div className="demo-logins">
          <button onClick={() => demo("reviewer")}><UsersRound size={19}/><span><b>외부 검토자로 시작</b><small>김검토 · 외부 설계검토위원</small></span><ArrowRight size={15}/></button>
          <button onClick={() => demo("lhManager")}><Building2 size={19}/><span><b>LH 담당자로 시작</b><small>이담당 · LH 설계관리팀</small></span><ArrowRight size={15}/></button>
        </div>
        <footer>데모 비밀번호: <b>demo1234</b> · 실제 인증 서버는 연결되지 않은 프로토타입입니다.</footer>
      </div>
    </section>
  </main>;
}

export function UnauthorizedPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  return <main className="message-page"><div><ShieldCheck/><small>ACCESS CONTROL</small><h2>접근 권한이 없습니다</h2><p>현재 계정은 이 업무 화면을 사용할 수 없습니다.</p><button onClick={() => navigate(user ? defaultDashboard(user.role) : "/login")}>내 대시보드로 돌아가기</button></div></main>;
}

export function NotFoundPage() {
  const { user } = useAuth();
  return <main className="message-page"><div><small>404</small><h2>페이지를 찾을 수 없습니다</h2><p>주소가 변경되었거나 존재하지 않는 화면입니다.</p><button onClick={() => location.hash = `#${user ? defaultDashboard(user.role) : "/login"}`}>시작 화면으로</button></div></main>;
}

