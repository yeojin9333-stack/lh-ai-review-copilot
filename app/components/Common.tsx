"use client";

import type { ReactNode } from "react";
import type { StatusTone } from "../data/reviewData";

export function StatusBadge({children,tone="gray"}:{children:ReactNode;tone?:StatusTone}) {
  return <span className={`status ${tone}`}>{children}</span>;
}

export function PageTitle({eyebrow,title,description,actions}:{eyebrow:string;title:string;description:string;actions?:ReactNode}) {
  return <div className="page-title"><div><small>{eyebrow}</small><h2>{title}</h2><p>{description}</p></div>{actions&&<div className="title-actions">{actions}</div>}</div>;
}

export function EvidencePanel({title,children}:{title:string;children:ReactNode}) {
  return <section className="evidence"><small>판단 근거</small><h3>{title}</h3><div>{children}</div></section>;
}

export function ConditionBadge({children,kind="same"}:{children:ReactNode;kind?:"same"|"different"}) {
  return <span className={`condition ${kind}`}>{children}</span>;
}
