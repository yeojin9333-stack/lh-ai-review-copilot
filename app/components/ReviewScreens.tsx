"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowRight, Bot, Check, CheckCircle2, ClipboardList, FileSearch, Link2, MessageSquare, Send, Snowflake, UserRoundCheck } from "lucide-react";
import { BIMViewer } from "./BIMViewer";
import { ConditionBadge, EvidencePanel, PageTitle, StatusBadge } from "./Common";
import { caseComparison, contextNodes, initialDecisionSteps, knowledgeMarkers, packageSteps, reviewQuestions, unknownItems, type StatusTone } from "../data/reviewData";

export function ContextNode({node,active,onClick,index}:{node:typeof contextNodes[number];active:boolean;onClick:()=>void;index:number}) {
  return <motion.button initial={{opacity:0,scale:.8}} animate={{opacity:1,scale:1}} transition={{delay:.12*index}} onClick={onClick} className={`context-node n${index} ${node.tone} ${active?"active":""}`}><b>{node.label}</b><span>{node.role}</span></motion.button>;
}

export function ContextLens() {
  const [selected,setSelected]=useState(contextNodes[0]);
  return <main className="page context-page">
    <PageTitle eyebrow="CONTEXT LENS" title="램프 종점 검토 맥락" description="램프 종점에서 함께 검토해야 할 7개의 맥락을 찾았습니다." actions={<StatusBadge tone="blue">AI 연결 완료</StatusBadge>}/>
    <div className="context-layout">
      <section className="lens-stage">
        <BIMViewer selected={selected.id}/>
        <div className="context-map"><div className="center-node"><b>램프 종점</b><span>선택 공간</span></div>{contextNodes.map((n,i)=><ContextNode key={n.id} node={n} index={i} active={selected.id===n.id} onClick={()=>setSelected(n)}/>)}</div>
        <p className="stage-note">선택한 공간을 기준으로 관련 설비·환경조건·과거 검토지식이 연결됩니다.</p>
      </section>
      <aside className="detail-panel">
        <div className="panel-index">0{contextNodes.findIndex(n=>n.id===selected.id)+1}</div><StatusBadge tone={selected.tone}>{selected.role}</StatusBadge>
        <h3>{selected.label}</h3><p>{selected.detail}</p>
        <div className="linked-objects"><small>함께 확인할 정보</small><button>관련 객체 보기 <ArrowRight size={14}/></button><button>근거 사례 열기 <ArrowRight size={14}/></button><button>검토 질문 만들기 <ArrowRight size={14}/></button></div>
        <EvidencePanel title="AI가 연결한 이유"><p>선택 구간의 공간 속성, 공종 관계, 외기 노출 조건과 과거 검토 이력을 종합해 연결했습니다. 최종 적정성 판단은 전문가가 수행합니다.</p></EvidencePanel>
      </aside>
    </div>
  </main>;
}

function CaseVisual({label,current}:{label:string;current?:boolean}) {
  return <div className={`case-visual ${current?"current":""}`}><span>{label}</span><div className="mini-ramp"><i/><i/><i/><b/></div></div>;
}

export function CaseComparison() {
  const c=caseComparison;
  return <main className="page light-page">
    <PageTitle eyebrow="CASE CONTRAST" title="사례 차이 지도" description="과거 사례와 현재 설계의 같은 점과 다른 점을 조건 중심으로 비교합니다."/>
    <section className="compare-card">
      <div className="compare-columns">
        <article><StatusBadge tone="blue">현재 검토 구간</StatusBadge><h3>{c.current.title}</h3><CaseVisual label={c.current.imageLabel} current/></article>
        <div className="common"><ConditionBadge>공통 조건</ConditionBadge>{c.common.map(v=><span key={v}><Check size={13}/>{v}</span>)}</div>
        <article><StatusBadge tone="purple">과거 사례</StatusBadge><h3>{c.past.title}</h3><CaseVisual label={c.past.imageLabel}/></article>
      </div>
      <div className="different"><ConditionBadge kind="different">다른 조건</ConditionBadge><div className="difference-table">{c.current.values.map((v,i)=><div key={v}><b>{v}</b><span>{["노출 조건","경사 조건","결빙 대응","배수 규격"][i]}</span><b>{c.past.values[i]}</b></div>)}</div></div>
      <div className="ai-opinion"><Bot size={22}/><div><small>AI 검토 의견</small><p>{c.opinion}</p></div></div>
    </section>
  </main>;
}

export function DecisionStep({step,index}:{step:typeof initialDecisionSteps[number];index:number}) {
  const Icon=[Bot,UserRoundCheck,MessageSquare,CheckCircle2,ClipboardList][index];
  return <div className={`decision-step ${step.tone}`}><div className="step-icon"><Icon size={22}/></div><span className="step-line"/><h3>{step.title}</h3><small>{step.actor}</small><StatusBadge tone={step.tone}>{step.status}</StatusBadge><p>{step.description}</p><footer><b>{step.time}</b><span>{step.evidence}</span></footer></div>;
}

export function DecisionTimeline() {
  const [judgment,setJudgment]=useState("보완 후 채택");
  const options:[string,StatusTone][]=[["채택","green"],["보완 후 채택","purple"],["기각","red"],["추가 자문 필요","orange"]];
  const steps=initialDecisionSteps.map(s=>s.id===2?{...s,status:judgment,tone:options.find(o=>o[0]===judgment)?.[1]||"purple"}:s);
  return <main className="page light-page">
    <PageTitle eyebrow="DECISION TRACE" title="판단의 흔적" description="AI 제안부터 최종 반영까지 판단의 근거와 책임 주체를 시간순으로 기록합니다."/>
    <section className="trace-card"><div className="timeline">{steps.map((s,i)=><DecisionStep key={s.id} step={s} index={i}/>)}</div>
      <div className="judgment-area"><div><small>전문가 판단 선택</small><h3>현재 검토 안건에 대한 판단</h3><div className="judgment-buttons">{options.map(([label,tone])=><button key={label} onClick={()=>setJudgment(label)} className={judgment===label?`selected ${tone}`:""}>{label}</button>)}</div></div>
      <EvidencePanel title="전문가 판단 근거"><p>외기 노출 구간으로 동절기 결빙 위험이 높아 기존 사례의 배수 형식은 그대로 적용하기 어렵습니다. 트렌치 용량 및 열선 설치를 검토 후 적용합니다.</p></EvidencePanel></div>
    </section>
  </main>;
}

export function UnknownInformationCard() {
  const [done,setDone]=useState<string[]>([]);
  return <main className="page light-page"><PageTitle eyebrow="UNCERTAINTY FIRST" title="미확인 정보 우선" description="AI가 판단할 수 없는 정보를 먼저 드러내고 담당자가 채우는 검토 구조입니다."/>
    <section className="unknown-card"><div className="notice"><AlertTriangle/><div><b>AI 판단 전 확인이 필요한 정보</b><span>현재 확인되지 않은 항목이 {unknownItems.length-done.length}개 있습니다.</span></div></div>
      <div className="unknown-list">{unknownItems.map((item,i)=><article key={item} className={done.includes(item)?"done":""}><b>0{i+1}</b><span>{item}</span><button><FileSearch size={13}/> 도면에서 찾기</button><button><Send size={13}/> 담당자 요청</button><button onClick={()=>setDone(v=>v.includes(item)?v.filter(x=>x!==item):[...v,item])}><Check size={13}/> {done.includes(item)?"확인 취소":"확인 완료"}</button></article>)}</div>
    </section>
  </main>;
}

export function PackageProgress() {
  const [checked,setChecked]=useState([0,1]);
  const progress=Math.round(checked.length/packageSteps.length*100);
  return <main className="page light-page"><PageTitle eyebrow="LIVING PACKAGE" title="검토 패키지 완성도" description="검토 과정이 진행될수록 패키지가 완성되고 조직지식으로 축적됩니다."/>
    <div className="package-grid"><section className="progress-card"><div className="ring" style={{background:`conic-gradient(#18477b ${progress}%,#dbe2e9 0)`}}><div><b>{progress}%</b><span>완성도</span></div></div><p>모든 필수 단계가 완료되면 자동으로 조직지식 등록 후보가 됩니다.</p></section>
      <section className="check-card">{packageSteps.map((s,i)=><button key={s} onClick={()=>setChecked(v=>v.includes(i)?v.filter(x=>x!==i):[...v,i])}><span className={checked.includes(i)?"checked":""}>{checked.includes(i)&&<Check size={13}/>}</span><b>{s}</b><em>{checked.includes(i)?"완료":"대기"}</em></button>)}</section>
      <section className="impact-card"><h3>완성도에 영향 주는 항목</h3>{["근거 연결 수","미확인 정보 해소","전문가 판단 완료","설계사 답변 수","최종 반영 여부"].map((x,i)=><div key={x}><CheckCircle2 size={15}/><span>{x}</span><b>{[12,2,1,1,0][i]}</b></div>)}</section></div>
  </main>;
}

export function KnowledgeOverlay() {
  return <main className="page context-page"><PageTitle eyebrow="KNOWLEDGE OVERLAY" title="검토 기억 레이어" description="과거 검토 이력을 3D 모델 위에 히트맵과 이력 마커로 시각화합니다."/>
    <section className="knowledge-stage"><BIMViewer selected="case"/><div className="heatmap"/><div className="history-box"><h3>과거 검토 이력</h3>{knowledgeMarkers.map(m=><div key={m.label}><StatusBadge tone={m.tone}>{m.count}건</StatusBadge><span>{m.label}</span></div>)}</div><div className="legend"><b>레이어 범례</b>{["반복 검토 지역","검토 이력 있음","기준 이력 적용","변경 반영 지역"].map((x,i)=><span key={x}><i className={`l${i}`}/>{x}</span>)}</div></section>
  </main>;
}

export function ReviewQuestionBoard() {
  const [states,setStates]=useState(reviewQuestions.map(q=>q.status));
  const complete=states.filter(s=>s==="근거 충분"||s==="전문가 판단 완료").length;
  return <main className="page light-page"><PageTitle eyebrow="REVIEW QUESTION BUILDER" title="검토 질문 보드" description="AI가 전문가가 판단해야 할 질문을 근거·담당자·후속 액션과 함께 정리합니다."/>
    <div className="question-layout"><section className="question-table"><div className="q-head"><span>검토 질문</span><span>질문 상태</span><span>필요 근거</span><span>관련 담당자</span></div>{reviewQuestions.map((q,i)=><article key={q.question}><div><b>{i+1}</b>{q.question}</div><select value={states[i]} onChange={e=>setStates(v=>v.map((s,j)=>j===i?e.target.value:s))}><option>검토 필요</option><option>정보 부족</option><option>근거 충분</option><option>전문가 판단 완료</option></select><span>{q.evidence}</span><span>{q.owner}</span></article>)}</section>
      <aside className="question-summary"><div className="mini-ring" style={{background:`conic-gradient(#194f86 ${complete/5*100}%,#dce3e9 0)`}}><b>{complete}/5</b></div><h3>질문 해결 현황</h3><p>{complete*20}% 완료</p><div>{["열선 설치 여부 정보 요청","마감재 시험서 근거 연결","전문가 의견 입력 요청"].map((x,i)=><button key={x}><b>{i+1}</b>{x}<ArrowRight size={14}/></button>)}</div></aside></div>
  </main>;
}
