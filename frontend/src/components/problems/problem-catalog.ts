import type { PracticeLanguage, PracticeProblem, ProblemDetailPatch } from "./problem-types";

function makeStarter(
  signatureComment: string,
  jsBody: string,
  pyBody: string,
  cppBody: string,
  javaBody: string,
): Record<PracticeLanguage, string> {
  return {
    JavaScript: `const fs = require("fs");\n\n// ${signatureComment}\n${jsBody}`,
    Python: `import sys\n\n# ${signatureComment}\n${pyBody}`,
    "C++": `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\n// ${signatureComment}\n${cppBody}`,
    Java: `import java.util.*;\n\n// ${signatureComment}\n${javaBody}`,
  };
}

const intArrayTargetStarter = makeStarter(
  "Input line 1: space-separated integers | line 2: target integer",
  `function solve(nums, target) {\n  // Write your solution here\n  return [];\n}\n\nconst lines = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);\nconst nums = lines[0] ? lines[0].trim().split(/\\s+/).map(Number) : [];\nconst target = Number(lines[1] ?? 0);\nconsole.log(solve(nums, target).join(" "));`,
  `def solve(nums: list[int], target: int) -> list[int]:\n    # Write your solution here\n    return []\n\nif __name__ == "__main__":\n    lines = sys.stdin.read().strip().splitlines()\n    nums = list(map(int, lines[0].split())) if lines and lines[0].strip() else []\n    target = int(lines[1]) if len(lines) > 1 else 0\n    print(" ".join(map(str, solve(nums, target))))`,
  `vector<int> solve(const vector<int>& nums, int target) {\n    // Write your solution here\n    return {};\n}\n\nint main() {\n    string line;\n    getline(cin, line);\n    vector<int> nums;\n    size_t pos = 0;\n    while (pos < line.size()) {\n        while (pos < line.size() && line[pos] == ' ') pos++;\n        if (pos >= line.size()) break;\n        size_t end = pos;\n        while (end < line.size() && line[end] != ' ') end++;\n        nums.push_back(stoi(line.substr(pos, end - pos)));\n        pos = end;\n    }\n    int target = 0;\n    cin >> target;\n    vector<int> ans = solve(nums, target);\n    for (size_t i = 0; i < ans.size(); ++i) {\n        if (i) cout << ' ';\n        cout << ans[i];\n    }\n    cout << '\\n';\n    return 0;\n}`,
  `public class Main {\n    static int[] solve(int[] nums, int target) {\n        // Write your solution here\n        return new int[0];\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String line = sc.hasNextLine() ? sc.nextLine().trim() : "";\n        String[] parts = line.isEmpty() ? new String[0] : line.split("\\\\s+");\n        int[] nums = new int[parts.length];\n        for (int i = 0; i < parts.length; i++) nums[i] = Integer.parseInt(parts[i]);\n        int target = sc.hasNextInt() ? sc.nextInt() : 0;\n        int[] ans = solve(nums, target);\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < ans.length; i++) {\n            if (i > 0) sb.append(' ');\n            sb.append(ans[i]);\n        }\n        System.out.println(sb.toString());\n    }\n}`,
);

const singleIntArrayToIntStarter = makeStarter(
  "Input: space-separated integers on one line",
  `function solve(nums) {\n  // Write your solution here\n  return 0;\n}\n\nconst raw = fs.readFileSync(0, "utf8").trim();\nconst nums = raw ? raw.split(/\\s+/).map(Number) : [];\nconsole.log(solve(nums));`,
  `def solve(nums: list[int]) -> int:\n    # Write your solution here\n    return 0\n\nif __name__ == "__main__":\n    raw = sys.stdin.read().strip()\n    nums = list(map(int, raw.split())) if raw else []\n    print(solve(nums))`,
  `int solve(const vector<int>& nums) {\n    // Write your solution here\n    return 0;\n}\n\nint main() {\n    vector<int> nums;\n    int x;\n    while (cin >> x) nums.push_back(x);\n    cout << solve(nums) << '\\n';\n    return 0;\n}`,
  `public class Main {\n    static int solve(int[] nums) {\n        // Write your solution here\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        List<Integer> list = new ArrayList<>();\n        while (sc.hasNextInt()) list.add(sc.nextInt());\n        int[] nums = list.stream().mapToInt(Integer::intValue).toArray();\n        System.out.println(solve(nums));\n    }\n}`,
);

const stringToStringOrBoolStarter = makeStarter(
  "Input: single string on stdin",
  `function solve(s) {\n  // Write your solution here\n  return s;\n}\n\nconst s = fs.readFileSync(0, "utf8").replace(/\\r?\\n$/, "");\nconsole.log(String(solve(s)));`,
  `def solve(s: str):\n    # Write your solution here\n    return s\n\nif __name__ == "__main__":\n    s = sys.stdin.read().rstrip("\\r\\n")\n    res = solve(s)\n    print(str(res).lower() if isinstance(res, bool) else res)`,
  `string solve(const string& s) {\n    // Write your solution here\n    return s;\n}\n\nint main() {\n    string s;\n    getline(cin, s);\n    cout << solve(s) << '\\n';\n    return 0;\n}`,
  `public class Main {\n    static String solve(String s) {\n        // Write your solution here\n        return s;\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.hasNextLine() ? sc.nextLine() : "";\n        System.out.println(solve(s));\n    }\n}`,
);

const twoLinesIntStarter = makeStarter(
  "Input: two lines (read via stdin)",
  `const lines = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);\n// Parse input from lines and print answer`,
  `lines = sys.stdin.read().strip().splitlines()\n# Parse input from lines and print answer`,
  `int main() {\n    // Read from cin / getline and print answer\n    return 0;\n}`,
  `public class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Read input and print answer\n    }\n}`,
);

/**
 * Brand-new classic DSA problems added on top of the existing catalog.
 */
export const additionalProblems: PracticeProblem[] = [
  {
    slug: "two-sum",
    number: 1,
    title: "Two Sum",
    difficulty: "Easy",
    tags: ["Array", "Hash Table"],
    acceptance: 52.8,
    description:
      "Given an array of integers `nums` and an integer `target`, return the 0-based indices of the two distinct elements such that they add up to `target`.\n\nYou may assume that each input has exactly one valid pair, and you cannot use the same element twice.\n\nStandard Input Format: Line 1 contains space-separated integers `nums`; Line 2 contains `target`. Print the two space-separated indices.",
    constraints: [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i] <= 10^9",
      "-10^9 <= target <= 10^9",
      "Only one valid answer exists.",
    ],
    examples: [
      {
        input: "nums = [2, 7, 11, 15], target = 9",
        output: "0 1",
        explanation: "Because nums[0] + nums[1] == 2 + 7 == 9, we return indices 0 and 1.",
      },
      {
        input: "nums = [3, 2, 4], target = 6",
        output: "1 2",
        explanation: "nums[1] + nums[2] == 2 + 4 == 6.",
      },
      {
        input: "nums = [3, 3], target = 6",
        output: "0 1",
        explanation: "Two distinct indices 0 and 1 sum to 6.",
      },
    ],
    hints: [
      "A brute-force nested loop checks all pairs in O(n^2) time.",
      "Store each seen value's index in a hash map so you can look up target - nums[i] in O(1) time.",
    ],
    starterCode: intArrayTargetStarter,
    testCases: [
      { input: "2 7 11 15\n9\n", expectedOutput: "0 1", isHidden: false },
      { input: "3 2 4\n6\n", expectedOutput: "1 2", isHidden: false },
      { input: "3 3\n6\n", expectedOutput: "0 1", isHidden: true },
      { input: "-1 -2 -3 -4 -5\n-8\n", expectedOutput: "2 4", isHidden: true },
    ],
    timeLimit: "1 sec",
    memoryLimit: "256 MB",
  },
  {
    slug: "valid-parentheses",
    number: 20,
    title: "Valid Parentheses",
    difficulty: "Easy",
    tags: ["String", "Stack"],
    acceptance: 40.9,
    description:
      "Given a string `s` containing only the characters `(`, `)`, `{`, `}`, `[`, and `]`, determine whether the input string is valid.\n\nA string is valid if open brackets are closed by the same type of brackets, open brackets are closed in the correct order, and every close bracket has a corresponding open bracket.\n\nStandard Input Format: A single line containing `s`. Print `true` or `false`.",
    constraints: [
      "1 <= s.length <= 10^4",
      "s consists only of parentheses characters '()[]{}'.",
    ],
    examples: [
      {
        input: 's = "()"',
        output: "true",
        explanation: "The single pair of parentheses opens and closes cleanly.",
      },
      {
        input: 's = "()[]{}"',
        output: "true",
        explanation: "Each bracket type opens and closes in valid nested order.",
      },
      {
        input: 's = "(]"',
        output: "false",
        explanation: "An opening '(' cannot be closed by ']'.",
      },
    ],
    hints: [
      "Use a stack to track unmatched opening brackets.",
      "When you see a closing bracket, check that the stack is non-empty and its top matches.",
    ],
    starterCode: stringToStringOrBoolStarter,
    testCases: [
      { input: "()\n", expectedOutput: "true", isHidden: false },
      { input: "()[]{}\n", expectedOutput: "true", isHidden: false },
      { input: "(]\n", expectedOutput: "false", isHidden: true },
      { input: "([{}])\n", expectedOutput: "true", isHidden: true },
    ],
    timeLimit: "1 sec",
    memoryLimit: "128 MB",
  },
  {
    slug: "lowest-common-ancestor-of-a-binary-search-tree",
    number: 235,
    title: "Lowest Common Ancestor of a Binary Search Tree",
    difficulty: "Medium",
    tags: ["Tree", "Depth-First Search", "Binary Search Tree", "Binary Tree"],
    acceptance: 65.1,
    description:
      "Given a Binary Search Tree (BST) and two node values `p` and `q` present in the tree, find their lowest common ancestor (LCA) — the deepest node that has both `p` and `q` as descendants (a node can be a descendant of itself).\n\nStandard Input Format: Line 1 contains level-order BST values (`null` for missing children); Line 2 contains `p` and `q`. Print the LCA value.",
    constraints: [
      "The number of nodes in the tree is in the range [2, 10^5].",
      "-10^9 <= Node.val <= 10^9",
      "All Node.val are unique.",
      "p != q and both exist in the BST.",
    ],
    examples: [
      {
        input: "root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 8",
        output: "6",
        explanation: "2 lies in the left subtree of 6 and 8 lies in the right subtree, so 6 is the split point.",
      },
      {
        input: "root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 4",
        output: "2",
        explanation: "4 is in the right subtree of 2, and a node is allowed to be a descendant of itself.",
      },
      {
        input: "root = [2,1], p = 2, q = 1",
        output: "2",
        explanation: "The root 2 is an ancestor of 1 and itself.",
      },
    ],
    hints: [
      "Use the BST ordering property: if both p and q are smaller than the current node, move left.",
      "If both are larger, move right; otherwise the current node is the LCA.",
    ],
    starterCode: twoLinesIntStarter,
    testCases: [
      { input: "6 2 8 0 4 7 9 null null 3 5\n2 8\n", expectedOutput: "6", isHidden: false },
      { input: "6 2 8 0 4 7 9 null null 3 5\n2 4\n", expectedOutput: "2", isHidden: false },
      { input: "2 1\n2 1\n", expectedOutput: "2", isHidden: true },
    ],
    timeLimit: "2 sec",
    memoryLimit: "256 MB",
  },
  {
    slug: "maximum-average-subarray-i",
    number: 643,
    title: "Maximum Average Subarray I",
    difficulty: "Easy",
    tags: ["Array", "Sliding Window"],
    acceptance: 43.4,
    description:
      "You are given an integer array `nums` consisting of `n` elements and an integer `k`. Find a contiguous subarray whose length is equal to `k` that has the maximum average value and return this value.\n\nStandard Input Format: Line 1 contains space-separated integers `nums`; Line 2 contains `k`. Print the maximum average rounded to 5 decimal places.",
    constraints: [
      "n == nums.length",
      "1 <= k <= n <= 10^5",
      "-10^4 <= nums[i] <= 10^4",
    ],
    examples: [
      {
        input: "nums = [1, 12, -5, -6, 50, 3], k = 4",
        output: "12.75000",
        explanation: "Maximum average is (12 - 5 - 6 + 50) / 4 = 51 / 4 = 12.75.",
      },
      {
        input: "nums = [5], k = 1",
        output: "5.00000",
        explanation: "Only one subarray of length 1 exists with value 5.",
      },
      {
        input: "nums = [0, 4, 0, 3, 2], k = 1",
        output: "4.00000",
        explanation: "The maximum single element is 4.",
      },
    ],
    hints: [
      "Maintain a fixed-size sliding window of length k.",
      "When sliding right by one position, add nums[i] and subtract nums[i - k] in O(1) time.",
    ],
    starterCode: intArrayTargetStarter,
    testCases: [
      { input: "1 12 -5 -6 50 3\n4\n", expectedOutput: "12.75000", isHidden: false },
      { input: "5\n1\n", expectedOutput: "5.00000", isHidden: false },
      { input: "0 4 0 3 2\n1\n", expectedOutput: "4.00000", isHidden: true },
    ],
    timeLimit: "1 sec",
    memoryLimit: "256 MB",
  },
  {
    slug: "merge-strings-alternately",
    number: 1768,
    title: "Merge Strings Alternately",
    difficulty: "Easy",
    tags: ["Two Pointers", "String"],
    acceptance: 80.1,
    description:
      "You are given two strings `word1` and `word2`. Merge the strings by adding letters in alternating order, starting with `word1`. If one string is longer than the other, append the remaining letters onto the end of the merged string.\n\nStandard Input Format: Line 1 is `word1`, Line 2 is `word2`.",
    constraints: [
      "1 <= word1.length, word2.length <= 100",
      "word1 and word2 consist of lowercase English letters.",
    ],
    examples: [
      {
        input: 'word1 = "abc", word2 = "pqr"',
        output: "apbqcr",
        explanation: "Characters alternate from word1 and word2: a, p, b, q, c, r.",
      },
      {
        input: 'word1 = "ab", word2 = "pqrs"',
        output: "apbqrs",
        explanation: "After exhausting word1, the remaining 'rs' from word2 is appended.",
      },
      {
        input: 'word1 = "abcd", word2 = "pq"',
        output: "apbqcd",
        explanation: "After exhausting word2, the remaining 'cd' from word1 is appended.",
      },
    ],
    hints: [
      "Use two pointers i and j starting at 0.",
      "Loop while i < word1.length or j < word2.length, appending when each index is in bounds.",
    ],
    starterCode: twoLinesIntStarter,
    testCases: [
      { input: "abc\npqr\n", expectedOutput: "apbqcr", isHidden: false },
      { input: "ab\npqrs\n", expectedOutput: "apbqrs", isHidden: false },
      { input: "abcd\npq\n", expectedOutput: "apbqcd", isHidden: true },
    ],
    timeLimit: "1 sec",
    memoryLimit: "128 MB",
  },
  {
    slug: "can-place-flowers",
    number: 605,
    title: "Can Place Flowers",
    difficulty: "Easy",
    tags: ["Array", "Greedy"],
    acceptance: 29.4,
    description:
      "You have a long flowerbed in which some plots are planted (`1`) and some are empty (`0`). Flowers cannot be planted in adjacent plots.\n\nGiven an integer array `flowerbed` and an integer `n`, return `true` if `n` new flowers can be planted without violating the no-adjacent-flowers rule, and `false` otherwise.\n\nStandard Input Format: Line 1 is space-separated `0`/`1` values; Line 2 is `n`.",
    constraints: [
      "1 <= flowerbed.length <= 2 * 10^4",
      "flowerbed[i] is 0 or 1.",
      "There are no two adjacent flowers in flowerbed initially.",
      "0 <= n <= flowerbed.length",
    ],
    examples: [
      {
        input: "flowerbed = [1, 0, 0, 0, 1], n = 1",
        output: "true",
        explanation: "One flower can be planted at index 2.",
      },
      {
        input: "flowerbed = [1, 0, 0, 0, 1], n = 2",
        output: "false",
        explanation: "At most 1 new flower can fit without being adjacent to an existing flower.",
      },
      {
        input: "flowerbed = [0, 0, 1, 0, 0], n = 2",
        output: "true",
        explanation: "Plant at indices 0 and 4.",
      },
    ],
    hints: [
      "Greedily plant a flower at the earliest empty plot whose left and right neighbors are both empty (or out of bounds).",
    ],
    starterCode: intArrayTargetStarter,
    testCases: [
      { input: "1 0 0 0 1\n1\n", expectedOutput: "true", isHidden: false },
      { input: "1 0 0 0 1\n2\n", expectedOutput: "false", isHidden: false },
      { input: "0 0 1 0 0\n2\n", expectedOutput: "true", isHidden: true },
    ],
    timeLimit: "1 sec",
    memoryLimit: "256 MB",
  },
  {
    slug: "find-the-highest-altitude",
    number: 1732,
    title: "Find the Highest Altitude",
    difficulty: "Easy",
    tags: ["Array", "Prefix Sum"],
    acceptance: 83.2,
    description:
      "A biker starts a road trip at point `0` with altitude `0`. You are given an integer array `gain` of length `n` where `gain[i]` is the net gain in altitude between points `i` and `i + 1`. Return the highest altitude reached.\n\nStandard Input Format: Space-separated integers `gain`.",
    constraints: [
      "n == gain.length",
      "1 <= n <= 100",
      "-100 <= gain[i] <= 100",
    ],
    examples: [
      {
        input: "gain = [-5, 1, 5, 0, -7]",
        output: "1",
        explanation: "Altitudes are [0, -5, -4, 1, 1, -6]. The highest is 1.",
      },
      {
        input: "gain = [-4, -3, -2, -1, 4, 3, 2]",
        output: "0",
        explanation: "Altitudes are [0, -4, -7, -9, -10, -6, -3, -1]. The highest is 0.",
      },
      {
        input: "gain = [2, 3, -1, 4]",
        output: "8",
        explanation: "Altitudes are [0, 2, 5, 4, 8]. The highest is 8.",
      },
    ],
    hints: [
      "Track the running prefix sum starting from 0 and keep the maximum value seen.",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "-5 1 5 0 -7\n", expectedOutput: "1", isHidden: false },
      { input: "-4 -3 -2 -1 4 3 2\n", expectedOutput: "0", isHidden: false },
      { input: "2 3 -1 4\n", expectedOutput: "8", isHidden: true },
    ],
    timeLimit: "1 sec",
    memoryLimit: "128 MB",
  },
  {
    slug: "unique-number-of-occurrences",
    number: 1207,
    title: "Unique Number of Occurrences",
    difficulty: "Easy",
    tags: ["Array", "Hash Table"],
    acceptance: 76.9,
    description:
      "Given an array of integers `arr`, return `true` if the number of occurrences of each value in the array is unique, or `false` otherwise.\n\nStandard Input Format: Space-separated integers `arr`. Print `true` or `false`.",
    constraints: [
      "1 <= arr.length <= 1000",
      "-1000 <= arr[i] <= 1000",
    ],
    examples: [
      {
        input: "arr = [1, 2, 2, 1, 1, 3]",
        output: "true",
        explanation: "1 occurs 3 times, 2 occurs 2 times, and 3 occurs 1 time — all frequencies are distinct.",
      },
      {
        input: "arr = [1, 2]",
        output: "false",
        explanation: "Both 1 and 2 occur 1 time.",
      },
      {
        input: "arr = [-3, 0, 1, -3, 1, 1, 1, -3, 10, 0]",
        output: "true",
        explanation: "Frequencies are 3, 2, 4, and 1, which are all unique.",
      },
    ],
    hints: [
      "Count element frequencies in a hash map, then check if the set of frequency values has the same size as the map.",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "1 2 2 1 1 3\n", expectedOutput: "true", isHidden: false },
      { input: "1 2\n", expectedOutput: "false", isHidden: false },
      { input: "-3 0 1 -3 1 1 1 -3 10 0\n", expectedOutput: "true", isHidden: true },
    ],
    timeLimit: "1 sec",
    memoryLimit: "128 MB",
  },
  {
    slug: "find-the-difference-of-two-arrays",
    number: 2215,
    title: "Find the Difference of Two Arrays",
    difficulty: "Easy",
    tags: ["Array", "Hash Table"],
    acceptance: 79.1,
    description:
      "Given two 0-indexed integer arrays `nums1` and `nums2`, return two sorted lists: distinct integers in `nums1` not present in `nums2`, and distinct integers in `nums2` not present in `nums1`.\n\nStandard Input Format: Line 1 is `nums1`, Line 2 is `nums2`. Print each result list on its own line (or `empty` if none).",
    constraints: [
      "1 <= nums1.length, nums2.length <= 1000",
      "-1000 <= nums1[i], nums2[i] <= 1000",
    ],
    examples: [
      {
        input: "nums1 = [1, 2, 3], nums2 = [2, 4, 6]",
        output: "1 3\n4 6",
        explanation: "1 and 3 are only in nums1; 4 and 6 are only in nums2.",
      },
      {
        input: "nums1 = [1, 2, 3, 3], nums2 = [1, 1, 2, 2]",
        output: "3\nempty",
        explanation: "3 is unique to nums1; nums2 has no elements absent from nums1.",
      },
      {
        input: "nums1 = [5, 6], nums2 = [7, 8]",
        output: "5 6\n7 8",
        explanation: "The two arrays are completely disjoint.",
      },
    ],
    hints: [
      "Insert both arrays into hash sets to deduplicate and query membership in O(1).",
    ],
    starterCode: twoLinesIntStarter,
    testCases: [
      { input: "1 2 3\n2 4 6\n", expectedOutput: "1 3\n4 6", isHidden: false },
      { input: "1 2 3 3\n1 1 2 2\n", expectedOutput: "3\nempty", isHidden: false },
      { input: "5 6\n7 8\n", expectedOutput: "5 6\n7 8", isHidden: true },
    ],
    timeLimit: "1 sec",
    memoryLimit: "128 MB",
  },
  {
    slug: "removing-stars-from-a-string",
    number: 2390,
    title: "Removing Stars From a String",
    difficulty: "Medium",
    tags: ["String", "Stack", "Simulation"],
    acceptance: 75.4,
    description:
      "You are given a string `s` containing lowercase English letters and `*`. In one operation, choose a star `*` in `s`, remove the closest non-star character to its left, and remove the star itself. Return the string after all stars have been removed.\n\nStandard Input Format: A single string `s`.",
    constraints: [
      "1 <= s.length <= 10^5",
      "s consists of lowercase English letters and '*'.",
      "The operation can always be performed validly.",
    ],
    examples: [
      {
        input: 's = "leet**cod*e"',
        output: "lecoe",
        explanation: "Removing '*' characters deletes 't', then 'e', and later 'd', leaving 'lecoe'.",
      },
      {
        input: 's = "erase*****"',
        output: "",
        explanation: "Every letter is removed by its matching '*', leaving an empty string.",
      },
      {
        input: 's = "ab*c*d"',
        output: "ad",
        explanation: "'b' and 'c' are removed, leaving 'ad'.",
      },
    ],
    hints: [
      "Maintain a character stack: push normal letters and pop the top letter whenever you encounter '*'.",
    ],
    starterCode: stringToStringOrBoolStarter,
    testCases: [
      { input: "leet**cod*e\n", expectedOutput: "lecoe", isHidden: false },
      { input: "ab*c*d\n", expectedOutput: "ad", isHidden: false },
      { input: "abc\n", expectedOutput: "abc", isHidden: true },
    ],
    timeLimit: "2 sec",
    memoryLimit: "256 MB",
  },
  {
    slug: "recent-counter",
    number: 933,
    title: "Number of Recent Calls",
    difficulty: "Easy",
    tags: ["Design", "Queue", "Data Stream"],
    acceptance: 75.2,
    description:
      "Design a `RecentCounter` class that counts the number of recent requests within the past `3000` milliseconds (`[t - 3000, t]` inclusive) for each strictly increasing timestamp `t`.\n\nStandard Input Format: Space-separated timestamps `t`. Print the count after each `ping(t)`.",
    constraints: [
      "1 <= t <= 10^9",
      "Each call uses a strictly larger value of t than previous calls.",
      "At most 10^4 calls will be made to ping.",
    ],
    examples: [
      {
        input: "pings = [1, 100, 3001, 3002]",
        output: "1 2 3 3",
        explanation: "At t=3002, timestamp 1 falls outside [2, 3002], so 3 requests remain.",
      },
      {
        input: "pings = [10, 20, 30]",
        output: "1 2 3",
        explanation: "All three pings lie within 3000 ms of each other.",
      },
      {
        input: "pings = [1, 4000, 8000]",
        output: "1 1 1",
        explanation: "Every ping expires before the next one arrives.",
      },
    ],
    hints: [
      "Store timestamps in a FIFO queue and dequeue elements older than t - 3000 on each ping.",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "1 100 3001 3002\n", expectedOutput: "1 2 3 3", isHidden: false },
      { input: "10 20 30\n", expectedOutput: "1 2 3", isHidden: false },
      { input: "1 4000 8000\n", expectedOutput: "1 1 1", isHidden: true },
    ],
    timeLimit: "1 sec",
    memoryLimit: "256 MB",
  },
  {
    slug: "maximum-number-of-vowels-in-a-substring-of-given-length",
    number: 1456,
    title: "Maximum Number of Vowels in a Substring of Given Length",
    difficulty: "Medium",
    tags: ["String", "Sliding Window"],
    acceptance: 58.6,
    description:
      "Given a string `s` and an integer `k`, return the maximum number of vowel letters (`a`, `e`, `i`, `o`, `u`) in any contiguous substring of `s` with length `k`.\n\nStandard Input Format: Line 1 is `s`; Line 2 is `k`.",
    constraints: [
      "1 <= s.length <= 10^5",
      "s consists of lowercase English letters.",
      "1 <= k <= s.length",
    ],
    examples: [
      {
        input: 's = "abciiidef", k = 3',
        output: "3",
        explanation: 'The substring "iii" contains 3 vowel letters.',
      },
      {
        input: 's = "aeiou", k = 2',
        output: "2",
        explanation: "Any substring of length 2 contains 2 vowels.",
      },
      {
        input: 's = "leetcode", k = 3',
        output: "2",
        explanation: '"lee", "eet", and "ode" each contain 2 vowels.',
      },
    ],
    hints: [
      "Slide a window of length k across s and update the current vowel count in O(1) per step.",
    ],
    starterCode: twoLinesIntStarter,
    testCases: [
      { input: "abciiidef\n3\n", expectedOutput: "3", isHidden: false },
      { input: "aeiou\n2\n", expectedOutput: "2", isHidden: false },
      { input: "leetcode\n3\n", expectedOutput: "2", isHidden: true },
    ],
    timeLimit: "2 sec",
    memoryLimit: "256 MB",
  },
  {
    slug: "max-number-of-k-sum-pairs",
    number: 1679,
    title: "Max Number of K-Sum Pairs",
    difficulty: "Medium",
    tags: ["Array", "Hash Table", "Two Pointers", "Sorting"],
    acceptance: 55.8,
    description:
      "You are given an integer array `nums` and an integer `k`. In one operation, you can pick two numbers from the array whose sum equals `k` and remove them. Return the maximum number of operations you can perform.\n\nStandard Input Format: Line 1 is space-separated `nums`; Line 2 is `k`.",
    constraints: [
      "1 <= nums.length <= 10^5",
      "1 <= nums[i] <= 10^9",
      "1 <= k <= 10^9",
    ],
    examples: [
      {
        input: "nums = [1, 2, 3, 4], k = 5",
        output: "2",
        explanation: "Remove (1, 4) and then (2, 3) for 2 total operations.",
      },
      {
        input: "nums = [3, 1, 3, 4, 3], k = 6",
        output: "1",
        explanation: "Only one pair of (3, 3) can be formed, leaving [1, 4, 3].",
      },
      {
        input: "nums = [2, 2, 2, 2], k = 4",
        output: "2",
        explanation: "Four 2s form two disjoint pairs summing to 4.",
      },
    ],
    hints: [
      "Sort the array and converge two pointers, or count unpaired elements in a hash map in one pass.",
    ],
    starterCode: intArrayTargetStarter,
    testCases: [
      { input: "1 2 3 4\n5\n", expectedOutput: "2", isHidden: false },
      { input: "3 1 3 4 3\n6\n", expectedOutput: "1", isHidden: false },
      { input: "2 2 2 2\n4\n", expectedOutput: "2", isHidden: true },
    ],
    timeLimit: "2 sec",
    memoryLimit: "256 MB",
  },
  {
    slug: "equal-row-and-column-pairs",
    number: 2352,
    title: "Equal Row and Column Pairs",
    difficulty: "Medium",
    tags: ["Array", "Hash Table", "Matrix", "Simulation"],
    acceptance: 70.6,
    description:
      "Given a 0-indexed `n x n` integer matrix `grid`, return the number of pairs `(ri, cj)` such that row `ri` and column `cj` contain the exact same sequence of integers.\n\nStandard Input Format: Line 1 is `n`; followed by `n` lines of `n` space-separated integers.",
    constraints: [
      "n == grid.length == grid[i].length",
      "1 <= n <= 200",
      "1 <= grid[i][j] <= 10^5",
    ],
    examples: [
      {
        input: "grid = [[3,2,1],[1,7,6],[2,7,7]]",
        output: "1",
        explanation: "Row 2 [2,7,7] matches Column 1 [2,7,7].",
      },
      {
        input: "grid = [[3,1,2,2],[1,4,4,5],[2,4,2,2],[2,4,2,2]]",
        output: "3",
        explanation: "(Row 0, Col 0), (Row 2, Col 2), and (Row 3, Col 2) match.",
      },
      {
        input: "grid = [[1,1],[1,1]]",
        output: "4",
        explanation: "All 2 rows match all 2 columns, yielding 2 * 2 = 4 pairs.",
      },
    ],
    hints: [
      "Serialize each row into a canonical key in a frequency map, then count matching column keys.",
    ],
    starterCode: twoLinesIntStarter,
    testCases: [
      { input: "3\n3 2 1\n1 7 6\n2 7 7\n", expectedOutput: "1", isHidden: false },
      { input: "4\n3 1 2 2\n1 4 4 5\n2 4 2 2\n2 4 2 2\n", expectedOutput: "3", isHidden: false },
      { input: "2\n1 1\n1 1\n", expectedOutput: "4", isHidden: true },
    ],
    timeLimit: "2 sec",
    memoryLimit: "256 MB",
  },
  {
    slug: "successful-pairs-of-spells-and-potions",
    number: 2300,
    title: "Successful Pairs of Spells and Potions",
    difficulty: "Medium",
    tags: ["Array", "Two Pointers", "Binary Search", "Sorting"],
    acceptance: 42.4,
    description:
      "You are given two positive integer arrays `spells` and `potions`, and an integer `success`. A spell and potion pair is considered successful if `spell * potion >= success`. For each spell, return the count of potions that form a successful pair with it.\n\nStandard Input Format: Line 1 is `spells`; Line 2 is `potions`; Line 3 is `success`.",
    constraints: [
      "1 <= spells.length, potions.length <= 10^5",
      "1 <= spells[i], potions[i] <= 10^5",
      "1 <= success <= 10^10",
    ],
    examples: [
      {
        input: "spells = [5, 1, 3], potions = [1, 2, 3, 4, 5], success = 7",
        output: "4 0 3",
        explanation: "5 pairs with [2,3,4,5] (4); 1 pairs with none (0); 3 pairs with [3,4,5] (3).",
      },
      {
        input: "spells = [3, 1, 2], potions = [8, 5, 8], success = 16",
        output: "2 0 2",
        explanation: "3 and 2 each pair successfully with the two 8s.",
      },
      {
        input: "spells = [10], potions = [1, 2, 3], success = 20",
        output: "2",
        explanation: "10 * 2 = 20 and 10 * 3 = 30 both meet success = 20.",
      },
    ],
    hints: [
      "Sort the potions array once, then use binary search for each spell to find the smallest potion >= ceil(success / spell).",
    ],
    starterCode: twoLinesIntStarter,
    testCases: [
      { input: "5 1 3\n1 2 3 4 5\n7\n", expectedOutput: "4 0 3", isHidden: false },
      { input: "3 1 2\n8 5 8\n16\n", expectedOutput: "2 0 2", isHidden: false },
      { input: "10\n1 2 3\n20\n", expectedOutput: "2", isHidden: true },
    ],
    timeLimit: "2 sec",
    memoryLimit: "256 MB",
  },
];

/**
 * Rich descriptions, constraints, 2-3 examples, and runnable test cases
 * enriching existing flagship problems in problem-data.ts.
 */
export const curatedProblemOverrides: Record<string, ProblemDetailPatch> = {
  "add-two-numbers": {
    description:
      "You are given two non-empty linked lists representing two non-negative integers. The digits are stored in reverse order, and each node contains a single digit.\n\nAdd the two numbers and return the sum as a linked list in the same reverse-digit order. Neither number has leading zeros except the number 0 itself.\n\nStandard Input Format: Line 1 contains space-separated digits of `l1`; Line 2 contains space-separated digits of `l2`. Print the resulting digits separated by spaces.",
    constraints: [
      "The number of nodes in each linked list is in the range [1, 100].",
      "0 <= Node.val <= 9",
      "It is guaranteed that the list represents a number without leading zeros.",
    ],
    examples: [
      {
        input: "l1 = [2, 4, 3], l2 = [5, 6, 4]",
        output: "7 0 8",
        explanation: "342 + 465 = 807, which in reverse order is [7, 0, 8].",
      },
      {
        input: "l1 = [0], l2 = [0]",
        output: "0",
        explanation: "0 + 0 = 0.",
      },
      {
        input: "l1 = [9, 9, 9, 9, 9, 9, 9], l2 = [9, 9, 9, 9]",
        output: "8 9 9 9 0 0 0 1",
        explanation: "9999999 + 9999 = 10009998, reversed as [8, 9, 9, 9, 0, 0, 0, 1].",
      },
    ],
    hints: [
      "Traverse both lists simultaneously while maintaining a carry variable initialized to 0.",
      "Do not forget to append a final node if carry > 0 after both lists finish.",
    ],
    starterCode: twoLinesIntStarter,
    testCases: [
      { input: "2 4 3\n5 6 4\n", expectedOutput: "7 0 8", isHidden: false },
      { input: "0\n0\n", expectedOutput: "0", isHidden: false },
      { input: "9 9 9 9 9 9 9\n9 9 9 9\n", expectedOutput: "8 9 9 9 0 0 0 1", isHidden: true },
    ],
  },
  "longest-substring-without-repeating-characters": {
    description:
      "Given a string `s`, find the length of the longest contiguous substring that contains no duplicate characters.\n\nStandard Input Format: A single line containing `s`. Print the maximum length.",
    constraints: [
      "0 <= s.length <= 5 * 10^4",
      "s consists of English letters, digits, symbols, and spaces.",
    ],
    examples: [
      {
        input: 's = "abcabcbb"',
        output: "3",
        explanation: 'The longest substring without repeating characters is "abc", of length 3.',
      },
      {
        input: 's = "bbbbb"',
        output: "1",
        explanation: 'Every distinct-character substring is "b", with length 1.',
      },
      {
        input: 's = "pwwkew"',
        output: "3",
        explanation: 'The answer is "wke" with length 3 ("pwke" is a subsequence, not a substring).',
      },
    ],
    hints: [
      "Use a sliding window [left, right] with a map from character to its most recent index.",
      "When a duplicate appears inside the current window, advance left directly past the previous occurrence.",
    ],
    starterCode: stringToStringOrBoolStarter,
    testCases: [
      { input: "abcabcbb\n", expectedOutput: "3", isHidden: false },
      { input: "bbbbb\n", expectedOutput: "1", isHidden: false },
      { input: "pwwkew\n", expectedOutput: "3", isHidden: true },
      { input: "dvdf\n", expectedOutput: "3", isHidden: true },
    ],
  },
  "median-of-two-sorted-arrays": {
    description:
      "Given two sorted integer arrays `nums1` and `nums2` of sizes `m` and `n`, return the median of the two sorted arrays. The overall run time complexity should be `O(log (m + n))`.\n\nStandard Input Format: Line 1 is `nums1`; Line 2 is `nums2`. Print the median (e.g. `2.0` or `2.5`).",
    constraints: [
      "0 <= m, n <= 1000",
      "1 <= m + n <= 2000",
      "-10^6 <= nums1[i], nums2[i] <= 10^6",
    ],
    examples: [
      {
        input: "nums1 = [1, 3], nums2 = [2]",
        output: "2.0",
        explanation: "Merged array is [1, 2, 3], whose median is 2.0.",
      },
      {
        input: "nums1 = [1, 2], nums2 = [3, 4]",
        output: "2.5",
        explanation: "Merged array is [1, 2, 3, 4], so median is (2 + 3) / 2 = 2.5.",
      },
      {
        input: "nums1 = [0, 0], nums2 = [0, 0]",
        output: "0.0",
        explanation: "All elements are 0, so the median is 0.0.",
      },
    ],
    hints: [
      "Binary search on the partition index of the smaller array so that the left half has (m + n + 1) / 2 elements.",
      "Ensure maxLeftA <= minRightB and maxLeftB <= minRightA.",
    ],
    starterCode: twoLinesIntStarter,
    testCases: [
      { input: "1 3\n2\n", expectedOutput: "2.0", isHidden: false },
      { input: "1 2\n3 4\n", expectedOutput: "2.5", isHidden: false },
      { input: "0 0\n0 0\n", expectedOutput: "0.0", isHidden: true },
    ],
  },
  "longest-palindromic-substring": {
    description:
      "Given a string `s`, return the longest palindromic substring in `s`. If multiple substrings share the maximum length, return the earliest one.\n\nStandard Input Format: Single line containing `s`.",
    constraints: [
      "1 <= s.length <= 1000",
      "s consists only of digits and English letters.",
    ],
    examples: [
      {
        input: 's = "babad"',
        output: "bab",
        explanation: '"aba" is also a valid palindrome of length 3.',
      },
      {
        input: 's = "cbbd"',
        output: "bb",
        explanation: 'The longest palindrome is "bb".',
      },
      {
        input: 's = "racecar"',
        output: "racecar",
        explanation: "The entire string is a palindrome.",
      },
    ],
    hints: [
      "Every palindrome expands symmetrically around either one center character (odd length) or two adjacent characters (even length).",
    ],
    starterCode: stringToStringOrBoolStarter,
    testCases: [
      { input: "babad\n", expectedOutput: "bab", isHidden: false },
      { input: "cbbd\n", expectedOutput: "bb", isHidden: false },
      { input: "racecar\n", expectedOutput: "racecar", isHidden: true },
    ],
  },
  "palindrome-number": {
    description:
      "Given an integer `x`, return `true` if `x` is a palindrome (reads the same forward and backward), and `false` otherwise. Solve it without converting the integer to a string if possible.\n\nStandard Input Format: A single integer `x`. Print `true` or `false`.",
    constraints: [
      "-2^31 <= x <= 2^31 - 1",
    ],
    examples: [
      {
        input: "x = 121",
        output: "true",
        explanation: "121 reads as 121 from left to right and from right to left.",
      },
      {
        input: "x = -121",
        output: "false",
        explanation: "Reading from left gives -121, while from right it becomes 121-.",
      },
      {
        input: "x = 10",
        output: "false",
        explanation: "Reads 01 from right to left, which is not equal to 10.",
      },
    ],
    hints: [
      "Negative numbers and positive numbers ending in 0 can never be palindromes.",
      "Reverse only half of the digits and compare with the remaining half to avoid overflow.",
    ],
    starterCode: stringToStringOrBoolStarter,
    testCases: [
      { input: "121\n", expectedOutput: "true", isHidden: false },
      { input: "-121\n", expectedOutput: "false", isHidden: false },
      { input: "10\n", expectedOutput: "false", isHidden: true },
      { input: "0\n", expectedOutput: "true", isHidden: true },
    ],
  },
  "container-with-most-water": {
    description:
      "You are given an integer array `height` of length `n`. There are `n` vertical lines drawn such that the two endpoints of the `i`-th line are `(i, 0)` and `(i, height[i])`.\n\nFind two lines that together with the x-axis form a container that holds the maximum amount of water, and return that maximum area.\n\nStandard Input Format: Space-separated heights.",
    constraints: [
      "n == height.length",
      "2 <= n <= 10^5",
      "0 <= height[i] <= 10^4",
    ],
    examples: [
      {
        input: "height = [1, 8, 6, 2, 5, 4, 8, 3, 7]",
        output: "49",
        explanation: "Lines at indices 1 (height 8) and 8 (height 7) hold min(8, 7) * (8 - 1) = 49.",
      },
      {
        input: "height = [1, 1]",
        output: "1",
        explanation: "Width is 1 and height is 1, giving area 1.",
      },
      {
        input: "height = [4, 3, 2, 1, 4]",
        output: "16",
        explanation: "Using the outermost lines of height 4 gives 4 * 4 = 16.",
      },
    ],
    hints: [
      "Start two pointers at the widest ends (left = 0, right = n - 1).",
      "Always move the pointer pointing to the shorter line inward, because moving the taller one can never increase the limiting height.",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "1 8 6 2 5 4 8 3 7\n", expectedOutput: "49", isHidden: false },
      { input: "1 1\n", expectedOutput: "1", isHidden: false },
      { input: "4 3 2 1 4\n", expectedOutput: "16", isHidden: true },
    ],
  },
  "3sum": {
    description:
      "Given an integer array `nums`, return all unique triplets `[nums[i], nums[j], nums[k]]` such that `i != j`, `i != k`, `j != k`, and `nums[i] + nums[j] + nums[k] == 0`.\n\nStandard Input Format: Space-separated integers `nums`. Print each sorted triplet on its own line (or `none` if none exist).",
    constraints: [
      "3 <= nums.length <= 3000",
      "-10^5 <= nums[i] <= 10^5",
    ],
    examples: [
      {
        input: "nums = [-1, 0, 1, 2, -1, -4]",
        output: "-1 -1 2\n-1 0 1",
        explanation: "The distinct triplets summing to 0 are [-1, -1, 2] and [-1, 0, 1].",
      },
      {
        input: "nums = [0, 1, 1]",
        output: "none",
        explanation: "The only triplet sums to 2 != 0.",
      },
      {
        input: "nums = [0, 0, 0]",
        output: "0 0 0",
        explanation: "The single triplet sums to 0.",
      },
    ],
    hints: [
      "Sort the array first so duplicate values are adjacent and can be skipped easily.",
      "Fix each nums[i] and run a two-pointer scan on the subarray (i + 1 .. n - 1).",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "-1 0 1 2 -1 -4\n", expectedOutput: "-1 -1 2\n-1 0 1", isHidden: false },
      { input: "0 1 1\n", expectedOutput: "none", isHidden: false },
      { input: "0 0 0\n", expectedOutput: "0 0 0", isHidden: true },
    ],
  },
  "search-in-rotated-sorted-array": {
    description:
      "There is an integer array `nums` sorted in ascending order (with distinct values) that has been rotated at an unknown pivot index. Given `nums` after rotation and an integer `target`, return the index of `target` if it is in `nums`, or `-1` otherwise, in `O(log n)` time.\n\nStandard Input Format: Line 1 is `nums`; Line 2 is `target`.",
    constraints: [
      "1 <= nums.length <= 5000",
      "-10^4 <= nums[i], target <= 10^4",
      "All values of nums are unique.",
    ],
    examples: [
      {
        input: "nums = [4, 5, 6, 7, 0, 1, 2], target = 0",
        output: "4",
        explanation: "0 is located at index 4.",
      },
      {
        input: "nums = [4, 5, 6, 7, 0, 1, 2], target = 3",
        output: "-1",
        explanation: "3 does not exist in nums.",
      },
      {
        input: "nums = [1], target = 0",
        output: "-1",
        explanation: "Single-element array does not contain 0.",
      },
    ],
    hints: [
      "At any midpoint mid, at least one of the two halves [left..mid] or [mid..right] is strictly sorted.",
      "Check if target lies inside the sorted half; if so, search there, otherwise search the other half.",
    ],
    starterCode: intArrayTargetStarter,
    testCases: [
      { input: "4 5 6 7 0 1 2\n0\n", expectedOutput: "4", isHidden: false },
      { input: "4 5 6 7 0 1 2\n3\n", expectedOutput: "-1", isHidden: false },
      { input: "1\n0\n", expectedOutput: "-1", isHidden: true },
    ],
  },
  "trapping-rain-water": {
    description:
      "Given `n` non-negative integers representing an elevation map where the width of each bar is `1`, compute how much water it can trap after raining.\n\nStandard Input Format: Space-separated bar heights.",
    constraints: [
      "n == height.length",
      "1 <= n <= 2 * 10^4",
      "0 <= height[i] <= 10^5",
    ],
    examples: [
      {
        input: "height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]",
        output: "6",
        explanation: "6 units of rainwater are trapped in the valleys between bars.",
      },
      {
        input: "height = [4, 2, 0, 3, 2, 5]",
        output: "9",
        explanation: "Water trapped at each bar is [0, 2, 4, 1, 2, 0], summing to 9.",
      },
      {
        input: "height = [3, 0, 2, 0, 4]",
        output: "7",
        explanation: "Water levels reach height 3 across the middle valleys: 3 + 1 + 3 = 7.",
      },
    ],
    hints: [
      "Water trapped at index i equals min(maxLeft[i], maxRight[i]) - height[i].",
      "You can optimize space to O(1) using two pointers from both ends tracking leftMax and rightMax.",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "0 1 0 2 1 0 1 3 2 1 2 1\n", expectedOutput: "6", isHidden: false },
      { input: "4 2 0 3 2 5\n", expectedOutput: "9", isHidden: false },
      { input: "3 0 2 0 4\n", expectedOutput: "7", isHidden: true },
    ],
  },
  "group-anagrams": {
    description:
      "Given an array of strings `strs`, group the anagrams together. Print the size of each group in ascending order (or the groups sorted lexicographically).\n\nStandard Input Format: Space-separated strings `strs`. Print the number of distinct anagram groups.",
    constraints: [
      "1 <= strs.length <= 10^4",
      "0 <= strs[i].length <= 100",
      "strs[i] consists of lowercase English letters.",
    ],
    examples: [
      {
        input: 'strs = ["eat", "tea", "tan", "ate", "nat", "bat"]',
        output: "3",
        explanation: 'There are 3 groups: ["bat"], ["nat","tan"], and ["ate","eat","tea"].',
      },
      {
        input: 'strs = ["a"]',
        output: "1",
        explanation: "Only one string forms 1 group.",
      },
      {
        input: 'strs = ["abc", "bca", "cab"]',
        output: "1",
        explanation: "All three strings are anagrams of each other.",
      },
    ],
    hints: [
      "Two strings are anagrams if and only if their sorted character sequences (or 26-letter frequency signatures) are identical.",
    ],
    starterCode: stringToStringOrBoolStarter,
    testCases: [
      { input: "eat tea tan ate nat bat\n", expectedOutput: "3", isHidden: false },
      { input: "a\n", expectedOutput: "1", isHidden: false },
      { input: "abc bca cab\n", expectedOutput: "1", isHidden: true },
    ],
  },
  "maximum-subarray": {
    description:
      "Given an integer array `nums`, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.\n\nStandard Input Format: Space-separated integers `nums`.",
    constraints: [
      "1 <= nums.length <= 10^5",
      "-10^4 <= nums[i] <= 10^4",
    ],
    examples: [
      {
        input: "nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]",
        output: "6",
        explanation: "The subarray [4, -1, 2, 1] has the largest sum 6.",
      },
      {
        input: "nums = [1]",
        output: "1",
        explanation: "Single-element subarray [1] has sum 1.",
      },
      {
        input: "nums = [5, 4, -1, 7, 8]",
        output: "23",
        explanation: "The entire array sums to 23.",
      },
    ],
    hints: [
      "Use Kadane's algorithm: current = max(nums[i], current + nums[i]).",
      "Track the global maximum across every index.",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "-2 1 -3 4 -1 2 1 -5 4\n", expectedOutput: "6", isHidden: false },
      { input: "1\n", expectedOutput: "1", isHidden: false },
      { input: "5 4 -1 7 8\n", expectedOutput: "23", isHidden: true },
      { input: "-5 -2 -9\n", expectedOutput: "-2", isHidden: true },
    ],
  },
  "jump-game": {
    description:
      "You are given an integer array `nums` where `nums[i]` represents your maximum jump length from index `i`. Initially positioned at index `0`, return `true` if you can reach the last index, or `false` otherwise.\n\nStandard Input Format: Space-separated non-negative integers `nums`. Print `true` or `false`.",
    constraints: [
      "1 <= nums.length <= 10^4",
      "0 <= nums[i] <= 10^5",
    ],
    examples: [
      {
        input: "nums = [2, 3, 1, 1, 4]",
        output: "true",
        explanation: "Jump 1 step from index 0 to 1, then 3 steps to the last index.",
      },
      {
        input: "nums = [3, 2, 1, 0, 4]",
        output: "false",
        explanation: "You always get stuck at index 3, whose maximum jump length is 0.",
      },
      {
        input: "nums = [0]",
        output: "true",
        explanation: "Already at the last index.",
      },
    ],
    hints: [
      "Maintain the farthest index reachable so far as you scan left to right.",
      "If current index > farthest reachable, return false immediately.",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "2 3 1 1 4\n", expectedOutput: "true", isHidden: false },
      { input: "3 2 1 0 4\n", expectedOutput: "false", isHidden: false },
      { input: "0\n", expectedOutput: "true", isHidden: true },
    ],
  },
  "merge-intervals": {
    description:
      "Given an array of intervals where `intervals[i] = [start_i, end_i]`, merge all overlapping intervals and return the non-overlapping intervals covering all input intervals.\n\nStandard Input Format: Line 1 is `n`; followed by `n` lines of `start end`. Print each merged interval `start end` on its own line.",
    constraints: [
      "1 <= intervals.length <= 10^4",
      "intervals[i].length == 2",
      "0 <= start_i <= end_i <= 10^4",
    ],
    examples: [
      {
        input: "intervals = [[1,3],[2,6],[8,10],[15,18]]",
        output: "1 6\n8 10\n15 18",
        explanation: "[1,3] and [2,6] overlap and merge into [1,6].",
      },
      {
        input: "intervals = [[1,4],[4,5]]",
        output: "1 5",
        explanation: "[1,4] and [4,5] touch at 4 and merge into [1,5].",
      },
      {
        input: "intervals = [[1,4],[2,3]]",
        output: "1 4",
        explanation: "[2,3] is completely contained inside [1,4].",
      },
    ],
    hints: [
      "Sort intervals by their start value.",
      "Merge the current interval into the last output interval whenever current.start <= last.end.",
    ],
    starterCode: twoLinesIntStarter,
    testCases: [
      { input: "4\n1 3\n2 6\n8 10\n15 18\n", expectedOutput: "1 6\n8 10\n15 18", isHidden: false },
      { input: "2\n1 4\n4 5\n", expectedOutput: "1 5", isHidden: false },
      { input: "2\n1 4\n2 3\n", expectedOutput: "1 4", isHidden: true },
    ],
  },
  "climbing-stairs": {
    description:
      "You are climbing a staircase that takes `n` steps to reach the top. Each time you can either climb `1` or `2` steps. Return the number of distinct ways you can climb to the top.\n\nStandard Input Format: Single integer `n`.",
    constraints: [
      "1 <= n <= 45",
    ],
    examples: [
      {
        input: "n = 2",
        output: "2",
        explanation: "Two ways: (1 + 1) or (2).",
      },
      {
        input: "n = 3",
        output: "3",
        explanation: "Three ways: (1 + 1 + 1), (1 + 2), or (2 + 1).",
      },
      {
        input: "n = 5",
        output: "8",
        explanation: "dp[5] = dp[4] + dp[3] = 5 + 3 = 8.",
      },
    ],
    hints: [
      "To reach step i, you must come from either step i - 1 or step i - 2.",
      "This forms the Fibonacci recurrence with O(1) space using two variables.",
    ],
    starterCode: stringToStringOrBoolStarter,
    testCases: [
      { input: "2\n", expectedOutput: "2", isHidden: false },
      { input: "3\n", expectedOutput: "3", isHidden: false },
      { input: "5\n", expectedOutput: "8", isHidden: true },
      { input: "10\n", expectedOutput: "89", isHidden: true },
    ],
  },
  "best-time-to-buy-and-sell-stock": {
    description:
      "You are given an array `prices` where `prices[i]` is the price of a stock on day `i`. Maximize your profit by choosing a single day to buy one stock and a future day to sell it. Return `0` if no profit is possible.\n\nStandard Input Format: Space-separated integers `prices`.",
    constraints: [
      "1 <= prices.length <= 10^5",
      "0 <= prices[i] <= 10^4",
    ],
    examples: [
      {
        input: "prices = [7, 1, 5, 3, 6, 4]",
        output: "5",
        explanation: "Buy on day 1 (price = 1) and sell on day 4 (price = 6) for profit 5.",
      },
      {
        input: "prices = [7, 6, 4, 3, 1]",
        output: "0",
        explanation: "Prices strictly decrease, so maximum profit is 0.",
      },
      {
        input: "prices = [2, 4, 1]",
        output: "2",
        explanation: "Buy at 2 and sell at 4 for profit 2.",
      },
    ],
    hints: [
      "Track the minimum price seen so far as you iterate left to right.",
      "At each day, compute prices[i] - minPrice and update maxProfit.",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "7 1 5 3 6 4\n", expectedOutput: "5", isHidden: false },
      { input: "7 6 4 3 1\n", expectedOutput: "0", isHidden: false },
      { input: "2 4 1\n", expectedOutput: "2", isHidden: true },
    ],
  },
  "valid-palindrome": {
    description:
      "A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.\n\nGiven a string `s`, print `true` if it is a palindrome, or `false` otherwise.",
    constraints: [
      "1 <= s.length <= 2 * 10^5",
      "s consists only of printable ASCII characters.",
    ],
    examples: [
      {
        input: 's = "A man, a plan, a canal: Panama"',
        output: "true",
        explanation: '"amanaplanacanalpanama" is a palindrome.',
      },
      {
        input: 's = "race a car"',
        output: "false",
        explanation: '"raceacar" is not a palindrome.',
      },
      {
        input: 's = " "',
        output: "true",
        explanation: "After removing non-alphanumeric characters, the empty string is a palindrome.",
      },
    ],
    hints: [
      "Use two pointers from the start and end of the string, skipping non-alphanumeric characters.",
    ],
    starterCode: stringToStringOrBoolStarter,
    testCases: [
      { input: "A man, a plan, a canal: Panama\n", expectedOutput: "true", isHidden: false },
      { input: "race a car\n", expectedOutput: "false", isHidden: false },
      { input: " \n", expectedOutput: "true", isHidden: true },
    ],
  },
  "longest-consecutive-sequence": {
    description:
      "Given an unsorted array of integers `nums`, return the length of the longest consecutive elements sequence in `O(n)` average time.\n\nStandard Input Format: Space-separated integers `nums`.",
    constraints: [
      "0 <= nums.length <= 10^5",
      "-10^9 <= nums[i] <= 10^9",
    ],
    examples: [
      {
        input: "nums = [100, 4, 200, 1, 3, 2]",
        output: "4",
        explanation: "The longest consecutive sequence is [1, 2, 3, 4], of length 4.",
      },
      {
        input: "nums = [0, 3, 7, 2, 5, 8, 4, 6, 0, 1]",
        output: "9",
        explanation: "Consecutive integers 0 through 8 have length 9.",
      },
      {
        input: "nums = [1, 0, 1, 2]",
        output: "3",
        explanation: "Distinct consecutive values 0, 1, 2 form a sequence of length 3.",
      },
    ],
    hints: [
      "Put all numbers in a hash set.",
      "Only start counting upward from x when x - 1 is NOT in the set, ensuring each sequence is scanned once.",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "100 4 200 1 3 2\n", expectedOutput: "4", isHidden: false },
      { input: "0 3 7 2 5 8 4 6 0 1\n", expectedOutput: "9", isHidden: false },
      { input: "1 0 1 2\n", expectedOutput: "3", isHidden: true },
    ],
  },
  "majority-element": {
    description:
      "Given an array `nums` of size `n`, return the majority element — the element that appears more than `floor(n / 2)` times. You may assume a majority element always exists.\n\nStandard Input Format: Space-separated integers `nums`.",
    constraints: [
      "n == nums.length",
      "1 <= n <= 5 * 10^4",
      "-10^9 <= nums[i] <= 10^9",
    ],
    examples: [
      {
        input: "nums = [3, 2, 3]",
        output: "3",
        explanation: "3 appears 2 times out of 3 elements (> 1.5).",
      },
      {
        input: "nums = [2, 2, 1, 1, 1, 2, 2]",
        output: "2",
        explanation: "2 appears 4 times out of 7 elements (> 3.5).",
      },
      {
        input: "nums = [6, 5, 5]",
        output: "5",
        explanation: "5 appears twice out of 3 elements.",
      },
    ],
    hints: [
      "Boyer-Moore Voting Algorithm solves this in O(n) time and O(1) extra space.",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "3 2 3\n", expectedOutput: "3", isHidden: false },
      { input: "2 2 1 1 1 2 2\n", expectedOutput: "2", isHidden: false },
      { input: "6 5 5\n", expectedOutput: "5", isHidden: true },
    ],
  },
  "house-robber": {
    description:
      "You are a professional robber planning to rob houses along a street. Each house has a non-negative amount of money stashed, and adjacent houses cannot be robbed on the same night because security alarms will trigger.\n\nGiven an integer array `nums` representing the money at each house, return the maximum amount you can rob.\n\nStandard Input Format: Space-separated integers `nums`.",
    constraints: [
      "1 <= nums.length <= 100",
      "0 <= nums[i] <= 400",
    ],
    examples: [
      {
        input: "nums = [1, 2, 3, 1]",
        output: "4",
        explanation: "Rob house 0 (1) and house 2 (3) for total 4.",
      },
      {
        input: "nums = [2, 7, 9, 3, 1]",
        output: "12",
        explanation: "Rob houses 0 (2), 2 (9), and 4 (1) for total 12.",
      },
      {
        input: "nums = [2, 1, 1, 2]",
        output: "4",
        explanation: "Rob houses 0 (2) and 3 (2) for total 4.",
      },
    ],
    hints: [
      "At house i, dp[i] = max(dp[i - 1], dp[i - 2] + nums[i]).",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "1 2 3 1\n", expectedOutput: "4", isHidden: false },
      { input: "2 7 9 3 1\n", expectedOutput: "12", isHidden: false },
      { input: "2 1 1 2\n", expectedOutput: "4", isHidden: true },
    ],
  },
  "number-of-islands": {
    description:
      "Given an `m x n` 2D binary grid representing a map of `'1'`s (land) and `'0'`s (water), return the number of islands. An island is surrounded by water and formed by connecting adjacent lands horizontally or vertically.\n\nStandard Input Format: Line 1 contains `m n`; followed by `m` rows of `'0'`/`'1'` strings.",
    constraints: [
      "1 <= m, n <= 300",
      "grid[i][j] is '0' or '1'.",
    ],
    examples: [
      {
        input: "grid = [\n  11110,\n  11010,\n  11000,\n  00000\n]",
        output: "1",
        explanation: "All land cells are connected orthogonally into 1 large island.",
      },
      {
        input: "grid = [\n  11000,\n  11000,\n  00100,\n  00011\n]",
        output: "3",
        explanation: "Top-left (4 cells), center (1 cell), and bottom-right (2 cells) form 3 islands.",
      },
      {
        input: "grid = [\n  101,\n  010,\n  101\n]",
        output: "5",
        explanation: "Diagonal land cells do not connect, yielding 5 separate islands.",
      },
    ],
    hints: [
      "Iterate over every cell; whenever you see unvisited '1', increment count and flood-fill its connected component via DFS or BFS.",
    ],
    starterCode: twoLinesIntStarter,
    testCases: [
      { input: "4 5\n11110\n11010\n11000\n00000\n", expectedOutput: "1", isHidden: false },
      { input: "4 5\n11000\n11000\n00100\n00011\n", expectedOutput: "3", isHidden: false },
      { input: "3 3\n101\n010\n101\n", expectedOutput: "5", isHidden: true },
    ],
  },
  "contains-duplicate": {
    description:
      "Given an integer array `nums`, print `true` if any value appears at least twice in the array, and `false` if every element is distinct.\n\nStandard Input Format: Space-separated integers `nums`.",
    constraints: [
      "1 <= nums.length <= 10^5",
      "-10^9 <= nums[i] <= 10^9",
    ],
    examples: [
      {
        input: "nums = [1, 2, 3, 1]",
        output: "true",
        explanation: "The value 1 appears twice.",
      },
      {
        input: "nums = [1, 2, 3, 4]",
        output: "false",
        explanation: "All elements are distinct.",
      },
      {
        input: "nums = [1, 1, 1, 3, 3, 4, 3, 2, 4, 2]",
        output: "true",
        explanation: "Multiple values repeat.",
      },
    ],
    hints: [
      "Insert elements into a hash set and return true as soon as an element is already present.",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "1 2 3 1\n", expectedOutput: "true", isHidden: false },
      { input: "1 2 3 4\n", expectedOutput: "false", isHidden: false },
      { input: "1 1 1 3 3 4 3 2 4 2\n", expectedOutput: "true", isHidden: true },
    ],
  },
  "product-of-array-except-self": {
    description:
      "Given an integer array `nums`, return an array `answer` such that `answer[i]` equals the product of all elements of `nums` except `nums[i]`, in `O(n)` time and without using the division operation.\n\nStandard Input Format: Space-separated integers `nums`.",
    constraints: [
      "2 <= nums.length <= 10^5",
      "-30 <= nums[i] <= 30",
      "The product of any prefix or suffix fits in a 32-bit integer.",
    ],
    examples: [
      {
        input: "nums = [1, 2, 3, 4]",
        output: "24 12 8 6",
        explanation: "Products excluding each index are [2*3*4, 1*3*4, 1*2*4, 1*2*3].",
      },
      {
        input: "nums = [-1, 1, 0, -3, 3]",
        output: "0 0 9 0 0",
        explanation: "Every index except index 2 includes the zero.",
      },
      {
        input: "nums = [2, 3, 4]",
        output: "12 8 6",
        explanation: "Products excluding each element are 12, 8, and 6.",
      },
    ],
    hints: [
      "Do a left-to-right pass storing prefix products in answer[i], then a right-to-left pass multiplying by a running suffix product.",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "1 2 3 4\n", expectedOutput: "24 12 8 6", isHidden: false },
      { input: "-1 1 0 -3 3\n", expectedOutput: "0 0 9 0 0", isHidden: false },
      { input: "2 3 4\n", expectedOutput: "12 8 6", isHidden: true },
    ],
  },
  "valid-anagram": {
    description:
      "Given two strings `s` and `t`, print `true` if `t` is an anagram of `s`, and `false` otherwise.\n\nStandard Input Format: Line 1 is `s`; Line 2 is `t`.",
    constraints: [
      "1 <= s.length, t.length <= 5 * 10^4",
      "s and t consist of lowercase English letters.",
    ],
    examples: [
      {
        input: 's = "anagram", t = "nagaram"',
        output: "true",
        explanation: "Both strings have the exact same character counts.",
      },
      {
        input: 's = "rat", t = "car"',
        output: "false",
        explanation: "'t' appears in rat while 'c' appears in car.",
      },
      {
        input: 's = "listen", t = "silent"',
        output: "true",
        explanation: "All 6 letters match in frequency.",
      },
    ],
    hints: [
      "Check if s.length == t.length, then count character frequencies in a 26-element array.",
    ],
    starterCode: twoLinesIntStarter,
    testCases: [
      { input: "anagram\nnagaram\n", expectedOutput: "true", isHidden: false },
      { input: "rat\ncar\n", expectedOutput: "false", isHidden: false },
      { input: "listen\nsilent\n", expectedOutput: "true", isHidden: true },
    ],
  },
  "longest-increasing-subsequence": {
    description:
      "Given an integer array `nums`, return the length of the longest strictly increasing subsequence.\n\nStandard Input Format: Space-separated integers `nums`.",
    constraints: [
      "1 <= nums.length <= 2500",
      "-10^4 <= nums[i] <= 10^4",
    ],
    examples: [
      {
        input: "nums = [10, 9, 2, 5, 3, 7, 101, 18]",
        output: "4",
        explanation: "The longest strictly increasing subsequence is [2, 3, 7, 101], length 4.",
      },
      {
        input: "nums = [0, 1, 0, 3, 2, 3]",
        output: "4",
        explanation: "[0, 1, 2, 3] has length 4.",
      },
      {
        input: "nums = [7, 7, 7, 7, 7]",
        output: "1",
        explanation: "Strictly increasing requires each element to be strictly greater than the previous.",
      },
    ],
    hints: [
      "DP takes O(n^2); patience sorting with binary search on a tails array achieves O(n log n).",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "10 9 2 5 3 7 101 18\n", expectedOutput: "4", isHidden: false },
      { input: "0 1 0 3 2 3\n", expectedOutput: "4", isHidden: false },
      { input: "7 7 7 7 7\n", expectedOutput: "1", isHidden: true },
    ],
  },
  "coin-change": {
    description:
      "You are given an integer array `coins` representing coin denominations and an integer `amount`. Return the fewest number of coins needed to make up `amount`, or `-1` if that amount cannot be formed.\n\nStandard Input Format: Line 1 is `coins`; Line 2 is `amount`.",
    constraints: [
      "1 <= coins.length <= 12",
      "1 <= coins[i] <= 2^31 - 1",
      "0 <= amount <= 10^4",
    ],
    examples: [
      {
        input: "coins = [1, 2, 5], amount = 11",
        output: "3",
        explanation: "11 = 5 + 5 + 1 uses 3 coins.",
      },
      {
        input: "coins = [2], amount = 3",
        output: "-1",
        explanation: "No combination of 2s sums to 3.",
      },
      {
        input: "coins = [1], amount = 0",
        output: "0",
        explanation: "0 coins are needed for amount 0.",
      },
    ],
    hints: [
      "Let dp[a] be the minimum coins for sum a, initialized to infinity (with dp[0] = 0).",
      "For each sum a from 1 to amount and each coin c <= a, update dp[a] = min(dp[a], dp[a - c] + 1).",
    ],
    starterCode: intArrayTargetStarter,
    testCases: [
      { input: "1 2 5\n11\n", expectedOutput: "3", isHidden: false },
      { input: "2\n3\n", expectedOutput: "-1", isHidden: false },
      { input: "1\n0\n", expectedOutput: "0", isHidden: true },
    ],
  },
  "subarray-sum-equals-k": {
    description:
      "Given an array of integers `nums` and an integer `k`, return the total number of contiguous subarrays whose sum equals `k`.\n\nStandard Input Format: Line 1 is `nums`; Line 2 is `k`.",
    constraints: [
      "1 <= nums.length <= 2 * 10^4",
      "-1000 <= nums[i] <= 1000",
      "-10^7 <= k <= 10^7",
    ],
    examples: [
      {
        input: "nums = [1, 1, 1], k = 2",
        output: "2",
        explanation: "Subarrays [1, 1] at indices [0..1] and [1..2] both sum to 2.",
      },
      {
        input: "nums = [1, 2, 3], k = 3",
        output: "2",
        explanation: "Subarrays [1, 2] and [3] sum to 3.",
      },
      {
        input: "nums = [1, -1, 0], k = 0",
        output: "3",
        explanation: "[1, -1], [0], and [1, -1, 0] all sum to 0.",
      },
    ],
    hints: [
      "Store prefix sum frequencies in a hash map (seeded with { 0: 1 }).",
      "At running sum s, add freq[s - k] to the answer before incrementing freq[s].",
    ],
    starterCode: intArrayTargetStarter,
    testCases: [
      { input: "1 1 1\n2\n", expectedOutput: "2", isHidden: false },
      { input: "1 2 3\n3\n", expectedOutput: "2", isHidden: false },
      { input: "1 -1 0\n0\n", expectedOutput: "3", isHidden: true },
    ],
  },
  "binary-search": {
    description:
      "Given an array of integers `nums` sorted in ascending order and an integer `target`, write a function to search `target` in `nums`. If `target` exists, return its 0-based index; otherwise return `-1`, in `O(log n)` time.\n\nStandard Input Format: Line 1 is `nums`; Line 2 is `target`.",
    constraints: [
      "1 <= nums.length <= 10^4",
      "-10^4 < nums[i], target < 10^4",
      "All integers in nums are unique and sorted in ascending order.",
    ],
    examples: [
      {
        input: "nums = [-1, 0, 3, 5, 9, 12], target = 9",
        output: "4",
        explanation: "9 exists in nums at index 4.",
      },
      {
        input: "nums = [-1, 0, 3, 5, 9, 12], target = 2",
        output: "-1",
        explanation: "2 does not exist in nums.",
      },
      {
        input: "nums = [5], target = 5",
        output: "0",
        explanation: "Single element matches at index 0.",
      },
    ],
    hints: [
      "Compute mid = left + Math.floor((right - left) / 2) and discard half the search space each iteration.",
    ],
    starterCode: intArrayTargetStarter,
    testCases: [
      { input: "-1 0 3 5 9 12\n9\n", expectedOutput: "4", isHidden: false },
      { input: "-1 0 3 5 9 12\n2\n", expectedOutput: "-1", isHidden: false },
      { input: "5\n5\n", expectedOutput: "0", isHidden: true },
    ],
  },
  "daily-temperatures": {
    description:
      "Given an array of integers `temperatures` representing daily temperatures, return an array `answer` where `answer[i]` is the number of days you have to wait after day `i` to get a warmer temperature (or `0` if none exists).\n\nStandard Input Format: Space-separated integers `temperatures`.",
    constraints: [
      "1 <= temperatures.length <= 10^5",
      "30 <= temperatures[i] <= 100",
    ],
    examples: [
      {
        input: "temperatures = [73, 74, 75, 71, 69, 72, 76, 73]",
        output: "1 1 4 2 1 1 0 0",
        explanation: "Wait 1 day after 73 for 74; wait 4 days after 75 for 76; last two days have no warmer day.",
      },
      {
        input: "temperatures = [30, 40, 50, 60]",
        output: "1 1 1 0",
        explanation: "Each day except the last is immediately followed by a warmer day.",
      },
      {
        input: "temperatures = [30, 60, 90]",
        output: "1 1 0",
        explanation: "Temperatures strictly increase.",
      },
    ],
    hints: [
      "Maintain a monotonically decreasing stack of indices.",
      "When the current temperature is warmer than stack.top(), pop that index and record i - prevIndex.",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "73 74 75 71 69 72 76 73\n", expectedOutput: "1 1 4 2 1 1 0 0", isHidden: false },
      { input: "30 40 50 60\n", expectedOutput: "1 1 1 0", isHidden: false },
      { input: "30 60 90\n", expectedOutput: "1 1 0", isHidden: true },
    ],
  },
  "longest-common-subsequence": {
    description:
      "Given two strings `text1` and `text2`, return the length of their longest common subsequence. If there is no common subsequence, return `0`.\n\nStandard Input Format: Line 1 is `text1`; Line 2 is `text2`.",
    constraints: [
      "1 <= text1.length, text2.length <= 1000",
      "text1 and text2 consist of only lowercase English characters.",
    ],
    examples: [
      {
        input: 'text1 = "abcde", text2 = "ace"',
        output: "3",
        explanation: 'The longest common subsequence is "ace", of length 3.',
      },
      {
        input: 'text1 = "abc", text2 = "abc"',
        output: "3",
        explanation: 'The entire string "abc" is common.',
      },
      {
        input: 'text1 = "abc", text2 = "def"',
        output: "0",
        explanation: "No characters match.",
      },
    ],
    hints: [
      "Use a 2D DP table where dp[i][j] is the LCS of text1[0..i-1] and text2[0..j-1].",
      "If text1[i-1] == text2[j-1], dp[i][j] = 1 + dp[i-1][j-1]; else max(dp[i-1][j], dp[i][j-1]).",
    ],
    starterCode: twoLinesIntStarter,
    testCases: [
      { input: "abcde\nace\n", expectedOutput: "3", isHidden: false },
      { input: "abc\nabc\n", expectedOutput: "3", isHidden: false },
      { input: "abc\ndef\n", expectedOutput: "0", isHidden: true },
    ],
  },
  "kth-largest-element-in-an-array": {
    description:
      "Given an integer array `nums` and an integer `k`, return the `k`-th largest element in the array (note: sorted order, not the `k`-th distinct element).\n\nStandard Input Format: Line 1 is `nums`; Line 2 is `k`.",
    constraints: [
      "1 <= k <= nums.length <= 10^5",
      "-10^4 <= nums[i] <= 10^4",
    ],
    examples: [
      {
        input: "nums = [3, 2, 1, 5, 6, 4], k = 2",
        output: "5",
        explanation: "Sorted descending: [6, 5, 4, 3, 2, 1]; the 2nd largest is 5.",
      },
      {
        input: "nums = [3, 2, 3, 1, 2, 4, 5, 5, 6], k = 4",
        output: "4",
        explanation: "Sorted descending: [6, 5, 5, 4, ...]; the 4th largest is 4.",
      },
      {
        input: "nums = [1], k = 1",
        output: "1",
        explanation: "The 1st largest of [1] is 1.",
      },
    ],
    hints: [
      "Maintain a min-heap of size k, or use Quickselect for O(n) average time.",
    ],
    starterCode: intArrayTargetStarter,
    testCases: [
      { input: "3 2 1 5 6 4\n2\n", expectedOutput: "5", isHidden: false },
      { input: "3 2 3 1 2 4 5 5 6\n4\n", expectedOutput: "4", isHidden: false },
      { input: "1\n1\n", expectedOutput: "1", isHidden: true },
    ],
  },
  "find-minimum-in-rotated-sorted-array": {
    description:
      "Suppose an array of length `n` sorted in ascending order is rotated between `1` and `n` times. Given the rotated array `nums` of unique elements, return the minimum element in `O(log n)` time.\n\nStandard Input Format: Space-separated integers `nums`.",
    constraints: [
      "n == nums.length",
      "1 <= n <= 5000",
      "-5000 <= nums[i] <= 5000",
      "All integers of nums are unique.",
    ],
    examples: [
      {
        input: "nums = [3, 4, 5, 1, 2]",
        output: "1",
        explanation: "Original sorted array [1, 2, 3, 4, 5] rotated 3 times; minimum is 1.",
      },
      {
        input: "nums = [4, 5, 6, 7, 0, 1, 2]",
        output: "0",
        explanation: "Original [0, 1, 2, 4, 5, 6, 7] rotated 4 times; minimum is 0.",
      },
      {
        input: "nums = [11, 13, 15, 17]",
        output: "11",
        explanation: "Not rotated (or rotated n times); minimum is 11.",
      },
    ],
    hints: [
      "Compare nums[mid] with nums[right]: if nums[mid] > nums[right], the minimum must lie in [mid + 1, right].",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "3 4 5 1 2\n", expectedOutput: "1", isHidden: false },
      { input: "4 5 6 7 0 1 2\n", expectedOutput: "0", isHidden: false },
      { input: "11 13 15 17\n", expectedOutput: "11", isHidden: true },
    ],
  },
  "unique-paths": {
    description:
      "A robot sits at the top-left corner `(0, 0)` of an `m x n` grid and wants to reach the bottom-right corner `(m - 1, n - 1)`. The robot can only move either down or right at any point. Return the total number of unique paths.\n\nStandard Input Format: Two space-separated integers `m n`.",
    constraints: [
      "1 <= m, n <= 100",
      "The answer is guaranteed to be <= 2 * 10^9.",
    ],
    examples: [
      {
        input: "m = 3, n = 7",
        output: "28",
        explanation: "There are C(8, 2) = 28 distinct paths across a 3x7 grid.",
      },
      {
        input: "m = 3, n = 2",
        output: "3",
        explanation: "Three paths: Right->Down->Down, Down->Down->Right, Down->Right->Down.",
      },
      {
        input: "m = 1, n = 5",
        output: "1",
        explanation: "Only one row means only one possible path (all right).",
      },
    ],
    hints: [
      "dp[r][c] = dp[r - 1][c] + dp[r][c - 1], or compute the binomial coefficient C(m + n - 2, m - 1).",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "3 7\n", expectedOutput: "28", isHidden: false },
      { input: "3 2\n", expectedOutput: "3", isHidden: false },
      { input: "1 5\n", expectedOutput: "1", isHidden: true },
    ],
  },
  "edit-distance": {
    description:
      "Given two strings `word1` and `word2`, return the minimum number of operations required to convert `word1` to `word2` using single-character insert, delete, or replace operations.\n\nStandard Input Format: Line 1 is `word1`; Line 2 is `word2`.",
    constraints: [
      "0 <= word1.length, word2.length <= 500",
      "word1 and word2 consist of lowercase English letters.",
    ],
    examples: [
      {
        input: 'word1 = "horse", word2 = "ros"',
        output: "3",
        explanation: "horse -> rorse (replace h->r) -> rose (remove r) -> ros (remove e).",
      },
      {
        input: 'word1 = "intention", word2 = "execution"',
        output: "5",
        explanation: "5 edits transform 'intention' into 'execution'.",
      },
      {
        input: 'word1 = "abc", word2 = "abc"',
        output: "0",
        explanation: "Identical strings require 0 edits.",
      },
    ],
    hints: [
      "dp[i][j] = minimum edits to convert word1[0..i-1] to word2[0..j-1].",
      "If characters match, dp[i][j] = dp[i-1][j-1]; otherwise 1 + min(insert, delete, replace).",
    ],
    starterCode: twoLinesIntStarter,
    testCases: [
      { input: "horse\nros\n", expectedOutput: "3", isHidden: false },
      { input: "intention\nexecution\n", expectedOutput: "5", isHidden: false },
      { input: "abc\nabc\n", expectedOutput: "0", isHidden: true },
    ],
  },
  "single-number": {
    description:
      "Given a non-empty array of integers `nums` where every element appears twice except for one, find and return that single unique element in `O(n)` time and `O(1)` extra space.\n\nStandard Input Format: Space-separated integers `nums`.",
    constraints: [
      "1 <= nums.length <= 3 * 10^4",
      "-3 * 10^4 <= nums[i] <= 3 * 10^4",
      "Every element appears twice except for one element which appears once.",
    ],
    examples: [
      {
        input: "nums = [2, 2, 1]",
        output: "1",
        explanation: "2 appears twice and 1 appears once.",
      },
      {
        input: "nums = [4, 1, 2, 1, 2]",
        output: "4",
        explanation: "1 and 2 cancel out, leaving 4.",
      },
      {
        input: "nums = [1]",
        output: "1",
        explanation: "Only one element is present.",
      },
    ],
    hints: [
      "Bitwise XOR satisfies a ^ a = 0 and a ^ 0 = a, so XORing all elements leaves the unique number.",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "2 2 1\n", expectedOutput: "1", isHidden: false },
      { input: "4 1 2 1 2\n", expectedOutput: "4", isHidden: false },
      { input: "1\n", expectedOutput: "1", isHidden: true },
    ],
  },
  "missing-number": {
    description:
      "Given an array `nums` containing `n` distinct numbers in the range `[0, n]`, return the only number in the range that is missing from the array.\n\nStandard Input Format: Space-separated integers `nums`.",
    constraints: [
      "n == nums.length",
      "1 <= n <= 10^4",
      "0 <= nums[i] <= n",
      "All numbers in nums are unique.",
    ],
    examples: [
      {
        input: "nums = [3, 0, 1]",
        output: "2",
        explanation: "n = 3, range [0..3] is missing 2.",
      },
      {
        input: "nums = [0, 1]",
        output: "2",
        explanation: "n = 2, range [0..2] is missing 2.",
      },
      {
        input: "nums = [9, 6, 4, 2, 3, 5, 7, 0, 1]",
        output: "8",
        explanation: "n = 9, range [0..9] is missing 8.",
      },
    ],
    hints: [
      "Subtract the actual sum from n * (n + 1) / 2, or XOR all indices [0..n] with all values.",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "3 0 1\n", expectedOutput: "2", isHidden: false },
      { input: "0 1\n", expectedOutput: "2", isHidden: false },
      { input: "9 6 4 2 3 5 7 0 1\n", expectedOutput: "8", isHidden: true },
    ],
  },
  "move-zeroes": {
    description:
      "Given an integer array `nums`, move all `0`s to the end of it while maintaining the relative order of the non-zero elements in-place.\n\nStandard Input Format: Space-separated integers `nums`.",
    constraints: [
      "1 <= nums.length <= 10^4",
      "-2^31 <= nums[i] <= 2^31 - 1",
    ],
    examples: [
      {
        input: "nums = [0, 1, 0, 3, 12]",
        output: "1 3 12 0 0",
        explanation: "Non-zero elements [1, 3, 12] keep their order followed by the two 0s.",
      },
      {
        input: "nums = [0]",
        output: "0",
        explanation: "Single zero stays 0.",
      },
      {
        input: "nums = [4, 0, 5, 0, 0, 6]",
        output: "4 5 6 0 0 0",
        explanation: "Non-zero order [4, 5, 6] is preserved.",
      },
    ],
    hints: [
      "Maintain a write pointer for the next non-zero position and swap whenever the read pointer sees a non-zero element.",
    ],
    starterCode: singleIntArrayToIntStarter,
    testCases: [
      { input: "0 1 0 3 12\n", expectedOutput: "1 3 12 0 0", isHidden: false },
      { input: "0\n", expectedOutput: "0", isHidden: false },
      { input: "4 0 5 0 0 6\n", expectedOutput: "4 5 6 0 0 0", isHidden: true },
    ],
  },
};
