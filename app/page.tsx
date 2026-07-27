"use client";

import { useEffect, useState } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { LoginPage, NotFoundPage, ProtectedRoute, RoleBasedRoute, UnauthorizedPage } from "./components/Auth";
import { KnowledgeManagementPage, ManagerDashboard, ReviewerDashboard, ReviewListPage } from "./components/RoleDashboards";
import { CaseComparison, ContextLens, DecisionTimeline, KnowledgeOverlay } from "./components/ReviewScreens";
import { LHManagerResultPage, ReviewerResultPage } from "./components/RoleResults";
import { AuthProvider } from "./state/AuthStore";
import { ReviewCaseProvider } from "./state/ReviewCaseStore";

const ReviewerOnly = ({ children }: { children: React.ReactNode }) => <ProtectedRoute><RoleBasedRoute role="reviewer">{children}</RoleBasedRoute></ProtectedRoute>;
const ManagerOnly = ({ children }: { children: React.ReactNode }) => <ProtectedRoute><RoleBasedRoute role="lhManager">{children}</RoleBasedRoute></ProtectedRoute>;

export default function Home() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="boot-screen"><b>LH AI Review Copilot</b><span>검토 환경을 준비하고 있습니다.</span></div>;

  return <HashRouter><AuthProvider><ReviewCaseProvider><Routes>
    <Route path="/login" element={<LoginPage/>}/>
    <Route path="/unauthorized" element={<UnauthorizedPage/>}/>
    <Route element={<ProtectedRoute><AppLayout/></ProtectedRoute>}>
      <Route path="/reviewer/dashboard" element={<ReviewerOnly><ReviewerDashboard/></ReviewerOnly>}/>
      <Route path="/reviewer/reviews" element={<ReviewerOnly><ReviewListPage manager={false}/></ReviewerOnly>}/>
      <Route path="/reviewer/reviews/:reviewId" element={<ReviewerOnly><ReviewerResultPage/></ReviewerOnly>}/>
      <Route path="/reviewer/reviews/:reviewId/context" element={<ReviewerOnly><ContextLens/></ReviewerOnly>}/>
      <Route path="/reviewer/reviews/:reviewId/cases" element={<ReviewerOnly><CaseComparison/></ReviewerOnly>}/>
      <Route path="/reviewer/reviews/:reviewId/evidence" element={<ReviewerOnly><ReviewerResultPage/></ReviewerOnly>}/>
      <Route path="/reviewer/reviews/:reviewId/decision" element={<ReviewerOnly><DecisionTimeline/></ReviewerOnly>}/>
      <Route path="/manager/dashboard" element={<ManagerOnly><ManagerDashboard/></ManagerOnly>}/>
      <Route path="/manager/reviews" element={<ManagerOnly><ReviewListPage manager/></ManagerOnly>}/>
      <Route path="/manager/reviews/:reviewId" element={<ManagerOnly><LHManagerResultPage/></ManagerOnly>}/>
      <Route path="/manager/reviews/:reviewId/revision" element={<ManagerOnly><LHManagerResultPage/></ManagerOnly>}/>
      <Route path="/manager/reviews/:reviewId/designer-response" element={<ManagerOnly><LHManagerResultPage/></ManagerOnly>}/>
      <Route path="/manager/reviews/:reviewId/final-reflection" element={<ManagerOnly><LHManagerResultPage/></ManagerOnly>}/>
      <Route path="/manager/knowledge" element={<ManagerOnly><KnowledgeManagementPage/></ManagerOnly>}/>
      <Route path="/context-lens" element={<Navigate to="/reviewer/reviews/REV-BUCHEON-A1-001/context" replace/>}/>
      <Route path="/case-contrast" element={<Navigate to="/reviewer/reviews/REV-BUCHEON-A1-001/cases" replace/>}/>
      <Route path="/decision-trace" element={<Navigate to="/reviewer/reviews/REV-BUCHEON-A1-001/decision" replace/>}/>
      <Route path="/knowledge" element={<KnowledgeOverlay/>}/>
    </Route>
    <Route index element={<Navigate to="/login" replace/>}/>
    <Route path="*" element={<NotFoundPage/>}/>
  </Routes></ReviewCaseProvider></AuthProvider></HashRouter>;
}
