"use client";

import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { DesignerResponse, initialReviewCase, ReviewCase, ReviewerDecision } from "../data/reviewCase";

type Store = {
  reviewCase: ReviewCase;
  submitReviewerDecision: (decision: ReviewerDecision) => void;
  requestDesignerRevision: () => void;
  registerDesignerResponse: () => void;
  toggleFinalCheck: (label: string) => void;
  finalizeReview: (comment: string) => void;
};

const ReviewCaseContext = createContext<Store | null>(null);
const REVIEW_STORAGE_KEY = "lh-review-copilot-case";
const now = () => new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short" }).format(new Date());

export function ReviewCaseProvider({ children }: { children: ReactNode }) {
  const [reviewCase, setReviewCase] = useState(initialReviewCase);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REVIEW_STORAGE_KEY);
      if (saved) setReviewCase(JSON.parse(saved) as ReviewCase);
    } catch {
      window.localStorage.removeItem(REVIEW_STORAGE_KEY);
    } finally {
      setRestored(true);
    }
  }, []);

  useEffect(() => {
    if (restored) window.localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(reviewCase));
  }, [reviewCase, restored]);
  const value = useMemo<Store>(() => ({
    reviewCase,
    submitReviewerDecision(decision) {
      setReviewCase(current => ({
        ...current,
        status: "WAITING_LH_REVIEW",
        reviewerDecision: { ...decision, submittedAt: now() },
        history: [...current.history, {
          id: `H${current.history.length + 1}`,
          title: "검토자 판단 전달",
          description: decision.revisionRequest || decision.reason,
          actor: "홍길동 검토자",
          at: now(),
          status: "WAITING_LH_REVIEW",
        }],
      }));
    },
    requestDesignerRevision() {
      setReviewCase(current => ({
        ...current,
        status: "DESIGN_REVISION_REQUESTED",
        revisionRequestedAt: now(),
        history: [...current.history, {
          id: `H${current.history.length + 1}`,
          title: "설계 보완 요청",
          description: "검토자 의견과 보완 항목을 설계사에 전달했습니다.",
          actor: "LH 김현수",
          at: now(),
          status: "DESIGN_REVISION_REQUESTED",
        }],
      }));
    },
    registerDesignerResponse() {
      const response: DesignerResponse = {
        summary: "램프 종점 트렌치 용량을 상향하고 열선 및 온도 센서를 추가했습니다.",
        author: "이영희 설계사",
        submittedAt: now(),
        before: "트렌치 450mm / 열선 미설치",
        after: "트렌치 600mm / 열선·온도센서 설치",
        attachment: "A1_B1_램프종점_보완도면_R2.pdf",
      };
      setReviewCase(current => ({
        ...current,
        status: "DESIGNER_RESPONDED",
        designerResponse: response,
        history: [...current.history, {
          id: `H${current.history.length + 1}`,
          title: "설계사 보완 답변 등록",
          description: response.summary,
          actor: response.author,
          at: response.submittedAt,
          status: "DESIGNER_RESPONDED",
        }],
      }));
    },
    toggleFinalCheck(label) {
      setReviewCase(current => ({
        ...current,
        status: current.status === "DESIGNER_RESPONDED" ? "LH_FINAL_REVIEW" : current.status,
        finalReflection: {
          ...current.finalReflection,
          checklist: { ...current.finalReflection.checklist, [label]: !current.finalReflection.checklist[label] },
        },
      }));
    },
    finalizeReview(comment) {
      setReviewCase(current => ({
        ...current,
        status: "FINAL_REFLECTED",
        progress: 100,
        knowledgeCandidate: true,
        finalReflection: { ...current.finalReflection, managerComment: comment, completedAt: now() },
        history: [...current.history, {
          id: `H${current.history.length + 1}`,
          title: "최종 반영 완료",
          description: comment || "보완 내용을 최종 모델에 반영하고 검토를 종료했습니다.",
          actor: "LH 김현수",
          at: now(),
          status: "FINAL_REFLECTED",
        }],
      }));
    },
  }), [reviewCase]);

  return <ReviewCaseContext.Provider value={value}>{children}</ReviewCaseContext.Provider>;
}

export function useReviewCase() {
  const store = useContext(ReviewCaseContext);
  if (!store) throw new Error("ReviewCaseProvider가 필요합니다.");
  return store;
}
