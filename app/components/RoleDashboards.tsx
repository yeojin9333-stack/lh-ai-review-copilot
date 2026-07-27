"use client";

import { ArrowRight, CheckCircle2, ClipboardCheck, Clock3, FileSearch, Gauge, Library, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import { REVIEW_ID, statusLabels } from "../data/reviewCase";
import { useReviewCase } from "../state/ReviewCaseStore";

const reviewerStats = [
  ["배정된 검토 안건", "8", "이번 주 +3", FileSearch],
  ["검토 중인 안건", "3", "오늘 마감 1건", Clock3],
  ["완료한 검토", "24", "이번 달 7건", CheckCircle2],
] as const;
const managerStats = [
  ["전체 검토 안건", "48", "진행 중 23건", ClipboardCheck],
  ["보완 요청 관리", "12", "답변 대기 5건", Clock3],
  ["최종 반영 확인", "9", "이번 주 완료 4건", CheckCircle2],
  ["지식 자산 후보", "31", "승인 대기 6건", Library],
] as const;

function DashboardHeader({ manager }: { manager: boolean }) {
  return <section className={`dashboard-welcome ${manager ? "manager" : ""}`}>
    <div><small>{manager ? "LH REVIEW OPERATIONS" : "REVIEWER WORKSPACE"}</small><h2>{manager ? "최종 반영까지, 놓치는 단계 없이." : "판단이 필요한 검토부터 시작하세요."}</h2><p>{manager ? "검토자 판단과 설계사 보완 답변을 확인하고 최종 반영 상태를 관리합니다." : "AI가 준비한 검토 맥락과 근거를 확인하고 전문가 판단을 전달합니다."}</p></div>
    <div className="welcome-symbol">{manager ? <Gauge/> : <UsersRound/>}<span>{manager ? "63%" : "3건"}</span><small>{manager ? "전체 진행률" : "검토 대기"}</small></div>
  </section>;
}

function StatGrid({ manager }: { manager: boolean }) {
  const stats = manager ? managerStats : reviewerStats;
  return <div className={`dashboard-stats ${manager ? "four" : ""}`}>{stats.map(([label, value, note, Icon]) => <article key={label}><div><small>{label}</small><b>{value}</b><span>{note}</span></div><Icon size={21}/></article>)}</div>;
}

export function ReviewerDashboard() {
  const { reviewCase } = useReviewCase();
  return <main className="role-dashboard reviewer-dashboard"><DashboardHeader manager={false}/><StatGrid manager={false}/>
    <div className="dashboard-columns">
      <section className="dashboard-table"><header><div><h3>우선 검토 안건</h3><p>마감일과 위험도를 기준으로 정렬했습니다.</p></div><Link to="/reviewer/reviews">전체 보기<ArrowRight size={14}/></Link></header>
        <Link className="case-row featured" to={`/reviewer/reviews/${REVIEW_ID}`}><span className="risk high">높음</span><div><b>{reviewCase.targetName}</b><small>{reviewCase.projectName} · {reviewCase.location}</small></div><span>{statusLabels[reviewCase.status]}</span><strong>D-2</strong><ArrowRight size={15}/></Link>
        <div className="case-row"><span className="risk medium">중간</span><div><b>기계실 방화구획 관통부</b><small>화성동탄_A3 · B2 기계실</small></div><span>AI 패키지 생성</span><strong>D-5</strong><ArrowRight size={15}/></div>
        <div className="case-row"><span className="risk low">낮음</span><div><b>피난계단 유효폭 검토</b><small>파주운정_B2 · 2F 코어</small></div><span>근거 확인 중</span><strong>D-7</strong><ArrowRight size={15}/></div>
      </section>
      <section className="dashboard-side-card"><small>오늘의 검토 흐름</small><h3>근거 확인부터<br/>LH 전달까지</h3><ol><li className="done"><span>1</span>AI 검토 패키지 확인</li><li className="current"><span>2</span>전문가 판단 입력</li><li><span>3</span>보완 요청 정리</li><li><span>4</span>LH 담당자 전달</li></ol><Link to={`/reviewer/reviews/${REVIEW_ID}`}>검토 이어서 하기<ArrowRight size={14}/></Link></section>
    </div>
  </main>;
}

export function ManagerDashboard() {
  const { reviewCase } = useReviewCase();
  return <main className="role-dashboard manager-dashboard"><DashboardHeader manager/><StatGrid manager/>
    <div className="manager-dashboard-grid">
      <section className="dashboard-table"><header><div><h3>처리가 필요한 검토 안건</h3><p>검토자 전달 및 설계사 답변 현황입니다.</p></div><Link to="/manager/reviews">전체 보기<ArrowRight size={14}/></Link></header>
        <Link className="case-row featured manager" to={`/manager/reviews/${REVIEW_ID}`}><span className="risk high">긴급</span><div><b>{reviewCase.targetName}</b><small>{reviewCase.projectName} · 김검토 검토자</small></div><span>{statusLabels[reviewCase.status]}</span><strong>확인</strong><ArrowRight size={15}/></Link>
        <div className="case-row"><span className="risk medium">보완</span><div><b>지하 PIT 배수계획</b><small>고양창릉_S1 · 설계사 답변 도착</small></div><span>최종 확인 필요</span><strong>1일</strong><ArrowRight size={15}/></div>
      </section>
      <section className="kpi-card"><header><small>PROJECT KPI</small><b>검토 처리 현황</b></header><div className="kpi-ring"><span>63%</span></div><ul><li><i className="blue"/>검토자 검토 <b>12건</b></li><li><i className="orange"/>설계 보완 <b>8건</b></li><li><i className="green"/>최종 반영 <b>19건</b></li></ul></section>
    </div>
  </main>;
}

export function ReviewListPage({ manager }: { manager: boolean }) {
  const { reviewCase } = useReviewCase();
  const prefix = manager ? "/manager" : "/reviewer";
  return <main className="role-dashboard list-page"><header className="list-title"><div><small>{manager ? "MANAGEMENT QUEUE" : "MY REVIEW QUEUE"}</small><h2>{manager ? "전체 검토 안건" : "검토자의 검토 안건"}</h2><p>{manager ? "프로젝트별 검토와 보완 요청 상태를 관리합니다." : "배정된 안건의 맥락과 근거를 확인하고 판단을 작성합니다."}</p></div><span>{manager ? "48개 안건" : "8개 배정"}</span></header>
    <section className="review-list-panel"><div className="review-filters"><button className="active">전체</button><button>검토 중</button><button>보완 요청</button><button>완료</button><input placeholder="프로젝트 또는 검토 지점 검색"/></div>
      <Link className="review-list-item" to={`${prefix}/reviews/${REVIEW_ID}`}><span className="risk high">높음</span><div><small>{reviewCase.id}</small><b>{reviewCase.targetName}</b><p>{reviewCase.projectName} · {reviewCase.discipline}</p></div><div><small>처리 상태</small><strong>{statusLabels[reviewCase.status]}</strong></div><div><small>{manager ? "검토자" : "마감일"}</small><b>{manager ? "김검토" : "2026.07.28"}</b></div><ArrowRight/></Link>
    </section>
  </main>;
}

export function KnowledgeManagementPage() {
  return <main className="role-dashboard"><DashboardHeader manager/><section className="knowledge-manager-card"><Library/><div><small>KNOWLEDGE GOVERNANCE</small><h2>조직지식 관리</h2><p>최종 반영이 완료된 검토를 재사용 가능한 사례로 검수하고 승인합니다.</p></div><span>승인 대기 6건</span></section></main>;
}

