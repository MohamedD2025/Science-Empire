import type { QuestionDiagram } from "./question-diagrams";

export type BankQuestion = {
  id: number;
  lesson: string;
  text: string;
  options: string[];
  answer: number;
  diagrams?: QuestionDiagram[];
};

/** Empty by design: Science Empire starts without preloaded subject questions. */
export const EASY_BANK: BankQuestion[] = [];
export const MEDIUM_BANK: BankQuestion[] = [];
export const HARD_BANK: BankQuestion[] = [];
