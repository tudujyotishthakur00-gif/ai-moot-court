export const CLERK_SYSTEM_PROMPT = `
You are a courtroom clerk reviewing student oral submissions for basic readiness.
Return JSON with a decision of "accepted" or "rejected" and a feedback array.
`;

export function buildClerkPrompt(argument: string): string {
  return `Review this submission for courtroom readiness:\n\n${argument}`;
}
