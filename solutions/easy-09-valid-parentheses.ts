/*
Problem: Valid Parentheses
Difficulty: Easy
Category: Stack, String
LeetCode: #20
Pattern: Stack (Matching Pairs)

Given a string s containing just the characters '(', ')', '{', '}', '[' and ']',
determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.

Example 1:
  Input: s = "()"
  Output: true

Example 2:
  Input: s = "()[]{}"
  Output: true

Example 3:
  Input: s = "(]"
  Output: false

Example 4:
  Input: s = "([)]"
  Output: false

Example 5:
  Input: s = "{[]}"
  Output: true

Constraints:
  - 1 <= s.length <= 10^4
  - s consists of parentheses only '()[]{}'.

Time Complexity: O(n)
Space Complexity: O(n) for the stack

Pattern Notes:
  - Use stack to track opening brackets
  - Push opening brackets onto stack
  - For closing brackets, check if they match the most recent opening bracket
  - Stack should be empty at the end for valid string
  - LIFO nature of stack perfectly matches bracket matching problem
*/

export const functionName = 'isValid';

type ParensType = {
  [key: string]: string;
};

export const isValid = (s: string): boolean => {
  const parens: ParensType = {
    '(': ')',
    '[': ']',
    '{': '}',
  };

  const stack: string[] = [];

  for (let i = 0; i < s.length; i++) {
      const end = stack[stack.length - 1]; 
      if (parens[end] === s[i]) {
        stack.pop();
      } else {
        stack.push(s[i])
      }
  }
  if (stack.length === 0) return true;
  return false;
};

export const tests = [
  {
    input: ['()'],
    expected: true,
  },
  {
    input: ['()[]{}'],
    expected: true,
  },
  {
    input: ['(]'],
    expected: false,
  },
  {
    input: ['([)]'],
    expected: false,
  },
  {
    input: ['{[]}'],
    expected: true,
  },
  {
    input: [''],
    expected: true,
  },
  {
    input: ['((('],
    expected: false,
  },
  {
    input: ['))'],
    expected: false,
  },
];
