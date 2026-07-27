import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LH AI Review Copilot",
  description: "BIM 검토 맥락과 전문가 판단, 설계 보완 및 최종 반영을 역할별 업무 흐름으로 연결합니다.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
