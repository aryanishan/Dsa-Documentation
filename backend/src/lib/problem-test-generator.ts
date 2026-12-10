export type GeneratedTestCase = {
  input: string;
  expectedOutput: string;
  isHidden: boolean;
};

class SeededRng {
  private state: number;

  constructor(seed: string) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seed.length; i += 1) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    this.state = (h >>> 0) || 1;
  }

  next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  int(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  bool(prob = 0.5): boolean {
    return this.next() < prob;
  }

  pick<T>(items: readonly T[]): T {
    return items[this.int(0, items.length - 1)]!;
  }

  shuffle<T>(items: T[]): T[] {
    for (let i = items.length - 1; i > 0; i -= 1) {
      const j = this.int(0, i);
      const tmp = items[i]!;
      items[i] = items[j]!;
      items[j] = tmp;
    }
    return items;
  }
}

type ProblemSuiteBuilder = {
  baseCases: Array<{ input: string; expectedOutput: string }>;
  generateCase: (rng: SeededRng, index: number) => { input: string; expectedOutput: string };
};

const LOWER_ALPHA = "abcdefghijklmnopqrstuvwxyz";

function randomWord(rng: SeededRng, minLen: number, maxLen: number, alphabet = LOWER_ALPHA): string {
  const len = rng.int(minLen, maxLen);
  let out = "";
  for (let i = 0; i < len; i += 1) {
    out += alphabet[rng.int(0, alphabet.length - 1)];
  }
  return out;
}

const SUITES: Record<string, ProblemSuiteBuilder> = {
  "two-sum": {
    baseCases: [
      { input: "2 7 11 15\n9\n", expectedOutput: "0 1" },
      { input: "3 2 4\n6\n", expectedOutput: "1 2" },
      { input: "3 3\n6\n", expectedOutput: "0 1" },
      { input: "-1 -2 -3 -4 -5\n-8\n", expectedOutput: "2 4" },
    ],
    generateCase(rng, index) {
      const n = rng.int(2, Math.min(60, 4 + Math.floor(index / 10)));
      // Strictly increasing distinct values guarantee no collisions when we pick an isolated pair or verify uniqueness.
      const nums: number[] = [];
      let cur = rng.int(-50, 0);
      for (let i = 0; i < n; i += 1) {
        cur += rng.int(1, 20);
        nums.push(cur);
      }
      rng.shuffle(nums);
      let a = rng.int(0, n - 2);
      let b = rng.int(a + 1, n - 1);
      // Verify unique pair for target; fallback to deterministic unique-sum construction if collision exists.
      let target = nums[a]! + nums[b]!;
      const findPairs = (arr: number[], t: number) => {
        const pairs: Array<[number, number]> = [];
        for (let i = 0; i < arr.length; i += 1) {
          for (let j = i + 1; j < arr.length; j += 1) {
            if (arr[i]! + arr[j]! === t) pairs.push([i, j]);
          }
        }
        return pairs;
      };
      let pairs = findPairs(nums, target);
      if (pairs.length !== 1) {
        const big = 100000 + index * 7;
        nums[0] = big;
        nums[n - 1] = big + 1;
        a = 0;
        b = n - 1;
        target = nums[a]! + nums[b]!;
        pairs = [[a, b]];
      }
      return {
        input: `${nums.join(" ")}\n${target}\n`,
        expectedOutput: `${pairs[0]![0]} ${pairs[0]![1]}`,
      };
    },
  },

  "valid-parentheses": {
    baseCases: [
      { input: "()\n", expectedOutput: "true" },
      { input: "()[]{}\n", expectedOutput: "true" },
      { input: "(]\n", expectedOutput: "false" },
      { input: "([{}])\n", expectedOutput: "true" },
    ],
    generateCase(rng) {
      const pairs: Array<[string, string]> = [["(", ")"], ["[", "]"], ["{", "}"]];
      const makeValid = (depth: number): string => {
        if (depth <= 0) return "";
        const [o, c] = rng.pick(pairs);
        const inside = rng.bool(0.55) ? makeValid(depth - 1) : "";
        const after = rng.bool(0.45) ? makeValid(depth - 1) : "";
        return `${o}${inside}${c}${after}`;
      };
      let s = makeValid(rng.int(1, 5));
      if (!s) s = "()";
      if (s.length > 80) s = s.slice(0, 80);
      if (rng.bool(0.45)) {
        const chars = s.split("");
        const idx = rng.int(0, chars.length - 1);
        chars[idx] = rng.pick(["(", ")", "[", "]", "{", "}"]);
        s = chars.join("");
      }
      const stack: string[] = [];
      const match: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
      let ok = true;
      for (const ch of s) {
        if (ch === "(" || ch === "[" || ch === "{") stack.push(ch);
        else if (stack.pop() !== match[ch]) {
          ok = false;
          break;
        }
      }
      if (stack.length > 0) ok = false;
      return { input: `${s}\n`, expectedOutput: String(ok) };
    },
  },

  "lowest-common-ancestor-of-a-binary-search-tree": {
    baseCases: [
      { input: "6 2 8 0 4 7 9 null null 3 5\n2 8\n", expectedOutput: "6" },
      { input: "6 2 8 0 4 7 9 null null 3 5\n2 4\n", expectedOutput: "2" },
      { input: "2 1\n2 1\n", expectedOutput: "2" },
    ],
    generateCase(rng) {
      const count = rng.int(2, 31);
      const step = rng.int(2, 5);
      const vals = Array.from({ length: count }, (_, i) => (i + 1) * step);
      type Node = { val: number; left: Node | null; right: Node | null };
      const build = (lo: number, hi: number): Node | null => {
        if (lo > hi) return null;
        const mid = Math.floor((lo + hi) / 2);
        return { val: vals[mid]!, left: build(lo, mid - 1), right: build(mid + 1, hi) };
      };
      const root = build(0, vals.length - 1)!;
      const levelOrder: string[] = [];
      const q: Array<Node | null> = [root];
      while (q.length > 0) {
        const node = q.shift()!;
        if (!node) {
          levelOrder.push("null");
        } else {
          levelOrder.push(String(node.val));
          q.push(node.left, node.right);
        }
      }
      while (levelOrder[levelOrder.length - 1] === "null") levelOrder.pop();

      const p = rng.pick(vals);
      let qVal = rng.pick(vals);
      while (qVal === p) qVal = rng.pick(vals);

      let cur: Node | null = root;
      while (cur) {
        if (p < cur.val && qVal < cur.val) cur = cur.left;
        else if (p > cur.val && qVal > cur.val) cur = cur.right;
        else break;
      }

      return {
        input: `${levelOrder.join(" ")}\n${p} ${qVal}\n`,
        expectedOutput: String(cur!.val),
      };
    },
  },

  "maximum-average-subarray-i": {
    baseCases: [
      { input: "1 12 -5 -6 50 3\n4\n", expectedOutput: "12.75000" },
      { input: "5\n1\n", expectedOutput: "5.00000" },
      { input: "0 4 0 3 2\n1\n", expectedOutput: "4.00000" },
    ],
    generateCase(rng) {
      const n = rng.int(1, 50);
      const k = rng.int(1, n);
      const nums = Array.from({ length: n }, () => rng.int(-200, 200));
      let sum = 0;
      for (let i = 0; i < k; i += 1) sum += nums[i]!;
      let best = sum;
      for (let i = k; i < n; i += 1) {
        sum += nums[i]! - nums[i - k]!;
        if (sum > best) best = sum;
      }
      return {
        input: `${nums.join(" ")}\n${k}\n`,
        expectedOutput: (best / k).toFixed(5),
      };
    },
  },

  "merge-strings-alternately": {
    baseCases: [
      { input: "abc\npqr\n", expectedOutput: "apbqcr" },
      { input: "ab\npqrs\n", expectedOutput: "apbqrs" },
      { input: "abcd\npq\n", expectedOutput: "apbqcd" },
    ],
    generateCase(rng) {
      const w1 = randomWord(rng, 1, 25);
      const w2 = randomWord(rng, 1, 25);
      let out = "";
      const m = Math.max(w1.length, w2.length);
      for (let i = 0; i < m; i += 1) {
        if (i < w1.length) out += w1[i];
        if (i < w2.length) out += w2[i];
      }
      return { input: `${w1}\n${w2}\n`, expectedOutput: out };
    },
  },

  "can-place-flowers": {
    baseCases: [
      { input: "1 0 0 0 1\n1\n", expectedOutput: "true" },
      { input: "1 0 0 0 1\n2\n", expectedOutput: "false" },
      { input: "0 0 1 0 0\n2\n", expectedOutput: "true" },
    ],
    generateCase(rng) {
      const len = rng.int(1, 40);
      const bed: number[] = [];
      for (let i = 0; i < len; i += 1) {
        if ((i === 0 || bed[i - 1] === 0) && rng.bool(0.3)) bed.push(1);
        else bed.push(0);
      }
      const copy = [...bed];
      let placed = 0;
      for (let i = 0; i < copy.length; i += 1) {
        if (copy[i] === 0 && (i === 0 || copy[i - 1] === 0) && (i === copy.length - 1 || copy[i + 1] === 0)) {
          copy[i] = 1;
          placed += 1;
        }
      }
      const n = rng.int(0, Math.min(len, placed + 2));
      return {
        input: `${bed.join(" ")}\n${n}\n`,
        expectedOutput: String(placed >= n),
      };
    },
  },

  "find-the-highest-altitude": {
    baseCases: [
      { input: "-5 1 5 0 -7\n", expectedOutput: "1" },
      { input: "-4 -3 -2 -1 4 3 2\n", expectedOutput: "0" },
      { input: "2 3 -1 4\n", expectedOutput: "8" },
    ],
    generateCase(rng) {
      const n = rng.int(1, 45);
      const gain = Array.from({ length: n }, () => rng.int(-50, 50));
      let cur = 0;
      let best = 0;
      for (const g of gain) {
        cur += g;
        if (cur > best) best = cur;
      }
      return { input: `${gain.join(" ")}\n`, expectedOutput: String(best) };
    },
  },

  "unique-number-of-occurrences": {
    baseCases: [
      { input: "1 2 2 1 1 3\n", expectedOutput: "true" },
      { input: "1 2\n", expectedOutput: "false" },
      { input: "-3 0 1 -3 1 1 1 -3 10 0\n", expectedOutput: "true" },
    ],
    generateCase(rng) {
      const n = rng.int(1, 35);
      const arr = Array.from({ length: n }, () => rng.int(-10, 10));
      const counts = new Map<number, number>();
      for (const x of arr) counts.set(x, (counts.get(x) ?? 0) + 1);
      const unique = new Set(counts.values()).size === counts.size;
      return { input: `${arr.join(" ")}\n`, expectedOutput: String(unique) };
    },
  },

  "find-the-difference-of-two-arrays": {
    baseCases: [
      { input: "1 2 3\n2 4 6\n", expectedOutput: "1 3\n4 6" },
      { input: "1 2 3 3\n1 1 2 2\n", expectedOutput: "3\nempty" },
      { input: "5 6\n7 8\n", expectedOutput: "5 6\n7 8" },
    ],
    generateCase(rng) {
      const a = Array.from({ length: rng.int(1, 20) }, () => rng.int(-15, 15));
      const b = Array.from({ length: rng.int(1, 20) }, () => rng.int(-15, 15));
      const setA = new Set(a);
      const setB = new Set(b);
      const onlyA = Array.from(setA).filter((x) => !setB.has(x)).sort((x, y) => x - y);
      const onlyB = Array.from(setB).filter((x) => !setA.has(x)).sort((x, y) => x - y);
      return {
        input: `${a.join(" ")}\n${b.join(" ")}\n`,
        expectedOutput: `${onlyA.length ? onlyA.join(" ") : "empty"}\n${onlyB.length ? onlyB.join(" ") : "empty"}`,
      };
    },
  },

  "removing-stars-from-a-string": {
    baseCases: [
      { input: "leet**cod*e\n", expectedOutput: "lecoe" },
      { input: "ab*c*d\n", expectedOutput: "ad" },
      { input: "abc\n", expectedOutput: "abc" },
    ],
    generateCase(rng) {
      const len = rng.int(2, 40);
      const chars: string[] = [];
      let stackSize = 0;
      for (let i = 0; i < len; i += 1) {
        if (stackSize > 1 && rng.bool(0.35)) {
          chars.push("*");
          stackSize -= 1;
        } else {
          chars.push(LOWER_ALPHA[rng.int(0, 25)]!);
          stackSize += 1;
        }
      }
      const stack: string[] = [];
      for (const ch of chars) {
        if (ch === "*") stack.pop();
        else stack.push(ch);
      }
      return { input: `${chars.join("")}\n`, expectedOutput: stack.join("") };
    },
  },

  "recent-counter": {
    baseCases: [
      { input: "1 100 3001 3002\n", expectedOutput: "1 2 3 3" },
      { input: "10 20 30\n", expectedOutput: "1 2 3" },
      { input: "1 4000 8000\n", expectedOutput: "1 1 1" },
    ],
    generateCase(rng) {
      const n = rng.int(1, 30);
      const pings: number[] = [];
      let t = rng.int(1, 200);
      for (let i = 0; i < n; i += 1) {
        t += rng.int(1, 1500);
        pings.push(t);
      }
      const q: number[] = [];
      const ans: number[] = [];
      for (const p of pings) {
        q.push(p);
        while (q[0]! < p - 3000) q.shift();
        ans.push(q.length);
      }
      return { input: `${pings.join(" ")}\n`, expectedOutput: ans.join(" ") };
    },
  },

  "maximum-number-of-vowels-in-a-substring-of-given-length": {
    baseCases: [
      { input: "abciiidef\n3\n", expectedOutput: "3" },
      { input: "aeiou\n2\n", expectedOutput: "2" },
      { input: "leetcode\n3\n", expectedOutput: "2" },
    ],
    generateCase(rng) {
      const s = randomWord(rng, 1, 50);
      const k = rng.int(1, s.length);
      const isVowel = (ch: string) => "aeiou".includes(ch);
      let count = 0;
      for (let i = 0; i < k; i += 1) if (isVowel(s[i]!)) count += 1;
      let best = count;
      for (let i = k; i < s.length; i += 1) {
        if (isVowel(s[i]!)) count += 1;
        if (isVowel(s[i - k]!)) count -= 1;
        if (count > best) best = count;
      }
      return { input: `${s}\n${k}\n`, expectedOutput: String(best) };
    },
  },

  "max-number-of-k-sum-pairs": {
    baseCases: [
      { input: "1 2 3 4\n5\n", expectedOutput: "2" },
      { input: "3 1 3 4 3\n6\n", expectedOutput: "1" },
      { input: "2 2 2 2\n4\n", expectedOutput: "2" },
    ],
    generateCase(rng) {
      const n = rng.int(1, 40);
      const nums = Array.from({ length: n }, () => rng.int(1, 20));
      const k = rng.int(2, 30);
      const freq = new Map<number, number>();
      let ops = 0;
      for (const x of nums) {
        const need = k - x;
        const c = freq.get(need) ?? 0;
        if (c > 0) {
          ops += 1;
          freq.set(need, c - 1);
        } else {
          freq.set(x, (freq.get(x) ?? 0) + 1);
        }
      }
      return { input: `${nums.join(" ")}\n${k}\n`, expectedOutput: String(ops) };
    },
  },

  "equal-row-and-column-pairs": {
    baseCases: [
      { input: "3\n3 2 1\n1 7 6\n2 7 7\n", expectedOutput: "1" },
      { input: "4\n3 1 2 2\n1 4 4 5\n2 4 2 2\n2 4 2 2\n", expectedOutput: "3" },
      { input: "2\n1 1\n1 1\n", expectedOutput: "4" },
    ],
    generateCase(rng) {
      const n = rng.int(1, 10);
      const maxV = rng.int(2, 4);
      const grid = Array.from({ length: n }, () =>
        Array.from({ length: n }, () => rng.int(1, maxV)),
      );
      const rowCounts = new Map<string, number>();
      for (const row of grid) {
        const key = row.join(",");
        rowCounts.set(key, (rowCounts.get(key) ?? 0) + 1);
      }
      let ans = 0;
      for (let c = 0; c < n; c += 1) {
        const colKey = grid.map((r) => r[c]!).join(",");
        ans += rowCounts.get(colKey) ?? 0;
      }
      const rowsStr = grid.map((r) => r.join(" ")).join("\n");
      return { input: `${n}\n${rowsStr}\n`, expectedOutput: String(ans) };
    },
  },

  "successful-pairs-of-spells-and-potions": {
    baseCases: [
      { input: "5 1 3\n1 2 3 4 5\n7\n", expectedOutput: "4 0 3" },
      { input: "3 1 2\n8 5 8\n16\n", expectedOutput: "2 0 2" },
      { input: "10\n1 2 3\n20\n", expectedOutput: "2" },
    ],
    generateCase(rng) {
      const spells = Array.from({ length: rng.int(1, 20) }, () => rng.int(1, 25));
      const potions = Array.from({ length: rng.int(1, 25) }, () => rng.int(1, 25));
      const success = rng.int(1, 250);
      const sorted = [...potions].sort((a, b) => a - b);
      const res = spells.map((sp) => {
        let lo = 0;
        let hi = sorted.length;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (sp * sorted[mid]! >= success) hi = mid;
          else lo = mid + 1;
        }
        return sorted.length - lo;
      });
      return {
        input: `${spells.join(" ")}\n${potions.join(" ")}\n${success}\n`,
        expectedOutput: res.join(" "),
      };
    },
  },

  "add-two-numbers": {
    baseCases: [
      { input: "2 4 3\n5 6 4\n", expectedOutput: "7 0 8" },
      { input: "0\n0\n", expectedOutput: "0" },
      { input: "9 9 9 9 9 9 9\n9 9 9 9\n", expectedOutput: "8 9 9 9 0 0 0 1" },
    ],
    generateCase(rng) {
      const makeNum = () => {
        const len = rng.int(1, 18);
        if (len === 1) return [rng.int(0, 9)];
        const d = Array.from({ length: len - 1 }, () => rng.int(0, 9));
        d.push(rng.int(1, 9));
        return d;
      };
      const l1 = makeNum();
      const l2 = makeNum();
      const out: number[] = [];
      let carry = 0;
      for (let i = 0; i < Math.max(l1.length, l2.length) || carry > 0; i += 1) {
        const sum = (l1[i] ?? 0) + (l2[i] ?? 0) + carry;
        out.push(sum % 10);
        carry = Math.floor(sum / 10);
      }
      return { input: `${l1.join(" ")}\n${l2.join(" ")}\n`, expectedOutput: out.join(" ") };
    },
  },

  "longest-substring-without-repeating-characters": {
    baseCases: [
      { input: "abcabcbb\n", expectedOutput: "3" },
      { input: "bbbbb\n", expectedOutput: "1" },
      { input: "pwwkew\n", expectedOutput: "3" },
      { input: "dvdf\n", expectedOutput: "3" },
    ],
    generateCase(rng) {
      const alphabet = LOWER_ALPHA.slice(0, rng.int(3, 12));
      const s = randomWord(rng, 1, 50, alphabet);
      const last = new Map<string, number>();
      let left = 0;
      let best = 0;
      for (let right = 0; right < s.length; right += 1) {
        const ch = s[right]!;
        if ((last.get(ch) ?? -1) >= left) left = last.get(ch)! + 1;
        last.set(ch, right);
        best = Math.max(best, right - left + 1);
      }
      return { input: `${s}\n`, expectedOutput: String(best) };
    },
  },

  "median-of-two-sorted-arrays": {
    baseCases: [
      { input: "1 3\n2\n", expectedOutput: "2.0" },
      { input: "1 2\n3 4\n", expectedOutput: "2.5" },
      { input: "0 0\n0 0\n", expectedOutput: "0.0" },
    ],
    generateCase(rng) {
      const a = Array.from({ length: rng.int(1, 20) }, () => rng.int(-50, 50)).sort((x, y) => x - y);
      const b = Array.from({ length: rng.int(1, 20) }, () => rng.int(-50, 50)).sort((x, y) => x - y);
      const merged = [...a, ...b].sort((x, y) => x - y);
      const mid = merged.length >> 1;
      const median = merged.length % 2 === 1 ? merged[mid]! : (merged[mid - 1]! + merged[mid]!) / 2;
      return { input: `${a.join(" ")}\n${b.join(" ")}\n`, expectedOutput: median.toFixed(1) };
    },
  },

  "longest-palindromic-substring": {
    baseCases: [
      { input: "babad\n", expectedOutput: "bab" },
      { input: "cbbd\n", expectedOutput: "bb" },
      { input: "racecar\n", expectedOutput: "racecar" },
    ],
    generateCase(rng) {
      const s = randomWord(rng, 1, 40, "abcd");
      let bestStart = 0;
      let bestLen = 1;
      const expand = (l: number, r: number) => {
        while (l >= 0 && r < s.length && s[l] === s[r]) {
          if (r - l + 1 > bestLen) {
            bestLen = r - l + 1;
            bestStart = l;
          }
          l -= 1;
          r += 1;
        }
      };
      for (let i = 0; i < s.length; i += 1) {
        expand(i, i);
        expand(i, i + 1);
      }
      return { input: `${s}\n`, expectedOutput: s.slice(bestStart, bestStart + bestLen) };
    },
  },

  "palindrome-number": {
    baseCases: [
      { input: "121\n", expectedOutput: "true" },
      { input: "-121\n", expectedOutput: "false" },
      { input: "10\n", expectedOutput: "false" },
      { input: "0\n", expectedOutput: "true" },
    ],
    generateCase(rng) {
      let x: number;
      if (rng.bool(0.45)) {
        const half = String(rng.int(1, 9999));
        const rev = half.split("").reverse().join("");
        x = Number(rng.bool(0.5) ? half + rev : half + String(rng.int(0, 9)) + rev.slice(0));
        if (rng.bool(0.2)) x = -x;
      } else {
        x = rng.int(-100000, 100000);
      }
      const s = String(x);
      const ok = s === s.split("").reverse().join("");
      return { input: `${x}\n`, expectedOutput: String(ok) };
    },
  },

  "container-with-most-water": {
    baseCases: [
      { input: "1 8 6 2 5 4 8 3 7\n", expectedOutput: "49" },
      { input: "1 1\n", expectedOutput: "1" },
      { input: "4 3 2 1 4\n", expectedOutput: "16" },
    ],
    generateCase(rng) {
      const h = Array.from({ length: rng.int(2, 45) }, () => rng.int(0, 50));
      let l = 0;
      let r = h.length - 1;
      let best = 0;
      while (l < r) {
        best = Math.max(best, Math.min(h[l]!, h[r]!) * (r - l));
        if (h[l]! < h[r]!) l += 1;
        else r -= 1;
      }
      return { input: `${h.join(" ")}\n`, expectedOutput: String(best) };
    },
  },

  "3sum": {
    baseCases: [
      { input: "-1 0 1 2 -1 -4\n", expectedOutput: "-1 -1 2\n-1 0 1" },
      { input: "0 1 1\n", expectedOutput: "none" },
      { input: "0 0 0\n", expectedOutput: "0 0 0" },
    ],
    generateCase(rng) {
      const nums = Array.from({ length: rng.int(3, 18) }, () => rng.int(-8, 8));
      const sorted = [...nums].sort((a, b) => a - b);
      const triplets: string[] = [];
      for (let i = 0; i < sorted.length - 2; i += 1) {
        if (i > 0 && sorted[i] === sorted[i - 1]) continue;
        let l = i + 1;
        let r = sorted.length - 1;
        while (l < r) {
          const sum = sorted[i]! + sorted[l]! + sorted[r]!;
          if (sum === 0) {
            triplets.push(`${sorted[i]} ${sorted[l]} ${sorted[r]}`);
            while (l < r && sorted[l] === sorted[l + 1]) l += 1;
            while (l < r && sorted[r] === sorted[r - 1]) r -= 1;
            l += 1;
            r -= 1;
          } else if (sum < 0) {
            l += 1;
          } else {
            r -= 1;
          }
        }
      }
      return {
        input: `${nums.join(" ")}\n`,
        expectedOutput: triplets.length ? triplets.join("\n") : "none",
      };
    },
  },

  "search-in-rotated-sorted-array": {
    baseCases: [
      { input: "4 5 6 7 0 1 2\n0\n", expectedOutput: "4" },
      { input: "4 5 6 7 0 1 2\n3\n", expectedOutput: "-1" },
      { input: "1\n0\n", expectedOutput: "-1" },
    ],
    generateCase(rng) {
      const n = rng.int(1, 35);
      const sorted: number[] = [];
      let v = rng.int(-40, 0);
      for (let i = 0; i < n; i += 1) {
        v += rng.int(1, 6);
        sorted.push(v);
      }
      const rot = rng.int(0, n - 1);
      const rotated = [...sorted.slice(rot), ...sorted.slice(0, rot)];
      const target = rng.bool(0.65) ? rng.pick(rotated) : rng.int(-50, 200);
      const idx = rotated.indexOf(target);
      return { input: `${rotated.join(" ")}\n${target}\n`, expectedOutput: String(idx) };
    },
  },

  "trapping-rain-water": {
    baseCases: [
      { input: "0 1 0 2 1 0 1 3 2 1 2 1\n", expectedOutput: "6" },
      { input: "4 2 0 3 2 5\n", expectedOutput: "9" },
      { input: "3 0 2 0 4\n", expectedOutput: "7" },
    ],
    generateCase(rng) {
      const h = Array.from({ length: rng.int(1, 45) }, () => rng.int(0, 25));
      let l = 0;
      let r = h.length - 1;
      let lMax = 0;
      let rMax = 0;
      let water = 0;
      while (l < r) {
        if (h[l]! < h[r]!) {
          lMax = Math.max(lMax, h[l]!);
          water += lMax - h[l]!;
          l += 1;
        } else {
          rMax = Math.max(rMax, h[r]!);
          water += rMax - h[r]!;
          r -= 1;
        }
      }
      return { input: `${h.join(" ")}\n`, expectedOutput: String(water) };
    },
  },

  "group-anagrams": {
    baseCases: [
      { input: "eat tea tan ate nat bat\n", expectedOutput: "3" },
      { input: "a\n", expectedOutput: "1" },
      { input: "abc bca cab\n", expectedOutput: "1" },
    ],
    generateCase(rng) {
      const n = rng.int(1, 25);
      const bases = Array.from({ length: rng.int(1, 6) }, () => randomWord(rng, 2, 5, "abcd"));
      const words = Array.from({ length: n }, () => {
        const chars = rng.pick(bases).split("");
        return rng.shuffle(chars).join("");
      });
      const groups = new Set(words.map((w) => w.split("").sort().join("")));
      return { input: `${words.join(" ")}\n`, expectedOutput: String(groups.size) };
    },
  },

  "maximum-subarray": {
    baseCases: [
      { input: "-2 1 -3 4 -1 2 1 -5 4\n", expectedOutput: "6" },
      { input: "1\n", expectedOutput: "1" },
      { input: "5 4 -1 7 8\n", expectedOutput: "23" },
      { input: "-5 -2 -9\n", expectedOutput: "-2" },
    ],
    generateCase(rng) {
      const nums = Array.from({ length: rng.int(1, 45) }, () => rng.int(-50, 50));
      let cur = nums[0]!;
      let best = nums[0]!;
      for (let i = 1; i < nums.length; i += 1) {
        cur = Math.max(nums[i]!, cur + nums[i]!);
        best = Math.max(best, cur);
      }
      return { input: `${nums.join(" ")}\n`, expectedOutput: String(best) };
    },
  },

  "jump-game": {
    baseCases: [
      { input: "2 3 1 1 4\n", expectedOutput: "true" },
      { input: "3 2 1 0 4\n", expectedOutput: "false" },
      { input: "0\n", expectedOutput: "true" },
    ],
    generateCase(rng) {
      const n = rng.int(1, 35);
      const nums = Array.from({ length: n }, () => (rng.bool(0.25) ? 0 : rng.int(1, 5)));
      let reach = 0;
      let ok = true;
      for (let i = 0; i < n; i += 1) {
        if (i > reach) {
          ok = false;
          break;
        }
        reach = Math.max(reach, i + nums[i]!);
      }
      return { input: `${nums.join(" ")}\n`, expectedOutput: String(ok) };
    },
  },

  "merge-intervals": {
    baseCases: [
      { input: "4\n1 3\n2 6\n8 10\n15 18\n", expectedOutput: "1 6\n8 10\n15 18" },
      { input: "2\n1 4\n4 5\n", expectedOutput: "1 5" },
      { input: "2\n1 4\n2 3\n", expectedOutput: "1 4" },
    ],
    generateCase(rng) {
      const n = rng.int(1, 20);
      const raw = Array.from({ length: n }, () => {
        const s = rng.int(0, 40);
        const e = s + rng.int(0, 12);
        return [s, e] as [number, number];
      });
      const sorted = [...raw].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const merged: Array<[number, number]> = [];
      for (const [s, e] of sorted) {
        if (!merged.length || s > merged[merged.length - 1]![1]) {
          merged.push([s, e]);
        } else {
          merged[merged.length - 1]![1] = Math.max(merged[merged.length - 1]![1], e);
        }
      }
      return {
        input: `${n}\n${raw.map(([s, e]) => `${s} ${e}`).join("\n")}\n`,
        expectedOutput: merged.map(([s, e]) => `${s} ${e}`).join("\n"),
      };
    },
  },

  "climbing-stairs": {
    baseCases: [
      { input: "2\n", expectedOutput: "2" },
      { input: "3\n", expectedOutput: "3" },
      { input: "5\n", expectedOutput: "8" },
      { input: "10\n", expectedOutput: "89" },
    ],
    generateCase(rng, index) {
      const n = ((index + rng.int(0, 44)) % 45) + 1;
      let a = 1;
      let b = 1;
      for (let i = 2; i <= n; i += 1) {
        const next = a + b;
        a = b;
        b = next;
      }
      return { input: `${n}\n`, expectedOutput: String(b) };
    },
  },

  "best-time-to-buy-and-sell-stock": {
    baseCases: [
      { input: "7 1 5 3 6 4\n", expectedOutput: "5" },
      { input: "7 6 4 3 1\n", expectedOutput: "0" },
      { input: "2 4 1\n", expectedOutput: "2" },
    ],
    generateCase(rng) {
      const prices = Array.from({ length: rng.int(1, 45) }, () => rng.int(0, 100));
      let minP = prices[0]!;
      let best = 0;
      for (const p of prices) {
        minP = Math.min(minP, p);
        best = Math.max(best, p - minP);
      }
      return { input: `${prices.join(" ")}\n`, expectedOutput: String(best) };
    },
  },

  "valid-palindrome": {
    baseCases: [
      { input: "A man, a plan, a canal: Panama\n", expectedOutput: "true" },
      { input: "race a car\n", expectedOutput: "false" },
      { input: " \n", expectedOutput: "true" },
    ],
    generateCase(rng) {
      const noise = [" ", ", ", ": ", "!", "."];
      const core = randomWord(rng, 1, 12);
      const pal = core + (rng.bool(0.5) ? core.split("").reverse().join("") : randomWord(rng, 1, 6));
      let out = "";
      for (const ch of pal) {
        out += rng.bool(0.4) ? ch.toUpperCase() : ch;
        if (rng.bool(0.25)) out += rng.pick(noise);
      }
      const cleaned = out.toLowerCase().replace(/[^a-z0-9]/g, "");
      const ok = cleaned === cleaned.split("").reverse().join("");
      return { input: `${out}\n`, expectedOutput: String(ok) };
    },
  },

  "longest-consecutive-sequence": {
    baseCases: [
      { input: "100 4 200 1 3 2\n", expectedOutput: "4" },
      { input: "0 3 7 2 5 8 4 6 0 1\n", expectedOutput: "9" },
      { input: "1 0 1 2\n", expectedOutput: "3" },
    ],
    generateCase(rng) {
      const nums = Array.from({ length: rng.int(1, 40) }, () => rng.int(-20, 20));
      const set = new Set(nums);
      let best = 0;
      for (const x of set) {
        if (!set.has(x - 1)) {
          let len = 1;
          while (set.has(x + len)) len += 1;
          if (len > best) best = len;
        }
      }
      return { input: `${nums.join(" ")}\n`, expectedOutput: String(best) };
    },
  },

  "majority-element": {
    baseCases: [
      { input: "3 2 3\n", expectedOutput: "3" },
      { input: "2 2 1 1 1 2 2\n", expectedOutput: "2" },
      { input: "6 5 5\n", expectedOutput: "5" },
    ],
    generateCase(rng) {
      const n = rng.int(1, 35);
      const maj = rng.int(-50, 50);
      const majCount = Math.floor(n / 2) + 1;
      const arr = Array.from({ length: majCount }, () => maj);
      while (arr.length < n) arr.push(rng.int(-50, 50));
      rng.shuffle(arr);
      return { input: `${arr.join(" ")}\n`, expectedOutput: String(maj) };
    },
  },

  "house-robber": {
    baseCases: [
      { input: "1 2 3 1\n", expectedOutput: "4" },
      { input: "2 7 9 3 1\n", expectedOutput: "12" },
      { input: "2 1 1 2\n", expectedOutput: "4" },
    ],
    generateCase(rng) {
      const nums = Array.from({ length: rng.int(1, 35) }, () => rng.int(0, 100));
      let prev2 = 0;
      let prev1 = 0;
      for (const x of nums) {
        const cur = Math.max(prev1, prev2 + x);
        prev2 = prev1;
        prev1 = cur;
      }
      return { input: `${nums.join(" ")}\n`, expectedOutput: String(prev1) };
    },
  },

  "number-of-islands": {
    baseCases: [
      { input: "4 5\n11110\n11010\n11000\n00000\n", expectedOutput: "1" },
      { input: "4 5\n11000\n11000\n00100\n00011\n", expectedOutput: "3" },
      { input: "3 3\n101\n010\n101\n", expectedOutput: "5" },
    ],
    generateCase(rng) {
      const m = rng.int(1, 12);
      const n = rng.int(1, 12);
      const grid = Array.from({ length: m }, () =>
        Array.from({ length: n }, () => (rng.bool(0.45) ? "1" : "0")),
      );
      const vis = Array.from({ length: m }, () => Array<boolean>(n).fill(false));
      let islands = 0;
      for (let r = 0; r < m; r += 1) {
        for (let c = 0; c < n; c += 1) {
          if (grid[r]![c] === "1" && !vis[r]![c]) {
            islands += 1;
            const stack: Array<[number, number]> = [[r, c]];
            vis[r]![c] = true;
            while (stack.length) {
              const [cr, cc] = stack.pop()!;
              for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
                const nr = cr + dr;
                const nc = cc + dc;
                if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr]![nc] === "1" && !vis[nr]![nc]) {
                  vis[nr]![nc] = true;
                  stack.push([nr, nc]);
                }
              }
            }
          }
        }
      }
      return {
        input: `${m} ${n}\n${grid.map((row) => row.join("")).join("\n")}\n`,
        expectedOutput: String(islands),
      };
    },
  },

  "contains-duplicate": {
    baseCases: [
      { input: "1 2 3 1\n", expectedOutput: "true" },
      { input: "1 2 3 4\n", expectedOutput: "false" },
      { input: "1 1 1 3 3 4 3 2 4 2\n", expectedOutput: "true" },
    ],
    generateCase(rng) {
      const n = rng.int(1, 35);
      const nums = Array.from({ length: n }, () => rng.int(-25, 25));
      const dup = new Set(nums).size !== nums.length;
      return { input: `${nums.join(" ")}\n`, expectedOutput: String(dup) };
    },
  },

  "product-of-array-except-self": {
    baseCases: [
      { input: "1 2 3 4\n", expectedOutput: "24 12 8 6" },
      { input: "-1 1 0 -3 3\n", expectedOutput: "0 0 9 0 0" },
      { input: "2 3 4\n", expectedOutput: "12 8 6" },
    ],
    generateCase(rng) {
      const n = rng.int(2, 12);
      const nums = Array.from({ length: n }, () => rng.int(-5, 5));
      const out = Array<number>(n).fill(1);
      let prefix = 1;
      for (let i = 0; i < n; i += 1) {
        out[i] = prefix;
        prefix *= nums[i]!;
      }
      let suffix = 1;
      for (let i = n - 1; i >= 0; i -= 1) {
        out[i] = (out[i]! * suffix) || 0;
        suffix *= nums[i]!;
      }
      return { input: `${nums.join(" ")}\n`, expectedOutput: out.join(" ") };
    },
  },

  "valid-anagram": {
    baseCases: [
      { input: "anagram\nnagaram\n", expectedOutput: "true" },
      { input: "rat\ncar\n", expectedOutput: "false" },
      { input: "listen\nsilent\n", expectedOutput: "true" },
    ],
    generateCase(rng) {
      const s = randomWord(rng, 1, 25, "abcdef");
      const t = rng.bool(0.55)
        ? rng.shuffle(s.split("")).join("")
        : randomWord(rng, 1, 25, "abcdef");
      const ok = s.split("").sort().join("") === t.split("").sort().join("");
      return { input: `${s}\n${t}\n`, expectedOutput: String(ok) };
    },
  },

  "longest-increasing-subsequence": {
    baseCases: [
      { input: "10 9 2 5 3 7 101 18\n", expectedOutput: "4" },
      { input: "0 1 0 3 2 3\n", expectedOutput: "4" },
      { input: "7 7 7 7 7\n", expectedOutput: "1" },
    ],
    generateCase(rng) {
      const nums = Array.from({ length: rng.int(1, 35) }, () => rng.int(-20, 40));
      const tails: number[] = [];
      for (const x of nums) {
        let lo = 0;
        let hi = tails.length;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (tails[mid]! < x) lo = mid + 1;
          else hi = mid;
        }
        tails[lo] = x;
      }
      return { input: `${nums.join(" ")}\n`, expectedOutput: String(tails.length) };
    },
  },

  "coin-change": {
    baseCases: [
      { input: "1 2 5\n11\n", expectedOutput: "3" },
      { input: "2\n3\n", expectedOutput: "-1" },
      { input: "1\n0\n", expectedOutput: "0" },
    ],
    generateCase(rng) {
      const coins = Array.from(
        new Set(Array.from({ length: rng.int(1, 5) }, () => rng.int(1, 15))),
      );
      const amount = rng.int(0, 80);
      const dp = Array<number>(amount + 1).fill(Infinity);
      dp[0] = 0;
      for (let a = 1; a <= amount; a += 1) {
        for (const c of coins) {
          if (c <= a && dp[a - c]! + 1 < dp[a]!) {
            dp[a] = dp[a - c]! + 1;
          }
        }
      }
      const ans = Number.isFinite(dp[amount]!) ? dp[amount]! : -1;
      return { input: `${coins.join(" ")}\n${amount}\n`, expectedOutput: String(ans) };
    },
  },

  "subarray-sum-equals-k": {
    baseCases: [
      { input: "1 1 1\n2\n", expectedOutput: "2" },
      { input: "1 2 3\n3\n", expectedOutput: "2" },
      { input: "1 -1 0\n0\n", expectedOutput: "3" },
    ],
    generateCase(rng) {
      const nums = Array.from({ length: rng.int(1, 35) }, () => rng.int(-10, 10));
      const k = rng.int(-15, 15);
      const freq = new Map<number, number>([[0, 1]]);
      let sum = 0;
      let count = 0;
      for (const x of nums) {
        sum += x;
        count += freq.get(sum - k) ?? 0;
        freq.set(sum, (freq.get(sum) ?? 0) + 1);
      }
      return { input: `${nums.join(" ")}\n${k}\n`, expectedOutput: String(count) };
    },
  },

  "binary-search": {
    baseCases: [
      { input: "-1 0 3 5 9 12\n9\n", expectedOutput: "4" },
      { input: "-1 0 3 5 9 12\n2\n", expectedOutput: "-1" },
      { input: "5\n5\n", expectedOutput: "0" },
    ],
    generateCase(rng) {
      const n = rng.int(1, 40);
      const nums: number[] = [];
      let v = rng.int(-40, 0);
      for (let i = 0; i < n; i += 1) {
        v += rng.int(1, 6);
        nums.push(v);
      }
      const target = rng.bool(0.65) ? rng.pick(nums) : rng.int(-50, 200);
      return {
        input: `${nums.join(" ")}\n${target}\n`,
        expectedOutput: String(nums.indexOf(target)),
      };
    },
  },

  "daily-temperatures": {
    baseCases: [
      { input: "73 74 75 71 69 72 76 73\n", expectedOutput: "1 1 4 2 1 1 0 0" },
      { input: "30 40 50 60\n", expectedOutput: "1 1 1 0" },
      { input: "30 60 90\n", expectedOutput: "1 1 0" },
    ],
    generateCase(rng) {
      const temps = Array.from({ length: rng.int(1, 40) }, () => rng.int(30, 100));
      const ans = Array<number>(temps.length).fill(0);
      const stack: number[] = [];
      for (let i = 0; i < temps.length; i += 1) {
        while (stack.length && temps[i]! > temps[stack[stack.length - 1]!]!) {
          const prev = stack.pop()!;
          ans[prev] = i - prev;
        }
        stack.push(i);
      }
      return { input: `${temps.join(" ")}\n`, expectedOutput: ans.join(" ") };
    },
  },

  "longest-common-subsequence": {
    baseCases: [
      { input: "abcde\nace\n", expectedOutput: "3" },
      { input: "abc\nabc\n", expectedOutput: "3" },
      { input: "abc\ndef\n", expectedOutput: "0" },
    ],
    generateCase(rng) {
      const a = randomWord(rng, 1, 25, "abcdef");
      const b = randomWord(rng, 1, 25, "abcdef");
      const dp = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0));
      for (let i = 1; i <= a.length; i += 1) {
        for (let j = 1; j <= b.length; j += 1) {
          dp[i]![j] = a[i - 1] === b[j - 1]
            ? dp[i - 1]![j - 1]! + 1
            : Math.max(dp[i - 1]![j]!, dp[i]![j - 1]!);
        }
      }
      return { input: `${a}\n${b}\n`, expectedOutput: String(dp[a.length]![b.length]!) };
    },
  },

  "kth-largest-element-in-an-array": {
    baseCases: [
      { input: "3 2 1 5 6 4\n2\n", expectedOutput: "5" },
      { input: "3 2 3 1 2 4 5 5 6\n4\n", expectedOutput: "4" },
      { input: "1\n1\n", expectedOutput: "1" },
    ],
    generateCase(rng) {
      const n = rng.int(1, 40);
      const nums = Array.from({ length: n }, () => rng.int(-50, 50));
      const k = rng.int(1, n);
      const sorted = [...nums].sort((a, b) => b - a);
      return { input: `${nums.join(" ")}\n${k}\n`, expectedOutput: String(sorted[k - 1]!) };
    },
  },

  "find-minimum-in-rotated-sorted-array": {
    baseCases: [
      { input: "3 4 5 1 2\n", expectedOutput: "1" },
      { input: "4 5 6 7 0 1 2\n", expectedOutput: "0" },
      { input: "11 13 15 17\n", expectedOutput: "11" },
    ],
    generateCase(rng) {
      const n = rng.int(1, 35);
      const sorted: number[] = [];
      let v = rng.int(-40, 0);
      for (let i = 0; i < n; i += 1) {
        v += rng.int(1, 8);
        sorted.push(v);
      }
      const rot = rng.int(0, n - 1);
      const rotated = [...sorted.slice(rot), ...sorted.slice(0, rot)];
      return { input: `${rotated.join(" ")}\n`, expectedOutput: String(sorted[0]!) };
    },
  },

  "unique-paths": {
    baseCases: [
      { input: "3 7\n", expectedOutput: "28" },
      { input: "3 2\n", expectedOutput: "3" },
      { input: "1 5\n", expectedOutput: "1" },
    ],
    generateCase(rng) {
      const m = rng.int(1, 15);
      const n = rng.int(1, 15);
      const dp = Array<number>(n).fill(1);
      for (let r = 1; r < m; r += 1) {
        for (let c = 1; c < n; c += 1) {
          dp[c] = dp[c]! + dp[c - 1]!;
        }
      }
      return { input: `${m} ${n}\n`, expectedOutput: String(dp[n - 1]!) };
    },
  },

  "edit-distance": {
    baseCases: [
      { input: "horse\nros\n", expectedOutput: "3" },
      { input: "intention\nexecution\n", expectedOutput: "5" },
      { input: "abc\nabc\n", expectedOutput: "0" },
    ],
    generateCase(rng) {
      const w1 = randomWord(rng, 1, 18, "abcde");
      const w2 = randomWord(rng, 1, 18, "abcde");
      const dp = Array.from({ length: w1.length + 1 }, (_, i) =>
        Array.from({ length: w2.length + 1 }, (__, j) => (i === 0 ? j : j === 0 ? i : 0)),
      );
      for (let i = 1; i <= w1.length; i += 1) {
        for (let j = 1; j <= w2.length; j += 1) {
          dp[i]![j] = w1[i - 1] === w2[j - 1]
            ? dp[i - 1]![j - 1]!
            : 1 + Math.min(dp[i - 1]![j]!, dp[i]![j - 1]!, dp[i - 1]![j - 1]!);
        }
      }
      return { input: `${w1}\n${w2}\n`, expectedOutput: String(dp[w1.length]![w2.length]!) };
    },
  },

  "single-number": {
    baseCases: [
      { input: "2 2 1\n", expectedOutput: "1" },
      { input: "4 1 2 1 2\n", expectedOutput: "4" },
      { input: "1\n", expectedOutput: "1" },
    ],
    generateCase(rng) {
      const pairCount = rng.int(0, 18);
      const unique = rng.int(-50, 50);
      const nums = [unique];
      const used = new Set<number>([unique]);
      for (let i = 0; i < pairCount; i += 1) {
        let val = rng.int(-50, 50);
        while (used.has(val)) val += 1;
        used.add(val);
        nums.push(val, val);
      }
      rng.shuffle(nums);
      return { input: `${nums.join(" ")}\n`, expectedOutput: String(unique) };
    },
  },

  "missing-number": {
    baseCases: [
      { input: "3 0 1\n", expectedOutput: "2" },
      { input: "0 1\n", expectedOutput: "2" },
      { input: "9 6 4 2 3 5 7 0 1\n", expectedOutput: "8" },
    ],
    generateCase(rng) {
      const n = rng.int(1, 45);
      const missing = rng.int(0, n);
      const nums: number[] = [];
      for (let i = 0; i <= n; i += 1) {
        if (i !== missing) nums.push(i);
      }
      rng.shuffle(nums);
      return { input: `${nums.join(" ")}\n`, expectedOutput: String(missing) };
    },
  },

  "move-zeroes": {
    baseCases: [
      { input: "0 1 0 3 12\n", expectedOutput: "1 3 12 0 0" },
      { input: "0\n", expectedOutput: "0" },
      { input: "4 0 5 0 0 6\n", expectedOutput: "4 5 6 0 0 0" },
    ],
    generateCase(rng) {
      const nums = Array.from({ length: rng.int(1, 35) }, () => (rng.bool(0.35) ? 0 : rng.int(-20, 20)));
      const nonZero = nums.filter((x) => x !== 0);
      const zeros = Array<number>(nums.length - nonZero.length).fill(0);
      return {
        input: `${nums.join(" ")}\n`,
        expectedOutput: [...nonZero, ...zeros].join(" "),
      };
    },
  },
};

export const SUPPORTED_JUDGE_SLUGS = Object.keys(SUITES);

export function hasGeneratedTestSuite(slug: string): boolean {
  return Object.prototype.hasOwnProperty.call(SUITES, slug);
}

export function generateTestCasesForSlug(slug: string, count = 500): GeneratedTestCase[] {
  const suite = SUITES[slug];
  if (!suite) return [];

  const cases: GeneratedTestCase[] = suite.baseCases.slice(0, count).map((tc) => ({
    ...tc,
    isHidden: false,
  }));

  const rng = new SeededRng(slug);
  while (cases.length < count) {
    const generated = suite.generateCase(rng, cases.length);
    cases.push({
      ...generated,
      isHidden: true,
    });
  }

  return cases;
}
