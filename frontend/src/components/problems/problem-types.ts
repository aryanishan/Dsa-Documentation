export type ProblemDifficulty = "Easy" | "Medium" | "Hard";

export type PracticeLanguage = "JavaScript" | "Python" | "C++" | "Java";

export type ProblemExample = {
  input: string;
  output: string;
  explanation: string;
};

export type ProblemTestCase = {
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
};

export type PracticeProblem = {
  slug: string;
  number: number;
  title: string;
  difficulty: ProblemDifficulty;
  tags: string[];
  acceptance: number;
  solved?: boolean;
  description: string;
  constraints: string[];
  examples: ProblemExample[];
  hints: string[];
  starterCode: Record<PracticeLanguage, string>;
  testCases?: ProblemTestCase[];
  testCaseCount?: number;
  timeLimit: string;
  memoryLimit: string;
};

export type ProblemDetailPatch = Partial<
  Pick<PracticeProblem, "description" | "constraints" | "examples" | "hints" | "starterCode" | "testCases">
>;
