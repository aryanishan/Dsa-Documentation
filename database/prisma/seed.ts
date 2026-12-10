import { hash } from "bcryptjs";

import { Difficulty, Language, PrismaClient, UserRole } from "../generated/client";

const prisma = new PrismaClient();

type TopicSeed = {
  slug: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  difficulty: Difficulty;
  tags: string[];
  headings: Array<{ id: string; text: string; level: 2 | 3 }>;
  estimatedMinutes: number;
  sortOrder: number;
  codeExamples: Array<{ language: Language; title: string; code: string; explanation: string }>;
};

type ProblemSeed = {
  slug: string;
  title: string;
  difficulty: Difficulty;
  statement: string;
  constraints: string;
  examples: Array<{ input: string; output: string; explanation: string }>;
  hints: string[];
  starterCode: Record<string, string>;
  tags: string[];
  timeLimitMs: number;
  memoryLimitKb: number;
  testCases: Array<{ input: string; expectedOutput: string; isHidden: boolean }>;
};

const topics: TopicSeed[] = [
  {
    slug: "arrays",
    title: "Arrays",
    summary: "A contiguous collection with constant-time index access and a foundation for two pointers, windows, and prefix sums.",
    content: "# Arrays\n\nArrays store equal-sized values in contiguous memory. This layout makes index access constant time and makes middle insertion expensive because later values must shift.",
    category: "Data Structures",
    difficulty: Difficulty.EASY,
    tags: ["array", "two-pointers", "prefix-sum", "sliding-window"],
    headings: [
      { id: "definition", text: "Definition", level: 2 },
      { id: "complexity", text: "Complexity", level: 2 },
      { id: "patterns", text: "Core patterns", level: 2 },
    ],
    estimatedMinutes: 20,
    sortOrder: 1,
    codeExamples: [
      {
        language: Language.PYTHON,
        title: "Two Sum with a hash map",
        code: "def two_sum(values, target):\n    seen = {}\n    for index, value in enumerate(values):\n        if target - value in seen:\n            return [seen[target - value], index]\n        seen[value] = index\n    return []\n",
        explanation: "Store each previous value's index so the complement lookup is constant time.",
      },
      {
        language: Language.JAVASCRIPT,
        title: "Prefix sum range query",
        code: "function rangeSum(values, left, right) {\n  const prefix = [0];\n  for (const value of values) prefix.push(prefix.at(-1) + value);\n  return prefix[right + 1] - prefix[left];\n}\n",
        explanation: "A leading zero makes inclusive range sums a single subtraction.",
      },
    ],
  },
  {
    slug: "binary-search",
    title: "Binary Search",
    summary: "Use a monotonic decision to discard half of a sorted search space on every iteration.",
    content: "# Binary Search\n\nBinary search maintains an interval that contains every possible answer. Compare at its midpoint, then discard the half that cannot contain the target.",
    category: "Algorithms",
    difficulty: Difficulty.MEDIUM,
    tags: ["binary-search", "divide-and-conquer", "monotonic"],
    headings: [
      { id: "invariant", text: "The interval invariant", level: 2 },
      { id: "boundaries", text: "Finding boundaries", level: 2 },
      { id: "answer-search", text: "Binary search on the answer", level: 2 },
    ],
    estimatedMinutes: 18,
    sortOrder: 2,
    codeExamples: [
      {
        language: Language.CPP,
        title: "Inclusive binary search",
        code: "int binarySearch(const vector<int>& values, int target) {\n  int left = 0, right = static_cast<int>(values.size()) - 1;\n  while (left <= right) {\n    int mid = left + (right - left) / 2;\n    if (values[mid] == target) return mid;\n    if (values[mid] < target) left = mid + 1;\n    else right = mid - 1;\n  }\n  return -1;\n}\n",
        explanation: "The calculation of mid avoids overflow in fixed-width integer types.",
      },
    ],
  },
  {
    slug: "graphs",
    title: "Graphs",
    summary: "Model relationships with vertices and edges, then traverse, optimize, or detect structure with reusable graph algorithms.",
    content: "# Graphs\n\nGraphs model connections between entities. Adjacency lists are usually the right representation for sparse graphs, and BFS/DFS are the starting traversals.",
    category: "Algorithms",
    difficulty: Difficulty.MEDIUM,
    tags: ["graph", "bfs", "dfs", "shortest-path"],
    headings: [
      { id: "representation", text: "Representation", level: 2 },
      { id: "traversal", text: "Traversal", level: 2 },
      { id: "shortest-paths", text: "Shortest paths", level: 2 },
    ],
    estimatedMinutes: 24,
    sortOrder: 3,
    codeExamples: [
      {
        language: Language.JAVA,
        title: "Breadth-first traversal",
        code: "static int[] distances(List<List<Integer>> graph, int start) {\n    int[] distance = new int[graph.size()];\n    Arrays.fill(distance, -1);\n    ArrayDeque<Integer> queue = new ArrayDeque<>();\n    queue.add(start);\n    distance[start] = 0;\n    while (!queue.isEmpty()) {\n        int node = queue.remove();\n        for (int next : graph.get(node)) if (distance[next] == -1) {\n            distance[next] = distance[node] + 1;\n            queue.add(next);\n        }\n    }\n    return distance;\n}\n",
        explanation: "BFS visits each unweighted edge at the earliest possible distance from the source.",
      },
    ],
  },
];

const problems: ProblemSeed[] = [
  {
    slug: "two-sum",
    title: "Two Sum",
    difficulty: Difficulty.EASY,
    statement: "Given an integer array nums and an integer target, return the 0-based indices of two distinct elements whose sum equals target. Exactly one valid pair exists per input.",
    constraints: "2 <= nums.length <= 10^4\n-10^9 <= nums[i], target <= 10^9",
    examples: [
      { input: "nums = [2, 7, 11, 15], target = 9", output: "0 1", explanation: "2 + 7 equals 9." },
      { input: "nums = [3, 2, 4], target = 6", output: "1 2", explanation: "2 + 4 equals 6." },
      { input: "nums = [3, 3], target = 6", output: "0 1", explanation: "Distinct indices 0 and 1 sum to 6." },
    ],
    hints: ["Ask which complement would complete each value.", "Store previously seen values in a hash map."],
    starterCode: {
      javascript: "function twoSum(nums, target) {\n  // return the two indices\n}\n",
      python: "def two_sum(nums: list[int], target: int) -> list[int]:\n    # return the two indices\n    pass\n",
      cpp: "vector<int> twoSum(vector<int>& nums, int target) {\n  // return the two indices\n}\n",
    },
    tags: ["Array", "Hash Table"],
    timeLimitMs: 1000,
    memoryLimitKb: 262144,
    testCases: [
      { input: "2 7 11 15\n9\n", expectedOutput: "0 1\n", isHidden: false },
      { input: "3 2 4\n6\n", expectedOutput: "1 2\n", isHidden: false },
      { input: "3 3\n6\n", expectedOutput: "0 1\n", isHidden: true },
      { input: "-1 -2 -3 -4 -5\n-8\n", expectedOutput: "2 4\n", isHidden: true },
    ],
  },
  {
    slug: "add-two-numbers",
    title: "Add Two Numbers",
    difficulty: Difficulty.MEDIUM,
    statement: "You are given two non-empty linked lists representing two non-negative integers with digits stored in reverse order. Add the two numbers and return the resulting digits in reverse order.",
    constraints: "1 <= length <= 100\n0 <= Node.val <= 9",
    examples: [
      { input: "l1 = [2, 4, 3], l2 = [5, 6, 4]", output: "7 0 8", explanation: "342 + 465 = 807." },
      { input: "l1 = [0], l2 = [0]", output: "0", explanation: "0 + 0 = 0." },
      { input: "l1 = [9, 9, 9, 9, 9, 9, 9], l2 = [9, 9, 9, 9]", output: "8 9 9 9 0 0 0 1", explanation: "9999999 + 9999 = 10009998." },
    ],
    hints: ["Traverse both lists simultaneously with a carry variable.", "Emit a final carry node if carry > 0 at the end."],
    starterCode: {
      javascript: "function addTwoNumbers(l1, l2) {\n  // return summed digits\n}\n",
      python: "def add_two_numbers(l1: list[int], l2: list[int]) -> list[int]:\n    pass\n",
    },
    tags: ["Linked List", "Math", "Recursion"],
    timeLimitMs: 2000,
    memoryLimitKb: 262144,
    testCases: [
      { input: "2 4 3\n5 6 4\n", expectedOutput: "7 0 8\n", isHidden: false },
      { input: "0\n0\n", expectedOutput: "0\n", isHidden: false },
      { input: "9 9 9 9 9 9 9\n9 9 9 9\n", expectedOutput: "8 9 9 9 0 0 0 1\n", isHidden: true },
    ],
  },
  {
    slug: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: Difficulty.EASY,
    statement: "Determine whether every opening bracket in s is closed by a matching bracket of the same type in the correct nested order.",
    constraints: "1 <= s.length <= 10^4\ns contains only ()[]{} characters.",
    examples: [
      { input: 's = "()"', output: "true", explanation: "Valid single pair." },
      { input: 's = "()[]{}"', output: "true", explanation: "Every opening delimiter has a valid matching close." },
      { input: 's = "(]"', output: "false", explanation: "Mismatched closing bracket." },
    ],
    hints: ["The most recent opening bracket must close first.", "Use a stack."],
    starterCode: {
      javascript: "function isValid(s) {\n  // return true or false\n}\n",
      python: "def is_valid(s: str) -> bool:\n    # return true or false\n    pass\n",
    },
    tags: ["String", "Stack"],
    timeLimitMs: 1000,
    memoryLimitKb: 131072,
    testCases: [
      { input: "()\n", expectedOutput: "true\n", isHidden: false },
      { input: "()[]{}\n", expectedOutput: "true\n", isHidden: false },
      { input: "(]\n", expectedOutput: "false\n", isHidden: true },
      { input: "([{}])\n", expectedOutput: "true\n", isHidden: true },
    ],
  },
  {
    slug: "maximum-subarray",
    title: "Maximum Subarray",
    difficulty: Difficulty.MEDIUM,
    statement: "Given an integer array nums, find the contiguous non-empty subarray with the largest sum and return its sum.",
    constraints: "1 <= nums.length <= 10^5\n-10^4 <= nums[i] <= 10^4",
    examples: [
      { input: "nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]", output: "6", explanation: "Subarray [4, -1, 2, 1] has sum 6." },
      { input: "nums = [1]", output: "1", explanation: "Single-element subarray sums to 1." },
      { input: "nums = [5, 4, -1, 7, 8]", output: "23", explanation: "The entire array sums to 23." },
    ],
    hints: ["Use Kadane's algorithm.", "Track current = max(nums[i], current + nums[i])."],
    starterCode: {
      javascript: "function maxSubArray(nums) {\n  // return maximum subarray sum\n}\n",
      python: "def max_subarray(nums: list[int]) -> int:\n    pass\n",
    },
    tags: ["Array", "Dynamic Programming", "Divide and Conquer"],
    timeLimitMs: 2000,
    memoryLimitKb: 262144,
    testCases: [
      { input: "-2 1 -3 4 -1 2 1 -5 4\n", expectedOutput: "6\n", isHidden: false },
      { input: "1\n", expectedOutput: "1\n", isHidden: false },
      { input: "5 4 -1 7 8\n", expectedOutput: "23\n", isHidden: true },
      { input: "-5 -2 -9\n", expectedOutput: "-2\n", isHidden: true },
    ],
  },
  {
    slug: "climbing-stairs",
    title: "Climbing Stairs",
    difficulty: Difficulty.EASY,
    statement: "You are climbing a staircase with n steps. Each time you can climb 1 or 2 steps. Return the number of distinct ways to reach the top.",
    constraints: "1 <= n <= 45",
    examples: [
      { input: "n = 2", output: "2", explanation: "(1+1) or (2)." },
      { input: "n = 3", output: "3", explanation: "(1+1+1), (1+2), or (2+1)." },
      { input: "n = 5", output: "8", explanation: "Fibonacci recurrence gives 8 ways." },
    ],
    hints: ["ways(n) = ways(n - 1) + ways(n - 2)."],
    starterCode: {
      javascript: "function climbStairs(n) {\n  // return distinct ways\n}\n",
      python: "def climb_stairs(n: int) -> int:\n    pass\n",
    },
    tags: ["Math", "Dynamic Programming", "Memoization"],
    timeLimitMs: 1000,
    memoryLimitKb: 131072,
    testCases: [
      { input: "2\n", expectedOutput: "2\n", isHidden: false },
      { input: "3\n", expectedOutput: "3\n", isHidden: false },
      { input: "5\n", expectedOutput: "8\n", isHidden: true },
      { input: "10\n", expectedOutput: "89\n", isHidden: true },
    ],
  },
  {
    slug: "best-time-to-buy-and-sell-stock",
    title: "Best Time to Buy and Sell Stock",
    difficulty: Difficulty.EASY,
    statement: "Given daily stock prices, choose one day to buy and a future day to sell to maximize profit. Return 0 if no profit is possible.",
    constraints: "1 <= prices.length <= 10^5\n0 <= prices[i] <= 10^4",
    examples: [
      { input: "prices = [7, 1, 5, 3, 6, 4]", output: "5", explanation: "Buy at 1 and sell at 6." },
      { input: "prices = [7, 6, 4, 3, 1]", output: "0", explanation: "Prices strictly decrease." },
      { input: "prices = [2, 4, 1]", output: "2", explanation: "Buy at 2 and sell at 4." },
    ],
    hints: ["Track the lowest price seen so far while scanning left to right."],
    starterCode: {
      javascript: "function maxProfit(prices) {\n  // return max profit\n}\n",
      python: "def max_profit(prices: list[int]) -> int:\n    pass\n",
    },
    tags: ["Array", "Dynamic Programming"],
    timeLimitMs: 1000,
    memoryLimitKb: 262144,
    testCases: [
      { input: "7 1 5 3 6 4\n", expectedOutput: "5\n", isHidden: false },
      { input: "7 6 4 3 1\n", expectedOutput: "0\n", isHidden: false },
      { input: "2 4 1\n", expectedOutput: "2\n", isHidden: true },
    ],
  },
  {
    slug: "number-of-islands",
    title: "Number of Islands",
    difficulty: Difficulty.MEDIUM,
    statement: "Count connected components of land ('1') in an m x n binary grid where horizontal and vertical neighbors belong to the same island.",
    constraints: "1 <= rows, columns <= 300\nEach cell is 0 or 1.",
    examples: [
      { input: "grid = [11110, 11010, 11000, 00000]", output: "1", explanation: "All land cells belong to a single connected island." },
      { input: "grid = [11000, 11000, 00100, 00011]", output: "3", explanation: "Flood-fill each unvisited land component once." },
      { input: "grid = [101, 010, 101]", output: "5", explanation: "Diagonal land cells do not connect." },
    ],
    hints: ["Each unvisited land cell begins a new component.", "Mark all cells in that component before continuing."],
    starterCode: {
      javascript: "function numIslands(grid) {\n  // return the component count\n}\n",
      python: "def num_islands(grid: list[list[str]]) -> int:\n    # return the component count\n    pass\n",
    },
    tags: ["Graph", "Depth-First Search", "Breadth-First Search"],
    timeLimitMs: 2000,
    memoryLimitKb: 262144,
    testCases: [
      { input: "4 5\n11110\n11010\n11000\n00000\n", expectedOutput: "1\n", isHidden: false },
      { input: "4 5\n11000\n11000\n00100\n00011\n", expectedOutput: "3\n", isHidden: false },
      { input: "3 3\n101\n010\n101\n", expectedOutput: "5\n", isHidden: true },
    ],
  },
  {
    slug: "coin-change",
    title: "Coin Change",
    difficulty: Difficulty.MEDIUM,
    statement: "Given coin denominations and a target amount, return the minimum number of coins needed to form amount, or -1 if impossible.",
    constraints: "1 <= coins.length <= 12\n0 <= amount <= 10^4",
    examples: [
      { input: "coins = [1, 2, 5], amount = 11", output: "3", explanation: "11 = 5 + 5 + 1." },
      { input: "coins = [2], amount = 3", output: "-1", explanation: "Cannot make 3 using only 2s." },
      { input: "coins = [1], amount = 0", output: "0", explanation: "Zero coins needed for amount 0." },
    ],
    hints: ["Use bottom-up 1D DP for sums 0..amount."],
    starterCode: {
      javascript: "function coinChange(coins, amount) {\n  // return min coins\n}\n",
      python: "def coin_change(coins: list[int], amount: int) -> int:\n    pass\n",
    },
    tags: ["Array", "Dynamic Programming", "Breadth-First Search"],
    timeLimitMs: 2000,
    memoryLimitKb: 262144,
    testCases: [
      { input: "1 2 5\n11\n", expectedOutput: "3\n", isHidden: false },
      { input: "2\n3\n", expectedOutput: "-1\n", isHidden: false },
      { input: "1\n0\n", expectedOutput: "0\n", isHidden: true },
    ],
  },
  {
    slug: "binary-search",
    title: "Binary Search",
    difficulty: Difficulty.EASY,
    statement: "Given a sorted array of distinct integers nums and a target, return the 0-based index of target or -1 if not found in O(log n) time.",
    constraints: "1 <= nums.length <= 10^4\nnums is strictly increasing.",
    examples: [
      { input: "nums = [-1, 0, 3, 5, 9, 12], target = 9", output: "4", explanation: "9 is at index 4." },
      { input: "nums = [-1, 0, 3, 5, 9, 12], target = 2", output: "-1", explanation: "2 is not present." },
      { input: "nums = [5], target = 5", output: "0", explanation: "5 is at index 0." },
    ],
    hints: ["Compare at mid and shrink [left, right] by half each step."],
    starterCode: {
      javascript: "function search(nums, target) {\n  // return index or -1\n}\n",
      python: "def search(nums: list[int], target: int) -> int:\n    pass\n",
    },
    tags: ["Array", "Binary Search"],
    timeLimitMs: 1000,
    memoryLimitKb: 131072,
    testCases: [
      { input: "-1 0 3 5 9 12\n9\n", expectedOutput: "4\n", isHidden: false },
      { input: "-1 0 3 5 9 12\n2\n", expectedOutput: "-1\n", isHidden: false },
      { input: "5\n5\n", expectedOutput: "0\n", isHidden: true },
    ],
  },
  {
    slug: "longest-common-subsequence",
    title: "Longest Common Subsequence",
    difficulty: Difficulty.MEDIUM,
    statement: "Given two strings text1 and text2, return the length of their longest common subsequence, or 0 if none exists.",
    constraints: "1 <= text1.length, text2.length <= 1000",
    examples: [
      { input: 'text1 = "abcde", text2 = "ace"', output: "3", explanation: 'LCS is "ace".' },
      { input: 'text1 = "abc", text2 = "abc"', output: "3", explanation: 'LCS is "abc".' },
      { input: 'text1 = "abc", text2 = "def"', output: "0", explanation: "No common characters." },
    ],
    hints: ["Use 2D DP comparing prefixes text1[0..i-1] and text2[0..j-1]."],
    starterCode: {
      javascript: "function longestCommonSubsequence(text1, text2) {\n  // return LCS length\n}\n",
      python: "def longest_common_subsequence(text1: str, text2: str) -> int:\n    pass\n",
    },
    tags: ["String", "Dynamic Programming"],
    timeLimitMs: 2000,
    memoryLimitKb: 262144,
    testCases: [
      { input: "abcde\nace\n", expectedOutput: "3\n", isHidden: false },
      { input: "abc\nabc\n", expectedOutput: "3\n", isHidden: false },
      { input: "abc\ndef\n", expectedOutput: "0\n", isHidden: true },
    ],
  },
];

async function seedTopics() {
  for (const topic of topics) {
    const saved = await prisma.topic.upsert({
      where: { slug: topic.slug },
      create: {
        ...topic,
        isPublished: true,
        codeExamples: { create: topic.codeExamples },
      },
      update: {
        title: topic.title,
        summary: topic.summary,
        content: topic.content,
        category: topic.category,
        difficulty: topic.difficulty,
        tags: topic.tags,
        headings: topic.headings,
        estimatedMinutes: topic.estimatedMinutes,
        sortOrder: topic.sortOrder,
        isPublished: true,
      },
    });

    await prisma.codeExample.deleteMany({ where: { topicId: saved.id } });
    await prisma.codeExample.createMany({ data: topic.codeExamples.map((example) => ({ ...example, topicId: saved.id })) });
  }
}

async function seedProblems() {
  for (const problem of problems) {
    const saved = await prisma.problem.upsert({
      where: { slug: problem.slug },
      create: {
        ...problem,
        isPublished: true,
        testCases: { create: problem.testCases },
      },
      update: {
        title: problem.title,
        difficulty: problem.difficulty,
        statement: problem.statement,
        constraints: problem.constraints,
        examples: problem.examples,
        hints: problem.hints,
        starterCode: problem.starterCode,
        tags: problem.tags,
        timeLimitMs: problem.timeLimitMs,
        memoryLimitKb: problem.memoryLimitKb,
        isPublished: true,
      },
    });

    await prisma.problemTestCase.deleteMany({ where: { problemId: saved.id } });
    await prisma.problemTestCase.createMany({ data: problem.testCases.map((testCase) => ({ ...testCase, problemId: saved.id })) });
  }
}

async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase() || "admin@algonotes.local";
  const password = process.env.SEED_ADMIN_PASSWORD || "ChangeMeBeforeProduction1!";
  const admin = await prisma.user.upsert({
    where: { email },
    create: {
      name: "AlgoNotes Admin",
      email,
      passwordHash: await hash(password, 12),
      role: UserRole.ADMIN,
    },
    update: { name: "AlgoNotes Admin", role: UserRole.ADMIN },
  });
  await prisma.userSettings.upsert({
    where: { userId: admin.id },
    create: { userId: admin.id },
    update: {},
  });
}

async function main() {
  await seedTopics();
  await seedProblems();
  await seedAdmin();
  console.info(`Seeded ${topics.length} topics, ${problems.length} problems, and an administrator account.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
