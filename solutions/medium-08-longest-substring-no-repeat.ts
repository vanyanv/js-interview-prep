/*
Problem: Longest Substring Without Repeating Characters
Difficulty: Medium
Category: Hash Table, String, Sliding Window
LeetCode: #3
Pattern: Variable Window Sliding Window

Given a string s, find the length of the longest substring without repeating characters.

Example 1:
  Input: s = "abcabcbb"
  Output: 3
  Explanation: The answer is "abc", with the length of 3.

Example 2:
  Input: s = "bbbbb"
  Output: 1
  Explanation: The answer is "b", with the length of 1.

Example 3:
  Input: s = "pwwkew"
  Output: 3
  Explanation: The answer is "wke", with the length of 3.
  Notice that the answer must be a substring, "pwke" is a subsequence and not a substring.

Example 4:
  Input: s = ""
  Output: 0
  Explanation: Empty string has no substrings.

Example 5:
  Input: s = "dvdf"
  Output: 3
  Explanation: The answer is "vdf", with the length of 3.

Constraints:
  - 0 <= s.length <= 5 * 10^4
  - s consists of English letters, digits, symbols and spaces

Time Complexity: O(n)
Space Complexity: O(min(m, n)) where m is size of character set

Pattern Notes:
  - Use variable window sliding window approach
  - Expand window by moving right pointer
  - Use Set or Map to track characters in current window
  - When duplicate found, shrink window from left until duplicate is removed
  - Keep track of maximum window size encountered
  - Alternative: Use Map to store character -> index for more efficient left pointer updates
*/

export const functionName = 'lengthOfLongestSubstring';
type HashTypes = {
  [id: string]: number;
};
export const lengthOfLongestSubstring = (s: string): number => {
  // make a hash map to track chars visited and their respective last index
  const hash: HashTypes = {};
  // track the longest substring length encountered
  let longestSubstring = 0;
  // track the left pointer
  let leftPointer = 0;
  // loop through the whole string
  for (let i = 0; i < s.length; i++) {
    const currentChar = s[i];
    // if the character is not in the hash map
    if (hash.hasOwnProperty(s[i]) && hash[currentChar] >= leftPointer) {
      leftPointer = hash[currentChar] + 1;
    }

    hash[currentChar] = i;
    longestSubstring = Math.max(longestSubstring, i - leftPointer + 1);
  }

  // return longest substring
  return longestSubstring;
};
//left point = 2
//longest = 3

// export const lengthOfLongestSubstring = (s: string): number => {
//   const seen = new Set<string>();
//   let left = 0;
//   let maxLength = 0;

//   for (let right = 0; right < s.length; right++) {
//     const char = s[right];

//     // If duplicate, shrink window from left
//     while (seen.has(char)) {
//       seen.delete(s[left]);
//       left++;
//     }

//     // Add current character
//     seen.add(char);

//     // Update max length
//     maxLength = Math.max(maxLength, right - left + 1);
//   }

//   return maxLength;
// };
export const tests = [
  {
    input: ['abcabcbb'],
    expected: 3,
  },
  {
    input: ['bbbbb'],
    expected: 1,
  },
  {
    input: ['pwwkew'],
    expected: 3,
  },
  {
    input: [''],
    expected: 0,
  },
  {
    input: ['dvdf'],
    expected: 3,
  },
  {
    input: ['abcdef'],
    expected: 6,
  },
  {
    input: ['a'],
    expected: 1,
  },
  {
    input: ['au'],
    expected: 2,
  },
  // --- NEW TEST CASES ---
  {
    input: ['aab'],
    expected: 2,
  },
  {
    input: ['abcdefghijklmnopqrstuvwxyz'],
    expected: 26,
  },
  {
    input: ['abcabcdefabc'],
    expected: 6,
  },
  {
    input: ['tmmzuxt'],
    expected: 5,
  },
];
