import type { MDXComponents } from "mdx/types";
import { Callout, Decision, Figure } from "@/components/CaseStudyMedia";
import { Tab, Tabs } from "@/components/CaseStudyTabs";

export function useMDXComponents(): MDXComponents {
  return { Figure, Callout, Tabs, Tab, Decision };
}
