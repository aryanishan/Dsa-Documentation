import type { PracticeLanguage } from "./problem-types";

export type ParamSpec =
  | { name: string; kind: "int" | "long" | "int_array" | "string" | "string_array" | "int_matrix_square" | "intervals" | "char_grid" | "listnode" }
  | { name: string; name2: string; kind: "int_pair" }
  | { name: string; nameP: string; nameQ: string; kind: "bst_and_pq" };

export type ReturnKind =
  | "int"
  | "double_5"
  | "double_1"
  | "bool"
  | "string"
  | "int_array"
  | "inplace_int_array"
  | "diff_two_arrays"
  | "triplets_or_none"
  | "intervals"
  | "listnode"
  | "treenode_val";

export type ProblemHarnessSpec = {
  method: string;
  params: ParamSpec[];
  returns: ReturnKind;
  note?: string;
};

export const PROBLEM_HARNESS_SPECS: Record<string, ProblemHarnessSpec> = {
  "two-sum": {
    method: "twoSum",
    params: [{ name: "nums", kind: "int_array" }, { name: "target", kind: "int" }],
    returns: "int_array",
  },
  "valid-parentheses": {
    method: "isValid",
    params: [{ name: "s", kind: "string" }],
    returns: "bool",
  },
  "lowest-common-ancestor-of-a-binary-search-tree": {
    method: "lowestCommonAncestor",
    params: [{ name: "root", nameP: "p", nameQ: "q", kind: "bst_and_pq" }],
    returns: "treenode_val",
  },
  "maximum-average-subarray-i": {
    method: "findMaxAverage",
    params: [{ name: "nums", kind: "int_array" }, { name: "k", kind: "int" }],
    returns: "double_5",
  },
  "merge-strings-alternately": {
    method: "mergeAlternately",
    params: [{ name: "word1", kind: "string" }, { name: "word2", kind: "string" }],
    returns: "string",
  },
  "can-place-flowers": {
    method: "canPlaceFlowers",
    params: [{ name: "flowerbed", kind: "int_array" }, { name: "n", kind: "int" }],
    returns: "bool",
  },
  "find-the-highest-altitude": {
    method: "largestAltitude",
    params: [{ name: "gain", kind: "int_array" }],
    returns: "int",
  },
  "unique-number-of-occurrences": {
    method: "uniqueOccurrences",
    params: [{ name: "arr", kind: "int_array" }],
    returns: "bool",
  },
  "find-the-difference-of-two-arrays": {
    method: "findDifference",
    params: [{ name: "nums1", kind: "int_array" }, { name: "nums2", kind: "int_array" }],
    returns: "diff_two_arrays",
  },
  "removing-stars-from-a-string": {
    method: "removeStars",
    params: [{ name: "s", kind: "string" }],
    returns: "string",
  },
  "recent-counter": {
    method: "countRecentCalls",
    params: [{ name: "pings", kind: "int_array" }],
    returns: "int_array",
    note: "Return the number of calls in [t - 3000, t] for each timestamp in pings.",
  },
  "maximum-number-of-vowels-in-a-substring-of-given-length": {
    method: "maxVowels",
    params: [{ name: "s", kind: "string" }, { name: "k", kind: "int" }],
    returns: "int",
  },
  "max-number-of-k-sum-pairs": {
    method: "maxOperations",
    params: [{ name: "nums", kind: "int_array" }, { name: "k", kind: "int" }],
    returns: "int",
  },
  "equal-row-and-column-pairs": {
    method: "equalPairs",
    params: [{ name: "grid", kind: "int_matrix_square" }],
    returns: "int",
  },
  "successful-pairs-of-spells-and-potions": {
    method: "successfulPairs",
    params: [
      { name: "spells", kind: "int_array" },
      { name: "potions", kind: "int_array" },
      { name: "success", kind: "long" },
    ],
    returns: "int_array",
  },
  "add-two-numbers": {
    method: "addTwoNumbers",
    params: [{ name: "l1", kind: "listnode" }, { name: "l2", kind: "listnode" }],
    returns: "listnode",
  },
  "longest-substring-without-repeating-characters": {
    method: "lengthOfLongestSubstring",
    params: [{ name: "s", kind: "string" }],
    returns: "int",
  },
  "median-of-two-sorted-arrays": {
    method: "findMedianSortedArrays",
    params: [{ name: "nums1", kind: "int_array" }, { name: "nums2", kind: "int_array" }],
    returns: "double_1",
  },
  "longest-palindromic-substring": {
    method: "longestPalindrome",
    params: [{ name: "s", kind: "string" }],
    returns: "string",
  },
  "palindrome-number": {
    method: "isPalindrome",
    params: [{ name: "x", kind: "int" }],
    returns: "bool",
  },
  "container-with-most-water": {
    method: "maxArea",
    params: [{ name: "height", kind: "int_array" }],
    returns: "int",
  },
  "3sum": {
    method: "threeSum",
    params: [{ name: "nums", kind: "int_array" }],
    returns: "triplets_or_none",
  },
  "search-in-rotated-sorted-array": {
    method: "search",
    params: [{ name: "nums", kind: "int_array" }, { name: "target", kind: "int" }],
    returns: "int",
  },
  "trapping-rain-water": {
    method: "trap",
    params: [{ name: "height", kind: "int_array" }],
    returns: "int",
  },
  "group-anagrams": {
    method: "countAnagramGroups",
    params: [{ name: "strs", kind: "string_array" }],
    returns: "int",
    note: "Return the number of distinct anagram groups.",
  },
  "maximum-subarray": {
    method: "maxSubArray",
    params: [{ name: "nums", kind: "int_array" }],
    returns: "int",
  },
  "jump-game": {
    method: "canJump",
    params: [{ name: "nums", kind: "int_array" }],
    returns: "bool",
  },
  "merge-intervals": {
    method: "merge",
    params: [{ name: "intervals", kind: "intervals" }],
    returns: "intervals",
  },
  "climbing-stairs": {
    method: "climbStairs",
    params: [{ name: "n", kind: "int" }],
    returns: "int",
  },
  "best-time-to-buy-and-sell-stock": {
    method: "maxProfit",
    params: [{ name: "prices", kind: "int_array" }],
    returns: "int",
  },
  "valid-palindrome": {
    method: "isPalindrome",
    params: [{ name: "s", kind: "string" }],
    returns: "bool",
  },
  "longest-consecutive-sequence": {
    method: "longestConsecutive",
    params: [{ name: "nums", kind: "int_array" }],
    returns: "int",
  },
  "majority-element": {
    method: "majorityElement",
    params: [{ name: "nums", kind: "int_array" }],
    returns: "int",
  },
  "house-robber": {
    method: "rob",
    params: [{ name: "nums", kind: "int_array" }],
    returns: "int",
  },
  "number-of-islands": {
    method: "numIslands",
    params: [{ name: "grid", kind: "char_grid" }],
    returns: "int",
  },
  "contains-duplicate": {
    method: "containsDuplicate",
    params: [{ name: "nums", kind: "int_array" }],
    returns: "bool",
  },
  "product-of-array-except-self": {
    method: "productExceptSelf",
    params: [{ name: "nums", kind: "int_array" }],
    returns: "int_array",
  },
  "valid-anagram": {
    method: "isAnagram",
    params: [{ name: "s", kind: "string" }, { name: "t", kind: "string" }],
    returns: "bool",
  },
  "longest-increasing-subsequence": {
    method: "lengthOfLIS",
    params: [{ name: "nums", kind: "int_array" }],
    returns: "int",
  },
  "coin-change": {
    method: "coinChange",
    params: [{ name: "coins", kind: "int_array" }, { name: "amount", kind: "int" }],
    returns: "int",
  },
  "subarray-sum-equals-k": {
    method: "subarraySum",
    params: [{ name: "nums", kind: "int_array" }, { name: "k", kind: "int" }],
    returns: "int",
  },
  "binary-search": {
    method: "search",
    params: [{ name: "nums", kind: "int_array" }, { name: "target", kind: "int" }],
    returns: "int",
  },
  "daily-temperatures": {
    method: "dailyTemperatures",
    params: [{ name: "temperatures", kind: "int_array" }],
    returns: "int_array",
  },
  "longest-common-subsequence": {
    method: "longestCommonSubsequence",
    params: [{ name: "text1", kind: "string" }, { name: "text2", kind: "string" }],
    returns: "int",
  },
  "kth-largest-element-in-an-array": {
    method: "findKthLargest",
    params: [{ name: "nums", kind: "int_array" }, { name: "k", kind: "int" }],
    returns: "int",
  },
  "find-minimum-in-rotated-sorted-array": {
    method: "findMin",
    params: [{ name: "nums", kind: "int_array" }],
    returns: "int",
  },
  "unique-paths": {
    method: "uniquePaths",
    params: [{ name: "m", name2: "n", kind: "int_pair" }],
    returns: "int",
  },
  "edit-distance": {
    method: "minDistance",
    params: [{ name: "word1", kind: "string" }, { name: "word2", kind: "string" }],
    returns: "int",
  },
  "single-number": {
    method: "singleNumber",
    params: [{ name: "nums", kind: "int_array" }],
    returns: "int",
  },
  "missing-number": {
    method: "missingNumber",
    params: [{ name: "nums", kind: "int_array" }],
    returns: "int",
  },
  "move-zeroes": {
    method: "moveZeroes",
    params: [{ name: "nums", kind: "int_array" }],
    returns: "inplace_int_array",
  },
};

function needsListNode(spec: ProblemHarnessSpec): boolean {
  return spec.returns === "listnode" || spec.params.some((p) => p.kind === "listnode");
}

function needsTreeNode(spec: ProblemHarnessSpec): boolean {
  return spec.returns === "treenode_val" || spec.params.some((p) => p.kind === "bst_and_pq");
}

function defaultJsReturn(returns: ReturnKind): string {
  switch (returns) {
    case "int":
    case "double_5":
    case "double_1":
      return "return 0;";
    case "bool":
      return "return false;";
    case "string":
      return 'return "";';
    case "int_array":
    case "triplets_or_none":
    case "intervals":
      return "return [];";
    case "diff_two_arrays":
      return "return [[], []];";
    case "inplace_int_array":
      return "// modify nums in-place";
    case "listnode":
    case "treenode_val":
      return "return null;";
  }
}

function defaultPyReturn(returns: ReturnKind): string {
  switch (returns) {
    case "int":
    case "double_5":
    case "double_1":
      return "return 0";
    case "bool":
      return "return False";
    case "string":
      return 'return ""';
    case "int_array":
    case "triplets_or_none":
    case "intervals":
      return "return []";
    case "diff_two_arrays":
      return "return [[], []]";
    case "inplace_int_array":
      return "pass";
    case "listnode":
    case "treenode_val":
      return "return None";
  }
}

function defaultCppReturn(returns: ReturnKind): string {
  switch (returns) {
    case "int":
    case "double_5":
    case "double_1":
      return "return 0;";
    case "bool":
      return "return false;";
    case "string":
      return 'return "";';
    case "int_array":
    case "triplets_or_none":
    case "intervals":
    case "diff_two_arrays":
      return "return {};";
    case "inplace_int_array":
      return "// modify nums in-place";
    case "listnode":
    case "treenode_val":
      return "return nullptr;";
  }
}

function defaultJavaReturn(returns: ReturnKind): string {
  switch (returns) {
    case "int":
    case "double_5":
    case "double_1":
      return "return 0;";
    case "bool":
      return "return false;";
    case "string":
      return 'return "";';
    case "int_array":
      return "return new int[0];";
    case "intervals":
      return "return new int[0][];";
    case "diff_two_arrays":
    case "triplets_or_none":
      return "return new ArrayList<>();";
    case "inplace_int_array":
      return "// modify nums in-place";
    case "listnode":
    case "treenode_val":
      return "return null;";
  }
}

function jsParamDoc(p: ParamSpec): string[] {
  switch (p.kind) {
    case "int":
    case "long":
      return [` * @param {number} ${p.name}`];
    case "int_pair":
      return [` * @param {number} ${p.name}`, ` * @param {number} ${p.name2}`];
    case "int_array":
      return [` * @param {number[]} ${p.name}`];
    case "string":
      return [` * @param {string} ${p.name}`];
    case "string_array":
      return [` * @param {string[]} ${p.name}`];
    case "int_matrix_square":
    case "intervals":
      return [` * @param {number[][]} ${p.name}`];
    case "char_grid":
      return [` * @param {character[][]} ${p.name}`];
    case "listnode":
      return [` * @param {ListNode} ${p.name}`];
    case "bst_and_pq":
      return [
        ` * @param {TreeNode} ${p.name}`,
        ` * @param {TreeNode} ${p.nameP}`,
        ` * @param {TreeNode} ${p.nameQ}`,
      ];
  }
}

function jsReturnDoc(returns: ReturnKind): string {
  switch (returns) {
    case "int":
    case "double_5":
    case "double_1":
      return "number";
    case "bool":
      return "boolean";
    case "string":
      return "string";
    case "int_array":
      return "number[]";
    case "inplace_int_array":
      return "void";
    case "diff_two_arrays":
    case "triplets_or_none":
    case "intervals":
      return "number[][]";
    case "listnode":
      return "ListNode";
    case "treenode_val":
      return "TreeNode";
  }
}

function jsParamNames(params: ParamSpec[]): string[] {
  return params.flatMap((p) => {
    if (p.kind === "int_pair") return [p.name, p.name2];
    if (p.kind === "bst_and_pq") return [p.name, p.nameP, p.nameQ];
    return [p.name];
  });
}

function pySignatureParams(params: ParamSpec[]): string[] {
  return params.flatMap((p) => {
    switch (p.kind) {
      case "int":
      case "long":
        return [`${p.name}: int`];
      case "int_pair":
        return [`${p.name}: int`, `${p.name2}: int`];
      case "int_array":
        return [`${p.name}: List[int]`];
      case "string":
        return [`${p.name}: str`];
      case "string_array":
        return [`${p.name}: List[str]`];
      case "int_matrix_square":
      case "intervals":
        return [`${p.name}: List[List[int]]`];
      case "char_grid":
        return [`${p.name}: List[List[str]]`];
      case "listnode":
        return [`${p.name}: Optional[ListNode]`];
      case "bst_and_pq":
        return [`${p.name}: Optional[TreeNode]`, `${p.nameP}: TreeNode`, `${p.nameQ}: TreeNode`];
    }
  });
}

function pyReturnType(returns: ReturnKind): string {
  switch (returns) {
    case "int":
      return "int";
    case "double_5":
    case "double_1":
      return "float";
    case "bool":
      return "bool";
    case "string":
      return "str";
    case "int_array":
      return "List[int]";
    case "inplace_int_array":
      return "None";
    case "diff_two_arrays":
    case "triplets_or_none":
    case "intervals":
      return "List[List[int]]";
    case "listnode":
      return "Optional[ListNode]";
    case "treenode_val":
      return "Optional[TreeNode]";
  }
}

function cppSignatureParams(params: ParamSpec[]): string[] {
  return params.flatMap((p) => {
    switch (p.kind) {
      case "int":
        return [`int ${p.name}`];
      case "long":
        return [`long long ${p.name}`];
      case "int_pair":
        return [`int ${p.name}`, `int ${p.name2}`];
      case "int_array":
        return [`vector<int>& ${p.name}`];
      case "string":
        return [`string ${p.name}`];
      case "string_array":
        return [`vector<string>& ${p.name}`];
      case "int_matrix_square":
      case "intervals":
        return [`vector<vector<int>>& ${p.name}`];
      case "char_grid":
        return [`vector<vector<char>>& ${p.name}`];
      case "listnode":
        return [`ListNode* ${p.name}`];
      case "bst_and_pq":
        return [`TreeNode* ${p.name}`, `TreeNode* ${p.nameP}`, `TreeNode* ${p.nameQ}`];
    }
  });
}

function cppReturnType(returns: ReturnKind): string {
  switch (returns) {
    case "int":
      return "int";
    case "double_5":
    case "double_1":
      return "double";
    case "bool":
      return "bool";
    case "string":
      return "string";
    case "int_array":
      return "vector<int>";
    case "inplace_int_array":
      return "void";
    case "diff_two_arrays":
    case "triplets_or_none":
    case "intervals":
      return "vector<vector<int>>";
    case "listnode":
      return "ListNode*";
    case "treenode_val":
      return "TreeNode*";
  }
}

function javaSignatureParams(params: ParamSpec[]): string[] {
  return params.flatMap((p) => {
    switch (p.kind) {
      case "int":
        return [`int ${p.name}`];
      case "long":
        return [`long ${p.name}`];
      case "int_pair":
        return [`int ${p.name}`, `int ${p.name2}`];
      case "int_array":
        return [`int[] ${p.name}`];
      case "string":
        return [`String ${p.name}`];
      case "string_array":
        return [`String[] ${p.name}`];
      case "int_matrix_square":
      case "intervals":
        return [`int[][] ${p.name}`];
      case "char_grid":
        return [`char[][] ${p.name}`];
      case "listnode":
        return [`ListNode ${p.name}`];
      case "bst_and_pq":
        return [`TreeNode ${p.name}`, `TreeNode ${p.nameP}`, `TreeNode ${p.nameQ}`];
    }
  });
}

function javaReturnType(returns: ReturnKind): string {
  switch (returns) {
    case "int":
      return "int";
    case "double_5":
    case "double_1":
      return "double";
    case "bool":
      return "boolean";
    case "string":
      return "String";
    case "int_array":
      return "int[]";
    case "inplace_int_array":
      return "void";
    case "diff_two_arrays":
    case "triplets_or_none":
      return "List<List<Integer>>";
    case "intervals":
      return "int[][]";
    case "listnode":
      return "ListNode";
    case "treenode_val":
      return "TreeNode";
  }
}

/** Returns clean LeetCode-style logic-only starter code (without main/stdin/stdout boilerplate). */
export function buildLogicStarterCode(spec: ProblemHarnessSpec): Record<PracticeLanguage, string> {
  const paramNames = jsParamNames(spec.params);
  const noteJs = spec.note ? `// ${spec.note}\n` : "";
  const notePy = spec.note ? `# ${spec.note}\n` : "";

  const structNoteJs = needsListNode(spec)
    ? "/**\n * Definition for singly-linked list:\n * function ListNode(val, next) { this.val = (val===undefined ? 0 : val); this.next = (next===undefined ? null : next); }\n */\n"
    : needsTreeNode(spec)
    ? "/**\n * Definition for a binary tree node:\n * function TreeNode(val, left, right) { this.val = (val===undefined ? 0 : val); this.left = (left===undefined ? null : left); this.right = (right===undefined ? null : right); }\n */\n"
    : "";

  const structNotePy = needsListNode(spec)
    ? "# class ListNode:\n#     def __init__(self, val=0, next=None): self.val = val; self.next = next\n"
    : needsTreeNode(spec)
    ? "# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None): self.val = val; self.left = left; self.right = right\n"
    : "";

  const structNoteCpp = needsListNode(spec)
    ? "/**\n * struct ListNode { int val; ListNode *next; ListNode(int x) : val(x), next(nullptr) {} };\n */\n"
    : needsTreeNode(spec)
    ? "/**\n * struct TreeNode { int val; TreeNode *left; TreeNode *right; TreeNode(int x) : val(x), left(nullptr), right(nullptr) {} };\n */\n"
    : "";

  const structNoteJava = needsListNode(spec)
    ? "/**\n * public class ListNode { int val; ListNode next; ListNode(int val) { this.val = val; } }\n */\n"
    : needsTreeNode(spec)
    ? "/**\n * public class TreeNode { int val; TreeNode left; TreeNode right; TreeNode(int x) { val = x; } }\n */\n"
    : "";

  return {
    JavaScript: [
      structNoteJs + noteJs + "/**",
      ...spec.params.flatMap(jsParamDoc),
      ` * @return {${jsReturnDoc(spec.returns)}}`,
      " */",
      `function ${spec.method}(${paramNames.join(", ")}) {`,
      `  // Write your logic here`,
      `  ${defaultJsReturn(spec.returns)}`,
      "}",
    ].join("\n"),

    Python: [
      structNotePy + notePy + "class Solution:",
      `    def ${spec.method}(self, ${pySignatureParams(spec.params).join(", ")}) -> ${pyReturnType(spec.returns)}:`,
      `        # Write your logic here`,
      `        ${defaultPyReturn(spec.returns)}`,
    ].join("\n"),

    "C++": [
      structNoteCpp + noteJs + "class Solution {",
      "public:",
      `    ${cppReturnType(spec.returns)} ${spec.method}(${cppSignatureParams(spec.params).join(", ")}) {`,
      `        // Write your logic here`,
      `        ${defaultCppReturn(spec.returns)}`,
      "    }",
      "};",
    ].join("\n"),

    Java: [
      structNoteJava + noteJs + "class Solution {",
      `    public ${javaReturnType(spec.returns)} ${spec.method}(${javaSignatureParams(spec.params).join(", ")}) {`,
      `        // Write your logic here`,
      `        ${defaultJavaReturn(spec.returns)}`,
      "    }",
      "}",
    ].join("\n"),
  };
}

export function getLogicStarterForProblem(
  slug: string,
  fallbackStarter: Record<PracticeLanguage, string>,
): Record<PracticeLanguage, string> {
  const spec = PROBLEM_HARNESS_SPECS[slug];
  if (spec) return buildLogicStarterCode(spec);
  return fallbackStarter;
}

function alreadyHasEntryPoint(language: PracticeLanguage, code: string): boolean {
  switch (language) {
    case "JavaScript":
      return /fs\.readFileSync\s*\(/.test(code);
    case "Python":
      return /if\s+__name__\s*==\s*['"]__main__['"]/.test(code) || /sys\.stdin\b/.test(code);
    case "C++":
      return /\bint\s+main\s*\(/.test(code);
    case "Java":
      return /\bclass\s+Main\b/.test(code);
  }
}

function buildJsDriver(spec: ProblemHarnessSpec, userCode: string): string {
  const preambles: string[] = ['const fs = require("fs");'];
  if (needsListNode(spec)) {
    preambles.push(
      "function ListNode(val, next) { this.val = (val === undefined ? 0 : val); this.next = (next === undefined ? null : next); }",
      "function __buildList(arr) { let d = new ListNode(0), c = d; for (const x of arr) { c.next = new ListNode(x); c = c.next; } return d.next; }",
      "function __readList(head) { const out = []; while (head) { out.push(head.val); head = head.next; } return out; }",
    );
  }
  if (needsTreeNode(spec)) {
    preambles.push(
      "function TreeNode(val, left, right) { this.val = (val === undefined ? 0 : val); this.left = (left === undefined ? null : left); this.right = (right === undefined ? null : right); }",
      'function __buildBst(tokens) { if (!tokens.length || tokens[0] === "null") return null; const root = new TreeNode(Number(tokens[0])); const q = [root]; let i = 1; while (q.length && i < tokens.length) { const node = q.shift(); if (tokens[i] !== undefined && tokens[i] !== "null") { node.left = new TreeNode(Number(tokens[i])); q.push(node.left); } i++; if (i < tokens.length && tokens[i] !== undefined && tokens[i] !== "null") { node.right = new TreeNode(Number(tokens[i])); q.push(node.right); } i++; } return root; }',
      "function __findNode(root, target) { if (!root) return null; if (root.val === target) return root; return __findNode(root.left, target) || __findNode(root.right, target); }",
    );
  }

  const linesSetup = [
    'const __lines = fs.readFileSync(0, "utf8").replace(/\\r\\n/g, "\\n").split("\\n");',
    'while (__lines.length && __lines[__lines.length - 1] === "") __lines.pop();',
    "let __li = 0;",
    'const __nextLine = () => (__li < __lines.length ? __lines[__li++] : "");',
    'const __parseInts = (s) => { const t = s.trim(); return t ? t.split(/\\s+/).map(Number) : []; };',
  ];

  const argInits: string[] = [];
  const callArgs: string[] = [];
  spec.params.forEach((p, idx) => {
    const v = `__arg${idx}`;
    switch (p.kind) {
      case "int":
      case "long":
        argInits.push(`const ${v} = Number(__nextLine().trim() || 0);`);
        callArgs.push(v);
        break;
      case "int_pair":
        argInits.push(`const ${v} = __parseInts(__nextLine());`);
        callArgs.push(`${v}[0] ?? 0`, `${v}[1] ?? 0`);
        break;
      case "int_array":
        argInits.push(`const ${v} = __parseInts(__nextLine());`);
        callArgs.push(v);
        break;
      case "string":
        argInits.push(`const ${v} = __nextLine();`);
        callArgs.push(v);
        break;
      case "string_array":
        argInits.push(`const ${v} = __nextLine().trim() ? __nextLine_cache = null : [];`);
        argInits.pop();
        argInits.push(`const ${v}Raw = __nextLine().trim(); const ${v} = ${v}Raw ? ${v}Raw.split(/\\s+/) : [];`);
        callArgs.push(v);
        break;
      case "int_matrix_square":
      case "intervals":
        argInits.push(
          `const ${v}N = Number(__nextLine().trim() || 0);`,
          `const ${v} = Array.from({ length: ${v}N }, () => __parseInts(__nextLine()));`,
        );
        callArgs.push(v);
        break;
      case "char_grid":
        argInits.push(
          `const [${v}M] = __parseInts(__nextLine());`,
          `const ${v} = Array.from({ length: ${v}M || 0 }, () => __nextLine().trim().split(""));`,
        );
        callArgs.push(v);
        break;
      case "listnode":
        argInits.push(`const ${v} = __buildList(__parseInts(__nextLine()));`);
        callArgs.push(v);
        break;
      case "bst_and_pq":
        argInits.push(
          `const ${v}Tokens = __nextLine().trim() ? __nextLine_ph = null : [];`,
        );
        argInits.pop();
        argInits.push(
          `const ${v}Line = __nextLine().trim();`,
          `const ${v}Root = __buildBst(${v}Line ? ${v}Line.split(/\\s+/) : []);`,
          `const [${v}PVal, ${v}QVal] = __parseInts(__nextLine());`,
          `const ${v}P = __findNode(${v}Root, ${v}PVal);`,
          `const ${v}Q = __findNode(${v}Root, ${v}QVal);`,
        );
        callArgs.push(`${v}Root`, `${v}P`, `${v}Q`);
        break;
    }
  });

  let printBlock = "";
  const invoke = `${spec.method}(${callArgs.join(", ")})`;
  switch (spec.returns) {
    case "int":
    case "string":
      printBlock = `console.log(String(${invoke}));`;
      break;
    case "double_5":
      printBlock = `console.log(Number(${invoke}).toFixed(5));`;
      break;
    case "double_1":
      printBlock = `console.log(Number(${invoke}).toFixed(1));`;
      break;
    case "bool":
      printBlock = `console.log(${invoke} ? "true" : "false");`;
      break;
    case "int_array":
      printBlock = `console.log((${invoke} || []).join(" "));`;
      break;
    case "inplace_int_array":
      printBlock = `${invoke};\nconsole.log((${callArgs[0]} || []).join(" "));`;
      break;
    case "diff_two_arrays":
      printBlock = `const __ans = ${invoke} || [[], []];\nconsole.log((__ans[0]?.length ? __ans[0].join(" ") : "empty") + "\\n" + (__ans[1]?.length ? __ans[1].join(" ") : "empty"));`;
      break;
    case "triplets_or_none":
      printBlock = `const __ans = ${invoke} || [];\nconsole.log(__ans.length ? __ans.map(r => r.join(" ")).join("\\n") : "none");`;
      break;
    case "intervals":
      printBlock = `const __ans = ${invoke} || [];\nconsole.log(__ans.map(r => r[0] + " " + r[1]).join("\\n"));`;
      break;
    case "listnode":
      printBlock = `console.log(__readList(${invoke}).join(" "));`;
      break;
    case "treenode_val":
      printBlock = `const __ans = ${invoke};\nconsole.log(__ans ? __ans.val : 0);`;
      break;
  }

  return `${preambles.join("\n")}\n\n${userCode}\n\n${linesSetup.join("\n")}\n${argInits.join("\n")}\n${printBlock}\n`;
}

function buildPyDriver(spec: ProblemHarnessSpec, userCode: string): string {
  const preambles = [
    "import sys, math, collections, heapq, bisect",
    "from collections import deque, defaultdict, Counter",
    "from typing import List, Optional, Dict, Tuple, Set",
  ];
  if (needsListNode(spec)) {
    preambles.push(
      "class ListNode:",
      "    def __init__(self, val=0, next=None):",
      "        self.val = val",
      "        self.next = next",
      "def __build_list(arr):",
      "    d = ListNode(0); c = d",
      "    for x in arr: c.next = ListNode(x); c = c.next",
      "    return d.next",
      "def __read_list(head):",
      "    out = []",
      "    while head: out.append(str(head.val)); head = head.next",
      "    return out",
    );
  }
  if (needsTreeNode(spec)) {
    preambles.push(
      "class TreeNode:",
      "    def __init__(self, val=0, left=None, right=None):",
      "        self.val = val",
      "        self.left = left",
      "        self.right = right",
      "def __build_bst(tokens):",
      '    if not tokens or tokens[0] == "null": return None',
      "    root = TreeNode(int(tokens[0])); q = deque([root]); i = 1",
      "    while q and i < len(tokens):",
      "        node = q.popleft()",
      '        if i < len(tokens) and tokens[i] != "null":',
      "            node.left = TreeNode(int(tokens[i])); q.append(node.left)",
      "        i += 1",
      '        if i < len(tokens) and tokens[i] != "null":',
      "            node.right = TreeNode(int(tokens[i])); q.append(node.right)",
      "        i += 1",
      "    return root",
      "def __find_node(root, target):",
      "    if not root: return None",
      "    if root.val == target: return root",
      "    return __find_node(root.left, target) or __find_node(root.right, target)",
    );
  }

  const mainLines = [
    'if __name__ == "__main__":',
    '    __lines = sys.stdin.read().replace("\\r\\n", "\\n").split("\\n")',
    '    while __lines and __lines[-1] == "": __lines.pop()',
    "    __li = 0",
    "    def __next_line():",
    "        global __li",
    "        val = __lines[__li] if __li < len(__lines) else ''",
    "        __li += 1",
    "        return val",
    "    def __parse_ints(s):",
    "        return [int(x) for x in s.split()] if s.strip() else []",
  ];

  const callArgs: string[] = [];
  spec.params.forEach((p, idx) => {
    const v = `__arg${idx}`;
    switch (p.kind) {
      case "int":
      case "long":
        mainLines.push(`    ${v} = int(__next_line().strip() or 0)`);
        callArgs.push(v);
        break;
      case "int_pair":
        mainLines.push(`    ${v} = __parse_ints(__next_line())`);
        mainLines.push(`    ${v}_0 = ${v}[0] if len(${v}) > 0 else 0; ${v}_1 = ${v}[1] if len(${v}) > 1 else 0`);
        callArgs.push(`${v}_0`, `${v}_1`);
        break;
      case "int_array":
        mainLines.push(`    ${v} = __parse_ints(__next_line())`);
        callArgs.push(v);
        break;
      case "string":
        mainLines.push(`    ${v} = __next_line()`);
        callArgs.push(v);
        break;
      case "string_array":
        mainLines.push(`    ${v} = __next_line().split()`);
        callArgs.push(v);
        break;
      case "int_matrix_square":
      case "intervals":
        mainLines.push(
          `    ${v}_n = int(__next_line().strip() or 0)`,
          `    ${v} = [__parse_ints(__next_line()) for _ in range(${v}_n)]`,
        );
        callArgs.push(v);
        break;
      case "char_grid":
        mainLines.push(
          `    ${v}_dims = __parse_ints(__next_line())`,
          `    ${v}_m = ${v}_dims[0] if ${v}_dims else 0`,
          `    ${v} = [list(__next_line().strip()) for _ in range(${v}_m)]`,
        );
        callArgs.push(v);
        break;
      case "listnode":
        mainLines.push(`    ${v} = __build_list(__parse_ints(__next_line()))`);
        callArgs.push(v);
        break;
      case "bst_and_pq":
        mainLines.push(
          `    ${v}_root = __build_bst(__next_line().split())`,
          `    ${v}_pq = __parse_ints(__next_line())`,
          `    ${v}_p = __find_node(${v}_root, ${v}_pq[0])`,
          `    ${v}_q = __find_node(${v}_root, ${v}_pq[1])`,
        );
        callArgs.push(`${v}_root`, `${v}_p`, `${v}_q`);
        break;
    }
  });

  mainLines.push(`    __sol = Solution()`);
  const callExpr = `__sol.${spec.method}(${callArgs.join(", ")})`;
  switch (spec.returns) {
    case "int":
    case "string":
      mainLines.push(`    print(${callExpr})`);
      break;
    case "double_5":
      mainLines.push(`    print(f"{${callExpr}:.5f}")`);
      break;
    case "double_1":
      mainLines.push(`    print(f"{${callExpr}:.1f}")`);
      break;
    case "bool":
      mainLines.push(`    print("true" if ${callExpr} else "false")`);
      break;
    case "int_array":
      mainLines.push(`    print(" ".join(map(str, ${callExpr} or [])))`);
      break;
    case "inplace_int_array":
      mainLines.push(`    ${callExpr}`, `    print(" ".join(map(str, ${callArgs[0]})))`);
      break;
    case "diff_two_arrays":
      mainLines.push(
        `    __ans = ${callExpr}`,
        `    print(" ".join(map(str, __ans[0])) if __ans[0] else "empty")`,
        `    print(" ".join(map(str, __ans[1])) if __ans[1] else "empty")`,
      );
      break;
    case "triplets_or_none":
      mainLines.push(
        `    __ans = ${callExpr}`,
        `    print("\\n".join(" ".join(map(str, row)) for row in __ans) if __ans else "none")`,
      );
      break;
    case "intervals":
      mainLines.push(
        `    __ans = ${callExpr}`,
        `    print("\\n".join(f"{r[0]} {r[1]}" for r in __ans))`,
      );
      break;
    case "listnode":
      mainLines.push(`    print(" ".join(__read_list(${callExpr})))`);
      break;
    case "treenode_val":
      mainLines.push(`    __ans = ${callExpr}`, `    print(__ans.val if __ans else 0)`);
      break;
  }

  return `${preambles.join("\n")}\n\n${userCode}\n\n${mainLines.join("\n")}\n`;
}

function buildCppDriver(spec: ProblemHarnessSpec, userCode: string): string {
  const preambles = [
    "#include <algorithm>",
    "#include <cctype>",
    "#include <climits>",
    "#include <cmath>",
    "#include <iomanip>",
    "#include <iostream>",
    "#include <map>",
    "#include <numeric>",
    "#include <queue>",
    "#include <set>",
    "#include <sstream>",
    "#include <stack>",
    "#include <string>",
    "#include <unordered_map>",
    "#include <unordered_set>",
    "#include <utility>",
    "#include <vector>",
    "using namespace std;",
  ];

  if (needsListNode(spec)) {
    preambles.push(
      "struct ListNode { int val; ListNode *next; ListNode(int x) : val(x), next(nullptr) {} };",
      "static ListNode* __buildList(const vector<int>& arr) { ListNode d(0); ListNode* c = &d; for (int x : arr) { c->next = new ListNode(x); c = c->next; } return d.next; }",
    );
  }
  if (needsTreeNode(spec)) {
    preambles.push(
      "struct TreeNode { int val; TreeNode *left; TreeNode *right; TreeNode(int x) : val(x), left(nullptr), right(nullptr) {} };",
      'static TreeNode* __buildBst(const vector<string>& tokens) { if (tokens.empty() || tokens[0] == "null") return nullptr; TreeNode* root = new TreeNode(stoi(tokens[0])); queue<TreeNode*> q; q.push(root); size_t i = 1; while (!q.empty() && i < tokens.size()) { TreeNode* cur = q.front(); q.pop(); if (i < tokens.size() && tokens[i] != "null") { cur->left = new TreeNode(stoi(tokens[i])); q.push(cur->left); } i++; if (i < tokens.size() && tokens[i] != "null") { cur->right = new TreeNode(stoi(tokens[i])); q.push(cur->right); } i++; } return root; }',
      "static TreeNode* __findNode(TreeNode* root, int target) { if (!root) return nullptr; if (root->val == target) return root; TreeNode* l = __findNode(root->left, target); return l ? l : __findNode(root->right, target); }",
    );
  }

  const helpers = [
    "static vector<int> __parseInts(const string& line) { istringstream iss(line); vector<int> out; int x; while (iss >> x) out.push_back(x); return out; }",
    "static vector<string> __parseWords(const string& line) { istringstream iss(line); vector<string> out; string w; while (iss >> w) out.push_back(w); return out; }",
  ];

  const mainBody: string[] = [
    "int main() {",
    "    vector<string> __lines;",
    "    string __line;",
    "    while (getline(cin, __line)) {",
    "        if (!__line.empty() && __line.back() == '\\r') __line.pop_back();",
    "        __lines.push_back(__line);",
    "    }",
    "    while (!__lines.empty() && __lines.back().empty()) __lines.pop_back();",
    "    size_t __li = 0;",
    '    auto __nextLine = [&]() -> string { return __li < __lines.size() ? __lines[__li++] : string(""); };',
  ];

  const callArgs: string[] = [];
  spec.params.forEach((p, idx) => {
    const v = `__arg${idx}`;
    switch (p.kind) {
      case "int":
        mainBody.push(`    string ${v}S = __nextLine(); int ${v} = ${v}S.empty() ? 0 : stoi(${v}S);`);
        callArgs.push(v);
        break;
      case "long":
        mainBody.push(`    string ${v}S = __nextLine(); long long ${v} = ${v}S.empty() ? 0 : stoll(${v}S);`);
        callArgs.push(v);
        break;
      case "int_pair":
        mainBody.push(
          `    vector<int> ${v} = __parseInts(__nextLine());`,
          `    int ${v}_0 = ${v}.size() > 0 ? ${v}[0] : 0, ${v}_1 = ${v}.size() > 1 ? ${v}[1] : 0;`,
        );
        callArgs.push(`${v}_0`, `${v}_1`);
        break;
      case "int_array":
        mainBody.push(`    vector<int> ${v} = __parseInts(__nextLine());`);
        callArgs.push(v);
        break;
      case "string":
        mainBody.push(`    string ${v} = __nextLine();`);
        callArgs.push(v);
        break;
      case "string_array":
        mainBody.push(`    vector<string> ${v} = __parseWords(__nextLine());`);
        callArgs.push(v);
        break;
      case "int_matrix_square":
      case "intervals":
        mainBody.push(
          `    int ${v}N = stoi(__nextLine().empty() ? string("0") : __lines[__li - 1]);`,
          `    vector<vector<int>> ${v}(${v}N);`,
          `    for (int i = 0; i < ${v}N; ++i) ${v}[i] = __parseInts(__nextLine());`,
        );
        // Cleanly read N without double advancing
        mainBody.splice(
          mainBody.length - 3,
          3,
          `    string ${v}NS = __nextLine(); int ${v}N = ${v}NS.empty() ? 0 : stoi(${v}NS);`,
          `    vector<vector<int>> ${v}(${v}N);`,
          `    for (int i = 0; i < ${v}N; ++i) ${v}[i] = __parseInts(__nextLine());`,
        );
        callArgs.push(v);
        break;
      case "char_grid":
        mainBody.push(
          `    vector<int> ${v}Dims = __parseInts(__nextLine());`,
          `    int ${v}M = ${v}Dims.empty() ? 0 : ${v}Dims[0];`,
          `    vector<vector<char>> ${v};`,
          `    for (int i = 0; i < ${v}M; ++i) { string row = __nextLine(); ${v}.emplace_back(row.begin(), row.end()); }`,
        );
        callArgs.push(v);
        break;
      case "listnode":
        mainBody.push(`    ListNode* ${v} = __buildList(__parseInts(__nextLine()));`);
        callArgs.push(v);
        break;
      case "bst_and_pq":
        mainBody.push(
          `    TreeNode* ${v}Root = __buildBst(__parseWords(__nextLine()));`,
          `    vector<int> ${v}PQ = __parseInts(__nextLine());`,
          `    TreeNode* ${v}P = __findNode(${v}Root, ${v}PQ.size() > 0 ? ${v}PQ[0] : 0);`,
          `    TreeNode* ${v}Q = __findNode(${v}Root, ${v}PQ.size() > 1 ? ${v}PQ[1] : 0);`,
        );
        callArgs.push(`${v}Root`, `${v}P`, `${v}Q`);
        break;
    }
  });

  mainBody.push("    Solution __sol;");
  const callExpr = `__sol.${spec.method}(${callArgs.join(", ")})`;
  switch (spec.returns) {
    case "int":
    case "string":
      mainBody.push(`    cout << ${callExpr} << '\\n';`);
      break;
    case "double_5":
      mainBody.push(`    cout << fixed << setprecision(5) << ${callExpr} << '\\n';`);
      break;
    case "double_1":
      mainBody.push(`    cout << fixed << setprecision(1) << ${callExpr} << '\\n';`);
      break;
    case "bool":
      mainBody.push(`    cout << (${callExpr} ? "true" : "false") << '\\n';`);
      break;
    case "int_array":
      mainBody.push(
        `    vector<int> __ans = ${callExpr};`,
        `    for (size_t i = 0; i < __ans.size(); ++i) { if (i) cout << ' '; cout << __ans[i]; }`,
        `    cout << '\\n';`,
      );
      break;
    case "inplace_int_array":
      mainBody.push(
        `    ${callExpr};`,
        `    for (size_t i = 0; i < ${callArgs[0]}.size(); ++i) { if (i) cout << ' '; cout << ${callArgs[0]}[i]; }`,
        `    cout << '\\n';`,
      );
      break;
    case "diff_two_arrays":
      mainBody.push(
        `    vector<vector<int>> __ans = ${callExpr};`,
        `    for (int r = 0; r < 2; ++r) { if (r < (int)__ans.size() && !__ans[r].empty()) { for (size_t i = 0; i < __ans[r].size(); ++i) { if (i) cout << ' '; cout << __ans[r][i]; } } else { cout << "empty"; } cout << '\\n'; }`,
      );
      break;
    case "triplets_or_none":
      mainBody.push(
        `    vector<vector<int>> __ans = ${callExpr};`,
        `    if (__ans.empty()) { cout << "none\\n"; } else { for (const auto& row : __ans) { for (size_t i = 0; i < row.size(); ++i) { if (i) cout << ' '; cout << row[i]; } cout << '\\n'; } }`,
      );
      break;
    case "intervals":
      mainBody.push(
        `    vector<vector<int>> __ans = ${callExpr};`,
        `    for (const auto& row : __ans) { cout << row[0] << ' ' << row[1] << '\\n'; }`,
      );
      break;
    case "listnode":
      mainBody.push(
        `    ListNode* __ans = ${callExpr};`,
        `    bool __first = true; while (__ans) { if (!__first) cout << ' '; __first = false; cout << __ans->val; __ans = __ans->next; }`,
        `    cout << '\\n';`,
      );
      break;
    case "treenode_val":
      mainBody.push(`    TreeNode* __ans = ${callExpr}; cout << (__ans ? __ans->val : 0) << '\\n';`);
      break;
  }
  mainBody.push("    return 0;", "}");

  return `${preambles.join("\n")}\n\n${userCode}\n\n${helpers.join("\n")}\n\n${mainBody.join("\n")}\n`;
}

function buildJavaDriver(spec: ProblemHarnessSpec, userCode: string): string {
  const preambles = ["import java.io.*;", "import java.util.*;"];
  const extraClasses: string[] = [];

  if (needsListNode(spec)) {
    extraClasses.push("class ListNode { int val; ListNode next; ListNode(int val) { this.val = val; } }");
  }
  if (needsTreeNode(spec)) {
    extraClasses.push("class TreeNode { int val; TreeNode left; TreeNode right; TreeNode(int val) { this.val = val; } }");
  }

  const helpers: string[] = [
    '    static int[] __parseInts(String s) { String t = s.trim(); if (t.isEmpty()) return new int[0]; String[] p = t.split("\\\\s+"); int[] r = new int[p.length]; for (int i = 0; i < p.length; i++) r[i] = Integer.parseInt(p[i]); return r; }',
  ];
  if (needsListNode(spec)) {
    helpers.push(
      "    static ListNode __buildList(int[] arr) { ListNode d = new ListNode(0), c = d; for (int x : arr) { c.next = new ListNode(x); c = c.next; } return d.next; }",
    );
  }
  if (needsTreeNode(spec)) {
    helpers.push(
      '    static TreeNode __buildBst(String[] tokens) { if (tokens.length == 0 || tokens[0].equals("null")) return null; TreeNode root = new TreeNode(Integer.parseInt(tokens[0])); Queue<TreeNode> q = new ArrayDeque<>(); q.add(root); int i = 1; while (!q.isEmpty() && i < tokens.length) { TreeNode cur = q.poll(); if (i < tokens.length && !tokens[i].equals("null")) { cur.left = new TreeNode(Integer.parseInt(tokens[i])); q.add(cur.left); } i++; if (i < tokens.length && !tokens[i].equals("null")) { cur.right = new TreeNode(Integer.parseInt(tokens[i])); q.add(cur.right); } i++; } return root; }',
      "    static TreeNode __findNode(TreeNode root, int target) { if (root == null) return null; if (root.val == target) return root; TreeNode l = __findNode(root.left, target); return l != null ? l : __findNode(root.right, target); }",
    );
  }

  const mainBody: string[] = [
    "    public static void main(String[] args) throws Exception {",
    "        BufferedReader __br = new BufferedReader(new InputStreamReader(System.in));",
    "        List<String> __lines = new ArrayList<>();",
    "        String __line;",
    "        while ((__line = __br.readLine()) != null) __lines.add(__line);",
    '        while (!__lines.isEmpty() && __lines.get(__lines.size() - 1).isEmpty()) __lines.remove(__lines.size() - 1);',
    "        int[] __li = new int[]{0};",
  ];

  const nextLine = '(__li[0] < __lines.size() ? __lines.get(__li[0]++) : "")';
  const callArgs: string[] = [];

  spec.params.forEach((p, idx) => {
    const v = `__arg${idx}`;
    switch (p.kind) {
      case "int":
        mainBody.push(`        String ${v}S = ${nextLine}.trim(); int ${v} = ${v}S.isEmpty() ? 0 : Integer.parseInt(${v}S);`);
        callArgs.push(v);
        break;
      case "long":
        mainBody.push(`        String ${v}S = ${nextLine}.trim(); long ${v} = ${v}S.isEmpty() ? 0L : Long.parseLong(${v}S);`);
        callArgs.push(v);
        break;
      case "int_pair":
        mainBody.push(
          `        int[] ${v} = __parseInts(${nextLine});`,
          `        int ${v}_0 = ${v}.length > 0 ? ${v}[0] : 0, ${v}_1 = ${v}.length > 1 ? ${v}[1] : 0;`,
        );
        callArgs.push(`${v}_0`, `${v}_1`);
        break;
      case "int_array":
        mainBody.push(`        int[] ${v} = __parseInts(${nextLine});`);
        callArgs.push(v);
        break;
      case "string":
        mainBody.push(`        String ${v} = ${nextLine};`);
        callArgs.push(v);
        break;
      case "string_array":
        mainBody.push(
          `        String ${v}S = ${nextLine}.trim(); String[] ${v} = ${v}S.isEmpty() ? new String[0] : ${v}S.split("\\\\s+");`,
        );
        callArgs.push(v);
        break;
      case "int_matrix_square":
      case "intervals":
        mainBody.push(
          `        String ${v}NS = ${nextLine}.trim(); int ${v}N = ${v}NS.isEmpty() ? 0 : Integer.parseInt(${v}NS);`,
          `        int[][] ${v} = new int[${v}N][];`,
          `        for (int i = 0; i < ${v}N; i++) ${v}[i] = __parseInts(${nextLine});`,
        );
        callArgs.push(v);
        break;
      case "char_grid":
        mainBody.push(
          `        int[] ${v}Dims = __parseInts(${nextLine});`,
          `        int ${v}M = ${v}Dims.length > 0 ? ${v}Dims[0] : 0;`,
          `        char[][] ${v} = new char[${v}M][];`,
          `        for (int i = 0; i < ${v}M; i++) ${v}[i] = ${nextLine}.trim().toCharArray();`,
        );
        callArgs.push(v);
        break;
      case "listnode":
        mainBody.push(`        ListNode ${v} = __buildList(__parseInts(${nextLine}));`);
        callArgs.push(v);
        break;
      case "bst_and_pq":
        mainBody.push(
          `        String ${v}S = ${nextLine}.trim();`,
          `        TreeNode ${v}Root = __buildBst(${v}S.isEmpty() ? new String[0] : ${v}S.split("\\\\s+"));`,
          `        int[] ${v}PQ = __parseInts(${nextLine});`,
          `        TreeNode ${v}P = __findNode(${v}Root, ${v}PQ.length > 0 ? ${v}PQ[0] : 0);`,
          `        TreeNode ${v}Q = __findNode(${v}Root, ${v}PQ.length > 1 ? ${v}PQ[1] : 0);`,
        );
        callArgs.push(`${v}Root`, `${v}P`, `${v}Q`);
        break;
    }
  });

  mainBody.push("        Solution __sol = new Solution();");
  const callExpr = `__sol.${spec.method}(${callArgs.join(", ")})`;
  switch (spec.returns) {
    case "int":
    case "string":
      mainBody.push(`        System.out.println(${callExpr});`);
      break;
    case "double_5":
      mainBody.push(`        System.out.println(String.format(Locale.US, "%.5f", ${callExpr}));`);
      break;
    case "double_1":
      mainBody.push(`        System.out.println(String.format(Locale.US, "%.1f", ${callExpr}));`);
      break;
    case "bool":
      mainBody.push(`        System.out.println(${callExpr} ? "true" : "false");`);
      break;
    case "int_array":
      mainBody.push(
        `        int[] __ans = ${callExpr};`,
        `        StringBuilder __sb = new StringBuilder();`,
        `        for (int i = 0; i < __ans.length; i++) { if (i > 0) __sb.append(' '); __sb.append(__ans[i]); }`,
        `        System.out.println(__sb.toString());`,
      );
      break;
    case "inplace_int_array":
      mainBody.push(
        `        ${callExpr};`,
        `        StringBuilder __sb = new StringBuilder();`,
        `        for (int i = 0; i < ${callArgs[0]}.length; i++) { if (i > 0) __sb.append(' '); __sb.append(${callArgs[0]}[i]); }`,
        `        System.out.println(__sb.toString());`,
      );
      break;
    case "diff_two_arrays":
      mainBody.push(
        `        List<List<Integer>> __ans = ${callExpr};`,
        `        for (int r = 0; r < 2; r++) { if (r < __ans.size() && !__ans.get(r).isEmpty()) { StringBuilder __sb = new StringBuilder(); List<Integer> row = __ans.get(r); for (int i = 0; i < row.size(); i++) { if (i > 0) __sb.append(' '); __sb.append(row.get(i)); } System.out.println(__sb.toString()); } else { System.out.println("empty"); } }`,
      );
      break;
    case "triplets_or_none":
      mainBody.push(
        `        List<List<Integer>> __ans = ${callExpr};`,
        `        if (__ans.isEmpty()) { System.out.println("none"); } else { for (List<Integer> row : __ans) { StringBuilder __sb = new StringBuilder(); for (int i = 0; i < row.size(); i++) { if (i > 0) __sb.append(' '); __sb.append(row.get(i)); } System.out.println(__sb.toString()); } }`,
      );
      break;
    case "intervals":
      mainBody.push(
        `        int[][] __ans = ${callExpr};`,
        `        for (int[] row : __ans) { System.out.println(row[0] + " " + row[1]); }`,
      );
      break;
    case "listnode":
      mainBody.push(
        `        ListNode __ans = ${callExpr};`,
        `        StringBuilder __sb = new StringBuilder();`,
        `        while (__ans != null) { if (__sb.length() > 0) __sb.append(' '); __sb.append(__ans.val); __ans = __ans.next; }`,
        `        System.out.println(__sb.toString());`,
      );
      break;
    case "treenode_val":
      mainBody.push(`        TreeNode __ans = ${callExpr}; System.out.println(__ans != null ? __ans.val : 0);`);
      break;
  }
  mainBody.push("    }", "}");

  return [
    preambles.join("\n"),
    ...extraClasses,
    userCode,
    "public class Main {",
    ...helpers,
    ...mainBody,
  ].join("\n\n");
}

function wrapFallbackCode(language: PracticeLanguage, userCode: string): string {
  switch (language) {
    case "JavaScript":
      return `${userCode}\nif (typeof solution === "function") { console.log(solution("")); }`;
    case "Python":
      return `${userCode}\nif __name__ == "__main__":\n    pass\n`;
    case "C++":
      return `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\n${userCode}\n\nint main() { return 0; }\n`;
    case "Java":
      return `import java.util.*;\n\n${userCode}\n\npublic class Main { public static void main(String[] args) {} }\n`;
  }
}

/**
 * Wraps the user's LeetCode-style logic snippet in a hidden I/O driver matching the
 * problem's stdin/stdout format. Passes through untouched if the user already wrote a main/driver.
 */
export function wrapSolutionForExecution(
  slug: string,
  language: PracticeLanguage,
  userCode: string,
): string {
  if (alreadyHasEntryPoint(language, userCode)) {
    return userCode;
  }

  const spec = PROBLEM_HARNESS_SPECS[slug];
  if (!spec) {
    return wrapFallbackCode(language, userCode);
  }

  switch (language) {
    case "JavaScript":
      return buildJsDriver(spec, userCode);
    case "Python":
      return buildPyDriver(spec, userCode);
    case "C++":
      return buildCppDriver(spec, userCode);
    case "Java":
      return buildJavaDriver(spec, userCode);
  }
}
