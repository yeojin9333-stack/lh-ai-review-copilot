"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, Check, CheckCircle2, ChevronRight, CircleAlert, Clock3, FileCheck2, GitCompareArrows, History, Lightbulb, Link2, MessageSquareText, Send, ShieldCheck, Sparkles, UserRoundCheck, X } from "lucide-react";
import { DecisionType, Evidence, ReviewHistoryItem, statusLabels } from "../data/reviewCase";
import { useReviewCase } from "../state/ReviewCaseStore";

const decisionLabels: Record<DecisionType, string> = {
  ACCEPT: "채택",
  ACCEPT_WITH_REVISION: "보완 후 채택",
  REJECT: "기각",
  NEED_ADVICE: "추가 자문 필요",
};

export function ReviewSummaryHeader({ manager = false }: { manager?: boolean }) {
  const { reviewCase } = useReviewCase();
  return <section className={`result-hero ${manager ? "manager" : ""}`}>
    <div>
      <div className="eyebrow"><Sparkles size={14}/> {manager ? "LH WORKFLOW" : "AI REVIEW PACKAGE"} · {reviewCase.id}</div>
      <h2>{manager ? "최종 검토 및 반영 관리" : "AI 검토 패키지"}</h2>
      <p>{manager ? "검토자 판단부터 설계 보완, 최종 반영까지 한 흐름으로 관리합니다." : "AI가 구성한 맥락과 근거를 검토하고 전문가 판단을 LH에 전달합니다."}</p>
    </div>
    <div className="hero-state">
      <span className={`status-pill ${reviewCase.status.toLowerCase()}`}>{statusLabels[reviewCase.status]}</span>
      <b>{reviewCase.projectName}</b>
      <small>{reviewCase.targetName} · {reviewCase.location}</small>
    </div>
  </section>;
}

function SectionCard({ icon, title, aside, children, className = "" }: { icon?: React.ReactNode; title: string; aside?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return <section className={`result-card ${className}`}>
    <header><h3>{icon}{title}</h3>{aside}</header>
    <div className="result-card-body">{children}</div>
  </section>;
}

export function EvidenceList({ compact = false }: { compact?: boolean }) {
  const { reviewCase } = useReviewCase();
  return <div className={`evidence-list ${compact ? "compact" : ""}`}>
    {reviewCase.evidences.map((item: Evidence) => <article key={item.id}>
      <span><Link2 size={14}/>{item.source}</span><b>{item.title}</b><p>{item.excerpt}</p>
    </article>)}
  </div>;
}

export function ReviewerDecisionPanel() {
  const { reviewCase, submitReviewerDecision } = useReviewCase();
  const [type, setType] = useState<DecisionType>(reviewCase.reviewerDecision?.type || "ACCEPT_WITH_REVISION");
  const [reason, setReason] = useState(reviewCase.reviewerDecision?.reason || "외기 노출 구간의 결빙 위험을 줄이기 위해 열선 설치와 배수 용량 확인이 필요합니다.");
  const [revision, setRevision] = useState(reviewCase.reviewerDecision?.revisionRequest || "1. 트렌치 배수 용량 계산서 제출\n2. 램프 종점 열선 및 온도센서 반영\n3. 미끄럼 저항 성능값 확인");
  const [owner, setOwner] = useState(reviewCase.reviewerDecision?.additionalOwner || "기계·전기설비 담당");
  const [evidenceIds, setEvidenceIds] = useState<string[]>(reviewCase.reviewerDecision?.evidenceIds || ["E1", "E3"]);
  const submitted = reviewCase.status !== "REVIEWER_REVIEWING";
  const submit = (event: FormEvent) => {
    event.preventDefault();
    submitReviewerDecision({ type, reason, revisionRequest: revision, evidenceIds, additionalOwner: owner });
  };
  return <SectionCard className="decision-panel" icon={<UserRoundCheck size={18}/>} title="전문가 판단 및 전달" aside={<span className="required">필수 입력</span>}>
    <form onSubmit={submit}>
      <div className="decision-options">{(Object.keys(decisionLabels) as DecisionType[]).map(value =>
        <button type="button" key={value} className={type === value ? "selected" : ""} onClick={() => setType(value)} disabled={submitted}>
          {type === value && <Check size={14}/>} {decisionLabels[value]}
        </button>
      )}</div>
      <label>판단 사유<textarea value={reason} onChange={e => setReason(e.target.value)} disabled={submitted}/></label>
      <label>설계 보완 요청<textarea className="tall" value={revision} onChange={e => setRevision(e.target.value)} disabled={submitted}/></label>
      <div className="decision-meta">
        <label>추가 확인 담당<select value={owner} onChange={e => setOwner(e.target.value)} disabled={submitted}><option>기계·전기설비 담당</option><option>건축 담당</option><option>시공·운영 담당</option></select></label>
        <fieldset><legend>연결 근거</legend>{reviewCase.evidences.map(e => <label key={e.id}><input type="checkbox" checked={evidenceIds.includes(e.id)} disabled={submitted} onChange={() => setEvidenceIds(ids => ids.includes(e.id) ? ids.filter(id => id !== e.id) : [...ids, e.id])}/>{e.id} {e.title}</label>)}</fieldset>
      </div>
      <button className="primary-action" disabled={submitted || !reason.trim()}>{submitted ? <><CheckCircle2 size={17}/> LH 전달 완료</> : <><Send size={17}/> 판단을 LH에 전달</>}</button>
    </form>
  </SectionCard>;
}

export function ReviewerResultPage() {
  const { reviewCase } = useReviewCase();
  return <main className="role-result-page reviewer-result">
    <ReviewSummaryHeader/>
    <div className="reviewer-grid">
      <SectionCard className="context-card" icon={<ShieldCheck size={18}/>} title="현재 설계 맥락" aside={<span>{reviewCase.discipline}</span>}>
        <div className="focus-node"><span>검토 중심</span><b>{reviewCase.context.focus}</b><p>{reviewCase.context.description}</p></div>
        <div className="chip-row">{reviewCase.context.conditions.map(item => <span key={item}>{item}</span>)}</div>
      </SectionCard>
      <SectionCard icon={<GitCompareArrows size={18}/>} title="유사사례와 추천 근거" aside={<span className="similarity">{reviewCase.similarCases[0].similarity}% 유사</span>}>
        {reviewCase.similarCases.map(item => <div className="case-reason" key={item.id}><b>{item.name}</b><strong>{item.recommendation}</strong><ul>{item.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul></div>)}
      </SectionCard>
      <SectionCard icon={<CircleAlert size={18}/>} title="조건 차이 · 미확인 정보" aside={<b className="alert-count">{reviewCase.unknowns.filter(x => !x.resolved).length}건 미확인</b>}>
        <div className="difference-list">{reviewCase.conditionDifferences.map(item => <p key={item}><ArrowRight size={13}/>{item}</p>)}</div>
        <div className="unknown-list">{reviewCase.unknowns.map(item => <div key={item.id} className={item.resolved ? "resolved" : ""}><span>{item.resolved ? <Check size={13}/> : item.id}</span><b>{item.label}</b><small>{item.owner}</small></div>)}</div>
      </SectionCard>
      <SectionCard icon={<MessageSquareText size={18}/>} title="추가 검토 질문">
        <ol className="question-list">{reviewCase.additionalQuestions.map((item, index) => <li key={item}><span>{index + 1}</span>{item}<button>판단 입력</button></li>)}</ol>
      </SectionCard>
      <SectionCard className="evidence-card" icon={<FileCheck2 size={18}/>} title="근거 및 원문"><EvidenceList/></SectionCard>
      <ReviewerDecisionPanel/>
    </div>
  </main>;
}

export function RevisionRequestPanel() {
  const { reviewCase, requestDesignerRevision } = useReviewCase();
  const canRequest = reviewCase.status === "WAITING_LH_REVIEW";
  return <SectionCard icon={<Send size={18}/>} title="설계 보완 요청" aside={reviewCase.revisionRequestedAt && <span>전달 완료</span>}>
    <div className="manager-message"><span>검토자 요청사항</span><p>{reviewCase.reviewerDecision?.revisionRequest || "검토자 판단 전달 전입니다."}</p></div>
    <button className="manager-action" disabled={!canRequest} onClick={requestDesignerRevision}>{canRequest ? "설계사에 보완 요청" : statusLabels[reviewCase.status]}<ChevronRight size={16}/></button>
  </SectionCard>;
}

export function BeforeAfterComparison() {
  const { reviewCase } = useReviewCase();
  if (!reviewCase.designerResponse) return <div className="empty-response"><Clock3 size={22}/><b>설계사 답변 대기</b><p>보완 요청 후 데모 답변을 등록할 수 있습니다.</p></div>;
  return <div className="before-after">
    <div><span>BEFORE</span><p>{reviewCase.designerResponse.before}</p></div>
    <ArrowRight size={20}/>
    <div><span>AFTER</span><p>{reviewCase.designerResponse.after}</p></div>
  </div>;
}

export function DesignerResponsePanel() {
  const { reviewCase, registerDesignerResponse } = useReviewCase();
  return <SectionCard icon={<MessageSquareText size={18}/>} title="설계사 답변" aside={reviewCase.designerResponse && <span>{reviewCase.designerResponse.author}</span>}>
    <BeforeAfterComparison/>
    {reviewCase.designerResponse && <div className="response-summary"><p>{reviewCase.designerResponse.summary}</p><span><FileCheck2 size={14}/>{reviewCase.designerResponse.attachment}</span></div>}
    {!reviewCase.designerResponse && <button className="manager-action ghost" disabled={reviewCase.status !== "DESIGN_REVISION_REQUESTED"} onClick={registerDesignerResponse}>데모 설계사 답변 등록<ChevronRight size={16}/></button>}
  </SectionCard>;
}

export function RequiredChecklist() {
  const { reviewCase, toggleFinalCheck } = useReviewCase();
  const enabled = ["DESIGNER_RESPONDED", "LH_FINAL_REVIEW"].includes(reviewCase.status);
  return <div className="required-checklist">{Object.entries(reviewCase.finalReflection.checklist).map(([label, checked]) =>
    <label key={label} className={checked ? "checked" : ""}><input type="checkbox" checked={checked} disabled={!enabled} onChange={() => toggleFinalCheck(label)}/><span>{checked && <Check size={14}/>}</span>{label}</label>
  )}</div>;
}

export function FinalApprovalModal({ onClose }: { onClose: () => void }) {
  const { finalizeReview } = useReviewCase();
  const [comment, setComment] = useState("설계 보완 내용과 연결 근거를 확인했으며 최종 모델에 반영 완료했습니다.");
  return <div className="modal-backdrop" role="dialog" aria-modal="true">
    <div className="approval-modal"><button className="modal-close" onClick={onClose}><X size={18}/></button><div className="modal-icon"><CheckCircle2/></div><h3>최종 반영을 완료할까요?</h3><p>완료 후 이 검토는 지식 자산 후보로 등록됩니다.</p><label>LH 최종 의견<textarea value={comment} onChange={e => setComment(e.target.value)}/></label><div><button onClick={onClose}>취소</button><button className="primary-action" onClick={() => { finalizeReview(comment); onClose(); }}>최종 반영 완료</button></div></div>
  </div>;
}

export function FinalReflectionPanel() {
  const { reviewCase } = useReviewCase();
  const [modal, setModal] = useState(false);
  const allChecked = Object.values(reviewCase.finalReflection.checklist).every(Boolean);
  const final = reviewCase.status === "FINAL_REFLECTED";
  return <SectionCard className="final-panel" icon={<CheckCircle2 size={18}/>} title="최종 반영 확인" aside={final && <span className="knowledge-badge"><Lightbulb size={13}/> 지식 자산 후보</span>}>
    <RequiredChecklist/>
    {final ? <div className="final-complete"><CheckCircle2/><div><b>최종 반영이 완료되었습니다.</b><p>{reviewCase.finalReflection.managerComment}</p></div></div> :
      <button className="primary-action" disabled={!allChecked || !["DESIGNER_RESPONDED", "LH_FINAL_REVIEW"].includes(reviewCase.status)} onClick={() => setModal(true)}>최종 반영 완료</button>}
    {modal && <FinalApprovalModal onClose={() => setModal(false)}/>}
  </SectionCard>;
}

const steps = ["REVIEWER_REVIEWING", "WAITING_LH_REVIEW", "DESIGN_REVISION_REQUESTED", "DESIGNER_RESPONDED", "LH_FINAL_REVIEW", "FINAL_REFLECTED"] as const;
export function ReviewStatusStepper() {
  const { reviewCase } = useReviewCase();
  const current = steps.indexOf(reviewCase.status);
  return <div className="status-stepper">{steps.map((step, index) => <div key={step} className={index < current ? "done" : index === current ? "current" : ""}><span>{index < current ? <Check size={13}/> : index + 1}</span><b>{statusLabels[step]}</b></div>)}</div>;
}

export function ReviewHistoryDrawer({ item, onClose }: { item: ReviewHistoryItem | null; onClose: () => void }) {
  if (!item) return null;
  return <div className="drawer-backdrop" onClick={onClose}><aside className="history-drawer" onClick={e => e.stopPropagation()}><button onClick={onClose}><X size={18}/></button><div className="drawer-icon"><History/></div><small>{item.at}</small><h3>{item.title}</h3><span className="status-pill">{statusLabels[item.status]}</span><dl><dt>처리자</dt><dd>{item.actor}</dd><dt>상세 내용</dt><dd>{item.description}</dd></dl><EvidenceList compact/></aside></div>;
}

export function LHManagerResultPage() {
  const { reviewCase } = useReviewCase();
  const [historyItem, setHistoryItem] = useState<ReviewHistoryItem | null>(null);
  return <main className="role-result-page manager-result">
    <ReviewSummaryHeader manager/>
    <section className="stepper-card"><ReviewStatusStepper/></section>
    <div className="manager-grid">
      <SectionCard className="manager-summary" icon={<ShieldCheck size={18}/>} title="검토 요약">
        <div className="summary-score"><span>{reviewCase.progress}%</span><div><b>{reviewCase.context.focus}</b><p>{reviewCase.context.description}</p></div></div>
        <div className="summary-kpis"><span><b>{reviewCase.similarCases.length}</b>유사사례</span><span><b>{reviewCase.evidences.length}</b>연결 근거</span><span><b>{reviewCase.unknowns.filter(x => !x.resolved).length}</b>미확인</span></div>
      </SectionCard>
      <SectionCard icon={<UserRoundCheck size={18}/>} title="검토자 최종 판단" aside={reviewCase.reviewerDecision && <span>{decisionLabels[reviewCase.reviewerDecision.type]}</span>}>
        {reviewCase.reviewerDecision ? <div className="reviewer-verdict"><blockquote>{reviewCase.reviewerDecision.reason}</blockquote><small>홍길동 검토자 · {reviewCase.reviewerDecision.submittedAt}</small></div> : <div className="empty-response">검토자 판단을 기다리고 있습니다.</div>}
      </SectionCard>
      <RevisionRequestPanel/>
      <DesignerResponsePanel/>
      <FinalReflectionPanel/>
      <SectionCard className="history-card" icon={<History size={18}/>} title="검토 이력 · 근거" aside={<span>{reviewCase.history.length}개 기록</span>}>
        <div className="history-list">{[...reviewCase.history].reverse().map(item => <button key={item.id} onClick={() => setHistoryItem(item)}><i/><div><b>{item.title}</b><small>{item.actor} · {item.at}</small></div><ChevronRight size={16}/></button>)}</div>
      </SectionCard>
    </div>
    <ReviewHistoryDrawer item={historyItem} onClose={() => setHistoryItem(null)}/>
  </main>;
}
