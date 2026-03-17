/*
Problem: Find All Anagrams in a String
Difficulty: Medium
Category: Hash Table, String, Sliding Window
LeetCode: #438
Pattern: Fixed Window Sliding Window

Given two strings s and p, return an array of all the start indices of p's anagrams in s. You may return the answer in any order.

An Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.

Example 1:
  Input: s = "abab", p = "ab"
  Output: [0, 2]
  Explanation:
  The substring with start index 0 is "ab", which is an anagram of "ab".
  The substring with start index 2 is "ab", which is an anagram of "ab".

Example 2:
  Input: s = "abacbabc", p = "abc"
  Output: [1, 4]
  Explanation:
  The substring with start index 1 is "bac", which is an anagram of "abc".
  The substring with start index 4 is "abc", which is an anagram of "abc".

Example 3:
  Input: s = "aaab", p = "aab"
  Output: [1]
  Explanation:
  The substring with start index 1 is "aab", which is an anagram of "aab".

Example 4:
  Input: s = "abcdefghijk", p = "abc"
  Output: [0]

Constraints:
  - 1 <= s.length, p.length <= 3 * 10^4
  - s and p consist of lowercase English letters

Time Complexity: O(|s| + |p|)
Space Complexity: O(|p|)

Pattern Notes:
  - Fixed window sliding window with window size = p.length
  - Anagrams have same characters with same frequencies
  - Use frequency map to track character counts in p
  - Slide window of size p.length through s
  - For each window position, check if frequencies match p
  - Collect all starting indices where match is found
*/

export const functionName = 'findAnagrams';

export const findAnagrams = (s: string, p: string): number[] => {
  const hash = new Set<string>();
  const answer = [];
  for (let i = 0; i < s.length; i++) {
    let current = s[i];
    hash.add(current);
  }
};

export const tests = [
  {
    input: ['abab', 'ab'],
    expected: [0, 2],
  },
  {
    input: ['abacbabc', 'abc'],
    expected: [1, 4],
  },
  {
    input: ['aaab', 'aab'],
    expected: [1],
  },
  {
    input: ['abcdefghijk', 'abc'],
    expected: [0],
  },
  {
    input: ['aa', 'bb'],
    expected: [],
  },
  {
    input: ['aab', 'ab'],
    expected: [1],
  },
  {
    input: ['ababacb', 'ab'],
    expected: [0, 2, 4],
  },
  {
    input: ['baa', 'aa'],
    expected: [1],
  },
  {
    input: ['aaaaaaaaaaaaaaaaaa', 'aaa'],
    expected: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  },
  {
    input: ['a', 'ab'],
    expected: [],
  },
  {
    input: ['abcabcabcabc', 'abcabc'],
    expected: [0, 3, 6],
  },
  {
    input: ['zz', 'zz'],
    expected: [0],
  },
];
