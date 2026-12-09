import assert from "node:assert/strict";
import { matchFixedReply } from "../lib/fixed-replies.ts";

function asUserMsg(text) {
  return [
    {
      id: "test-1",
      role: "user",
      parts: [{ type: "text", text }],
    },
  ];
}

const MUST_MATCH = [
  "Will you WhatsApp me?",
  "Will you email me the details?",
  "Will you call me back?",
  "Will you text me when it's ready?",
  "Will you message me?",
  "Will someone call to confirm?",
  "How will you contact me?",
  "How will you reach me?",
  "Which channel do you use?",
  "Is my booking confirmed?",
];

const MUST_NOT_MATCH = [
  "what is the phone number for Dubai",
  "can I email you my passport",
  "is my phone allowed on the jump",
  "my phone number is 123456789",
  "How much is tandem skydiving in Dubai?",
  "What is the weight limit for Nepal?",
  "Can I cancel my booking if it rains?",
  "I want to book Palm Tandem Skydive",
  "Show me a video from Thailand",
  "What should I wear for the jump?",
];

let passed = 0;

for (const text of MUST_MATCH) {
  const result = matchFixedReply(asUserMsg(text));
  assert.ok(result !== null, `Expected match for: "${text}"`);
  passed++;
  console.log(`PASS [MATCH]: "${text}" -> "${result}"`);
}

for (const text of MUST_NOT_MATCH) {
  const result = matchFixedReply(asUserMsg(text));
  assert.equal(result, null, `Expected NO match for: "${text}", got: "${result}"`);
  passed++;
  console.log(`PASS [NO MATCH]: "${text}"`);
}

console.log(`\nAll ${passed}/20 cases passed.`);
