import type { Card, Faq } from "@/components/blocks";
export type PageDef = {
  eyebrow: string; title: string; muted: string; lede: string; bullets: string[]; cards: Card[];
  statement: string; by: string; rows: { title: string; text: string; bullets?: string[]; cards: Card[] }[]; faq: Faq;
};
