export type Leetcode25Problem = {
  name: string;
  url: string;
};

export type Leetcode25Group = {
  pattern: string;
  problems: Leetcode25Problem[];
};

export const leetcode25: Leetcode25Group[] = [
  {
    pattern: "Arrays & Hashing",
    problems: [
      {
        name: "Two Sum",
        url: "https://leetcode.com/problems/two-sum/",
      },
      {
        name: "Product of Array Except Self",
        url: "https://leetcode.com/problems/product-of-array-except-self/",
      },
      {
        name: "Longest Consecutive Sequence",
        url: "https://leetcode.com/problems/longest-consecutive-sequence/",
      },
    ],
  },
  {
    pattern: "Two Pointers",
    problems: [
      { name: "3Sum", url: "https://leetcode.com/problems/3sum/" },
      {
        name: "Container With Most Water",
        url: "https://leetcode.com/problems/container-with-most-water/",
      },
      {
        name: "Trapping Rain Water",
        url: "https://leetcode.com/problems/trapping-rain-water/",
      },
    ],
  },
  {
    pattern: "Sliding Window",
    problems: [
      {
        name: "Longest Substring Without Repeating Characters",
        url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
      },
      {
        name: "Longest Repeating Character Replacement",
        url: "https://leetcode.com/problems/longest-repeating-character-replacement/",
      },
      {
        name: "Minimum Window Substring",
        url: "https://leetcode.com/problems/minimum-window-substring/",
      },
    ],
  },
  {
    pattern: "Binary Search",
    problems: [
      {
        name: "Search in Rotated Sorted Array",
        url: "https://leetcode.com/problems/search-in-rotated-sorted-array/",
      },
      {
        name: "Koko Eating Bananas",
        url: "https://leetcode.com/problems/koko-eating-bananas/",
      },
      {
        name: "Find Minimum in Rotated Sorted Array",
        url: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/",
      },
    ],
  },
  {
    pattern: "Linked List",
    problems: [
      {
        name: "Reverse Linked List",
        url: "https://leetcode.com/problems/reverse-linked-list/",
      },
      {
        name: "Linked List Cycle",
        url: "https://leetcode.com/problems/linked-list-cycle/",
      },
      {
        name: "Merge Two Sorted Lists",
        url: "https://leetcode.com/problems/merge-two-sorted-lists/",
      },
    ],
  },
  {
    pattern: "Trees",
    problems: [
      {
        name: "Binary Tree Level Order Traversal",
        url: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
      },
      {
        name: "Diameter of Binary Tree",
        url: "https://leetcode.com/problems/diameter-of-binary-tree/",
      },
      {
        name: "Lowest Common Ancestor of a Binary Tree",
        url: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/",
      },
    ],
  },
  {
    pattern: "Backtracking",
    problems: [
      { name: "Subsets", url: "https://leetcode.com/problems/subsets/" },
      {
        name: "Combination Sum",
        url: "https://leetcode.com/problems/combination-sum/",
      },
    ],
  },
  {
    pattern: "Dynamic Programming",
    problems: [
      {
        name: "Climbing Stairs",
        url: "https://leetcode.com/problems/climbing-stairs/",
      },
      {
        name: "House Robber",
        url: "https://leetcode.com/problems/house-robber/",
      },
      { name: "Coin Change", url: "https://leetcode.com/problems/coin-change/" },
    ],
  },
  {
    pattern: "Graphs",
    problems: [
      {
        name: "Number of Islands",
        url: "https://leetcode.com/problems/number-of-islands/",
      },
      {
        name: "Course Schedule",
        url: "https://leetcode.com/problems/course-schedule/",
      },
    ],
  },
];
