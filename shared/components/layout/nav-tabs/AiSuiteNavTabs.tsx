"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Cpu, MessageSquare, BookMarked } from "lucide-react";
import { HeaderPillContainer, HeaderPillItem } from "../AppTopHeader";

export interface AiSuiteNavTabsProps {
  className?: string;
}

export function AiSuiteNavTabs({ className }: AiSuiteNavTabsProps) {
  const pathname = usePathname();

  const isHubActive = pathname === "/ai";
  const isConversationActive =
    pathname === "/ai/conversation" ||
    pathname?.startsWith("/ai/conversation/") ||
    pathname === "/ai/tutor" ||
    pathname?.startsWith("/ai/tutor/");
  const isGrammarActive =
    pathname === "/study/grammar" || pathname?.startsWith("/study/grammar/");

  return (
    <HeaderPillContainer className={className}>
      <HeaderPillItem
        active={isHubActive}
        href="/ai"
        layoutId="aiSuiteNavActiveTab"
        icon={<Cpu className="w-3.5 h-3.5 text-purple-500 dark:text-purple-400" />}
        label="Trung tâm AI"
      />
      <HeaderPillItem
        active={isConversationActive}
        href="/ai/conversation"
        layoutId="aiSuiteNavActiveTab"
        icon={<MessageSquare className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />}
        label="Hội thoại AI"
      />
      <HeaderPillItem
        active={isGrammarActive}
        href="/study/grammar"
        layoutId="aiSuiteNavActiveTab"
        icon={<BookMarked className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />}
        label="Ngữ pháp AI"
      />
    </HeaderPillContainer>
  );
}

export default AiSuiteNavTabs;
