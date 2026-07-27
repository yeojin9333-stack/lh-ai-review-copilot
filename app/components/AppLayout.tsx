"use client";

import { NavLink, Outlet } from "react-router-dom";
import { Bell, CheckCircle2, ClipboardCheck, FileSearch, Gauge, Library, MessageSquareText, ScanSearch, Send, Sparkles } from "lucide-react";
import { UserProfileMenu } from "./Auth";
import { useAuth } from "../state/AuthStore";

const reviewerNav = [
  ["/reviewer/dashboard", "검토 대시보드", Gauge],
  ["/reviewer/reviews", "배정된 검토 안건", FileSearch],
  ["/reviewer/reviews/REV-BUCHEON-A1-001", "검토 중인 안건", ScanSearch],
  ["/reviewer/reviews/REV-BUCHEON-A1-001/decision", "검토자의 검토", ClipboardCheck],
] as const;
const managerNav = [
  ["/manager/dashboard", "관리 대시보드", Gauge],
  ["/manager/reviews", "전체 검토 안건", FileSearch],
  ["/manager/reviews/REV-BUCHEON-A1-001/revision", "보완 요청 관리", Send],
  ["/manager/reviews/REV-BUCHEON-A1-001/designer-response", "설계사 답변", MessageSquareText],
  ["/manager/reviews/REV-BUCHEON-A1-001/final-reflection", "최종 반영 확인", CheckCircle2],
  ["/manager/knowledge", "조직지식 관리", Library],
] as const;

export function AppLayout() {
  const { user } = useAuth();
  const manager = user?.role === "lhManager";
  const nav = manager ? managerNav : reviewerNav;
  return <div className={`app-frame role-shell ${manager ? "manager-shell" : "reviewer-shell"}`}>
    <aside className="side">
      <div className="side-brand"><div className="brand-mark">LH</div><div><b>REVIEW</b><span>COPILOT</span></div></div>
      <div className="project-mini"><small>{manager ? "관리 프로젝트" : "현재 검토 프로젝트"}</small><b>행복주택_고양삼송_A1</b><span>지하주차장 램프 종점</span></div>
      <nav>{nav.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to.endsWith("dashboard") || to.endsWith("reviews")} className={({ isActive }) => isActive ? "active" : ""}><Icon size={16}/><span>{label}</span></NavLink>)}</nav>
      <div className="ai-ready"><Sparkles size={15}/><span><b>{manager ? "운영 상태 정상" : "AI 검토 준비됨"}</b><small>{manager ? "진행 안건 23개" : "근거 데이터 354건 연결"}</small></span></div>
    </aside>
    <section className="shell">
      <header className="top role-top">
        <div><small>{manager ? "LH 설계관리팀" : "외부 설계검토위원"}</small><h1>{manager ? "검토 운영 및 최종 반영 관리" : "전문가 검토 워크스페이스"}</h1></div>
        <div className="top-progress"><span>{manager ? "전체 진행률" : "내 검토 진행률"}</span><div><i style={{ width: manager ? "63%" : "62%" }}/></div><b>{manager ? "63%" : "62%"}</b></div>
        <button aria-label="알림"><Bell size={17}/><i>3</i></button>
        <UserProfileMenu/>
      </header>
      <Outlet/>
    </section>
  </div>;
}
