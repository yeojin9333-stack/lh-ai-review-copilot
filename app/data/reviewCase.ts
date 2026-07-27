export type UserRole = "REVIEWER" | "LH_MANAGER";

export type ReviewStatus =
  | "REVIEWER_REVIEWING"
  | "WAITING_LH_REVIEW"
  | "DESIGN_REVISION_REQUESTED"
  | "DESIGNER_RESPONDED"
  | "LH_FINAL_REVIEW"
  | "FINAL_REFLECTED";

export type DecisionType = "ACCEPT" | "ACCEPT_WITH_REVISION" | "REJECT" | "NEED_ADVICE";

export interface Evidence {
  id: string;
  title: string;
  source: string;
  excerpt: string;
}

export interface SimilarCase {
  id: string;
  name: string;
  similarity: number;
  recommendation: string;
  reasons: string[];
}

export interface UnknownInformation {
  id: string;
  label: string;
  owner: string;
  resolved: boolean;
}

export interface ReviewerDecision {
  type: DecisionType;
  reason: string;
  revisionRequest: string;
  evidenceIds: string[];
  additionalOwner: string;
  submittedAt?: string;
}

export interface DesignerResponse {
  summary: string;
  author: string;
  submittedAt: string;
  before: string;
  after: string;
  attachment: string;
}

export interface FinalReflection {
  checklist: Record<string, boolean>;
  managerComment: string;
  completedAt?: string;
}

export interface ReviewHistoryItem {
  id: string;
  title: string;
  description: string;
  actor: string;
  at: string;
  status: ReviewStatus;
}

export interface ReviewCase {
  id: string;
  projectName: string;
  targetName: string;
  discipline: string;
  location: string;
  status: ReviewStatus;
  progress: number;
  context: {
    focus: string;
    description: string;
    conditions: string[];
  };
  similarCases: SimilarCase[];
  conditionDifferences: string[];
  unknowns: UnknownInformation[];
  additionalQuestions: string[];
  evidences: Evidence[];
  reviewerDecision?: ReviewerDecision;
  revisionRequestedAt?: string;
  designerResponse?: DesignerResponse;
  finalReflection: FinalReflection;
  history: ReviewHistoryItem[];
  knowledgeCandidate: boolean;
}

export const REVIEW_ID = "REV-BUCHEON-A1-001";

export const initialReviewCase: ReviewCase = {
  id: REVIEW_ID,
  projectName: "행복주택_고양삼송_A1",
  targetName: "지하주차장 램프 종점",
  discipline: "기계·건축 협의",
  location: "B1 / RAMP_START_B1",
  status: "REVIEWER_REVIEWING",
  progress: 62,
  context: {
    focus: "램프 종점 배수·결빙 위험 검토",
    description: "외기 노출 구간의 배수 트렌치, 열선, 차량 동선과 유지관리 접근성을 함께 검토합니다.",
    conditions: ["트렌치 폭 450mm", "외기 노출", "차량 진입 집중 구간", "마감재 미끄럼 저항 확인 필요"],
  },
  similarCases: [{
    id: "CASE-INCHEON-B3",
    name: "인천 B-3 램프 종점",
    similarity: 87,
    recommendation: "트렌치 배수 적용 + 열선 설치",
    reasons: ["외기 직접 노출 조건이 유사함", "차량 집중 구간의 결빙 사고 이력", "유지관리 동선 확보 사례"],
  }],
  conditionDifferences: ["현재안 트렌치 폭 450mm / 사례 300mm", "현재안 열선 미설치 / 사례 열선 설치", "현재안 외기 노출률 17% / 사례 13%"],
  unknowns: [
    { id: "U1", label: "트렌치 실제 배수 용량", owner: "기계설비 담당", resolved: false },
    { id: "U2", label: "램프 열선 설치 여부", owner: "전기설비 담당", resolved: false },
    { id: "U3", label: "마감재 미끄럼 저항 값", owner: "건축 담당", resolved: false },
    { id: "U4", label: "동절기 유지관리 계획", owner: "시공·운영 담당", resolved: true },
  ],
  additionalQuestions: ["결빙 시 차량 안전성을 확보할 수 있는가?", "차단기와 감지코일이 차량 동선과 충돌하지 않는가?", "유지관리 인력이 트렌치에 안전하게 접근 가능한가?"],
  evidences: [
    { id: "E1", title: "배수설비 설계기준 4.2", source: "LH 설계지침", excerpt: "외기 유입 및 결빙 가능 구간은 배수 성능과 동결 방지 대책을 함께 검토한다." },
    { id: "E2", title: "주차장 램프 안전기준", source: "건축기준 원문", excerpt: "차량 통행면은 배수가 원활하고 미끄럼 위험을 최소화하는 재료와 구배를 적용한다." },
    { id: "E3", title: "인천 B-3 사후평가", source: "유사사례 DB", excerpt: "램프 종점 트렌치와 열선 병행 적용 후 동절기 결빙 민원이 감소했다." },
  ],
  finalReflection: {
    checklist: { "보완 도면 확인": false, "설계사 답변 검토": false, "근거 연결 확인": false, "최종 모델 반영": false },
    managerComment: "",
  },
  history: [{
    id: "H1",
    title: "AI 검토 패키지 생성",
    description: "유사사례 3건과 법령·지침 근거 12건을 연결했습니다.",
    actor: "AI Review Copilot",
    at: "2026.07.23 09:20",
    status: "REVIEWER_REVIEWING",
  }],
  knowledgeCandidate: false,
};

export const statusLabels: Record<ReviewStatus, string> = {
  REVIEWER_REVIEWING: "전문가 검토 중",
  WAITING_LH_REVIEW: "LH 검토 대기",
  DESIGN_REVISION_REQUESTED: "설계 보완 요청",
  DESIGNER_RESPONDED: "설계사 답변 완료",
  LH_FINAL_REVIEW: "LH 최종 검토",
  FINAL_REFLECTED: "최종 반영 완료",
};

