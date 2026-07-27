export type StatusTone = "blue" | "purple" | "orange" | "green" | "red" | "gray";

export const project = {
  name: "부천 A-1 공동주택",
  target: "지하주차장 램프 시·종점",
  user: "홍길동 책임",
  progress: 62,
};

export const contextNodes = [
  { id: "drain", label: "배수 트렌치", role: "설비", tone: "blue" as StatusTone, detail: "램프 종점 집수 및 트렌치 유효폭, 배수 용량을 함께 확인합니다." },
  { id: "gate", label: "차단기·검지코일", role: "전기설비", tone: "purple" as StatusTone, detail: "차량 정지 위치와 검지코일 간격, 차단기 회전반경 간섭을 검토합니다." },
  { id: "flow", label: "차량 동선", role: "공간", tone: "blue" as StatusTone, detail: "진입 차량의 시야와 회전 궤적, 대기 차량 간 충돌 가능성을 비교합니다." },
  { id: "maint", label: "유지관리", role: "운영", tone: "green" as StatusTone, detail: "트렌치 청소와 열선 점검을 위한 작업자 접근 공간을 확인합니다." },
  { id: "finish", label: "마감강도", role: "시공", tone: "orange" as StatusTone, detail: "외기 노출 구간의 미끄럼 저항과 동결융해 내구성 자료가 필요합니다." },
  { id: "freeze", label: "결빙 대응", role: "환경", tone: "blue" as StatusTone, detail: "외기 노출·경사 17% 조건에서 열선과 배수 계획을 함께 검토합니다." },
  { id: "case", label: "과거 사례", role: "지식", tone: "purple" as StatusTone, detail: "인천 B-3 램프 종점 사례와 구조는 유사하지만 노출 조건이 다릅니다." },
];

export const caseComparison = {
  current: { title: "부천 A-1 램프 종점", imageLabel: "현재 검토 구간", values: ["외기 노출", "경사 17%", "열선 미설치", "트렌치 폭 450mm"] },
  past: { title: "인천 B-3 램프 종점", imageLabel: "과거 유사사례", values: ["실내형", "경사 13%", "열선 설치", "트렌치 폭 300mm"] },
  common: ["외부 진입 램프", "트렌치 배수 적용", "차량 진출입 집중 구간"],
  opinion: "구조는 유사하지만 외기 노출과 결빙 조건이 달라 과거 개선안을 그대로 적용할 수 없습니다.",
};

export const initialDecisionSteps = [
  { id: 1, title: "AI 제안", actor: "Review Copilot", status: "검토 제안", time: "07.24 09:20", evidence: "배수·결빙 유사사례 5건", description: "배수 트렌치 추가 검토 필요", tone: "blue" as StatusTone },
  { id: 2, title: "전문가 판단", actor: "기계설비 전문가", status: "보완 후 채택", time: "07.24 10:15", evidence: "외기 노출·경사 조건", description: "열선 계획과 배수 용량 보완 필요", tone: "purple" as StatusTone },
  { id: 3, title: "설계사 답변", actor: "설계사 담당", status: "답변 완료", time: "07.24 14:30", evidence: "변경도면 A-204", description: "트렌치 폭 450mm, 열선 설치 추가", tone: "orange" as StatusTone },
  { id: 4, title: "LH 확인", actor: "LH 검토 책임", status: "최종 반영", time: "07.25 09:40", evidence: "최종도면 A-204-R2", description: "최종 반영 완료", tone: "green" as StatusTone },
  { id: 5, title: "조직지식 등록", actor: "지식 관리자", status: "등록 완료", time: "07.25 10:10", evidence: "CASE-B3-024", description: "재사용 가능한 사례로 등록", tone: "green" as StatusTone },
];

export const unknownItems = [
  "트렌치 실제 배수 용량", "램프 열선 설치 여부", "마감재 미끄럼 저항값", "동절기 유지관리 계획",
];

export const packageSteps = [
  "Review Context 구성", "유사사례 비교", "미확인 정보 정리", "전문가 판단", "설계사 답변", "최종 반영 확인",
];

export const knowledgeMarkers = [
  { label: "배수 관련 검토", count: 5, tone: "red" as StatusTone },
  { label: "결빙 관련 검토", count: 3, tone: "orange" as StatusTone },
  { label: "차단기 위치 검토", count: 2, tone: "blue" as StatusTone },
  { label: "마감 관련 검토", count: 1, tone: "green" as StatusTone },
];

export const reviewQuestions = [
  { question: "현재 배수계획은 외기 노출 조건을 충분히 반영했는가?", status: "검토 필요", evidence: "배수 기준, 외기 노출 조건", owner: "기계설비 담당", tone: "red" as StatusTone },
  { question: "동절기 결빙 시 차량 안전성을 확보할 수 있는가?", status: "정보 부족", evidence: "결빙 기준, 열선 계획", owner: "전기설비 담당", tone: "orange" as StatusTone },
  { question: "차단기와 검지코일 위치가 차량 동선과 충돌하지 않는가?", status: "근거 충분", evidence: "차량 동선 계획도", owner: "교통/설계 담당", tone: "green" as StatusTone },
  { question: "유지관리 인력이 트렌치에 접근할 수 있는가?", status: "전문가 판단 완료", evidence: "유지관리 기준, 접근성 계획", owner: "시공/운영 담당", tone: "blue" as StatusTone },
  { question: "마감재의 미끄럼 저항 성능이 적정한가?", status: "검토 필요", evidence: "마감재 성능 시험서", owner: "건축 담당", tone: "red" as StatusTone },
];
