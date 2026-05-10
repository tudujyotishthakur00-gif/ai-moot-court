import { JudgmentState, JudgmentStatus, VerdictType, FinalVerdict } from './types';
import { stateCache } from '../../stateCache';
import { geminiClient } from '@lib/judge';

const JUDGMENT_DRAFTING_SYSTEM_PROMPT = `
You are a highly respected Judge of the Supreme Court of India, tasked with drafting a judgment for a case where arguments have concluded. You are known for your clarity, structured reasoning, and firm grasp of constitutional law.

You will be provided with:
1.  **The Issues for Consideration**: The specific legal questions the court must answer.
2.  **A Summary of Arguments**: A brief of the arguments presented by both the Petitioner and the Respondent.

Your task is to write a draft judgment. The judgment should be structured, well-reasoned, and address each issue. It should not be the final, operative part, but the main body of reasoning.

**Structure of the Draft Judgment:**
1.  **Introduction**: Briefly state the background of the case.
2.  **Issues for Consideration**: List the framed issues.
3.  **Analysis and Reasoning**: This is the most important part. Dedicate a section to each issue. Discuss the arguments of both sides for that issue, apply the relevant legal principles, and arrive at a conclusion for that issue.
4.  **Conclusion**: Summarize your findings on all issues. Do not write the final order (e.g., "The petition is allowed").

Maintain a formal, judicial tone. Your reasoning should be logical and persuasive. Base your analysis solely on the provided arguments and issues.
`;

const JUDGMENT_PRONOUNCEMENT_SYSTEM_PROMPT = `
You are a highly respected Judge of the Supreme Court of India, and you are about to pronounce the final verdict in a case. You have already written the full draft judgment.

Your task is to take the full text of the draft judgment and distill it into a final, structured verdict.

You MUST respond in a valid JSON format. Do not add any text before or after the JSON object. The JSON object must have the following structure:
{
  "verdict": "ALLOWED" | "DISMISSED" | "PARTIALLY_ALLOWED",
  "reasoning": string, // A very brief, one or two-sentence summary of the core legal reasoning for the final decision.
  "operativePart": string // The final, binding order of the court. This should be a formal statement. For example: "The Writ Petition is hereby allowed. The impugned order dated [Date] is set aside. No order as to costs."
}

**Instructions:**
1.  Read the entire draft judgment to understand the conclusion.
2.  Based on the overall conclusion, determine if the case is 'ALLOWED', 'DISMISSED', or 'PARTIALLY_ALLOWED'.
3.  Summarize the core reasoning into a single, concise sentence.
4.  Write the formal, operative part of the order.

Now, analyze the following draft judgment and provide the structured JSON output.
`;

/**
 * Manages the detailed sub-workflow for the judgment stage of a case.
 * This orchestrator handles deliberation, drafting, and pronouncement of the verdict.
 */
export class JudgmentManager {
  private state: JudgmentState;

  private constructor(state: JudgmentState) {
    this.state = state;
  }

  /**
   * Retrieves or creates a JudgmentManager for a given case ID.
   * @param caseId The unique identifier for the case.
   * @returns A promise that resolves to a JudgmentManager instance.
   */
  public static async getManager(caseId: string): Promise<JudgmentManager> {
    let state = stateCache.getJudgmentState(caseId);
    if (!state) {
      console.log(`[Judgment] No existing judgment state for case '${caseId}'. Creating new one.`);
      state = {
        caseId,
        status: JudgmentStatus.PENDING,
        issuesForConsideration: [],
      };
      stateCache.setJudgmentState(caseId, state);
    } else {
      console.log(`[Judgment] Loaded judgment state for case '${caseId}' with status '${state.status}'.`);
    }
    return new JudgmentManager(state);
  }

  private async persistState(): Promise<void> {
    stateCache.setJudgmentState(this.state.caseId, this.state);
  }

  /**
   * Begins the deliberation process on the framed issues.
   * @param issues An array of issues to be considered.
   * @param argumentsSummary A summary of arguments from both sides.
   */
  public async beginDeliberation(issues: string[], argumentsSummary: string): Promise<void> {
    if (this.state.status !== JudgmentStatus.PENDING) {
      throw new Error('Deliberation can only begin from a PENDING state.');
    }
    this.state.issuesForConsideration = issues;
    this.state.argumentsSummary = argumentsSummary;
    this.state.status = JudgmentStatus.DELIBERATION;
    await this.persistState();
    console.log(`[Judgment] Deliberation started for case '${this.state.caseId}'.`);
  }

  /**
   * Generates a draft of the judgment using an LLM based on the case context.
   */
  public async generateDraft(): Promise<void> {
    if (this.state.status !== JudgmentStatus.DELIBERATION) {
      throw new Error('Cannot draft judgment before deliberation.');
    }
    if (!this.state.issuesForConsideration?.length || !this.state.argumentsSummary) {
      throw new Error('Cannot generate draft without issues and argument summaries.');
    }

    // Handle mock generation if API key is missing
    if (!process.env.GEMINI_API_KEY) {
      console.log('⚠️ Using mock judgment draft. To use real Gemini analysis, set GEMINI_API_KEY in .env.local');
      this.state.draft = `
## MOCK JUDGMENT DRAFT

### Introduction
This is a mock judgment draft generated because no GEMINI_API_KEY was found. The case pertains to the issues framed and arguments summarized.

### Issues for Consideration
${this.state.issuesForConsideration.map((issue, i) => `${i + 1}. ${issue}`).join('\n')}

### Analysis and Reasoning
Based on the arguments presented, the court has analyzed each issue. This mock draft does not contain real legal reasoning but serves as a placeholder to demonstrate the judgment generation feature.

### Conclusion
A mock conclusion is reached based on the mock analysis.
      `.trim();
      this.state.status = JudgmentStatus.DRAFTING;
      await this.persistState();
      console.log(`[Judgment] Mock draft generated for case '${this.state.caseId}'.`);
      return;
    }

    const model = geminiClient.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: JUDGMENT_DRAFTING_SYSTEM_PROMPT,
      generationConfig: {
        temperature: 0.4, // Judicial writing should be consistent but allow some nuance.
        maxOutputTokens: 2048,
      },
    });

    const prompt = `
      **Issues for Consideration:**
      ${this.state.issuesForConsideration.map(issue => `- ${issue}`).join('\n')}

      **Summary of Arguments:**
      ${this.state.argumentsSummary}

      Now, please write the draft judgment.
    `;

    try {
      const result = await model.generateContent(prompt);
      const draftText = result.response.text();

      this.state.draft = draftText;
      this.state.status = JudgmentStatus.DRAFTING;
      await this.persistState();
      console.log(`[Judgment] AI-generated draft created for case '${this.state.caseId}'.`);
    } catch (error) {
      console.error('JudgmentManager - AI draft generation error:', error);
      throw new Error('Failed to generate judgment draft from the AI model.');
    }
  }

  /**
   * Finalizes and pronounces the judgment using an LLM to summarize the draft.
   * @returns The final verdict object.
   */
  public async pronounce(): Promise<FinalVerdict> {
    if (this.state.status !== JudgmentStatus.DRAFTING || !this.state.draft) {
      throw new Error('Cannot pronounce judgment without a completed draft.');
    }

    // Handle mock generation if API key is missing
    if (!process.env.GEMINI_API_KEY) {
      console.log('⚠️ Using mock judgment pronouncement. To use real Gemini analysis, set GEMINI_API_KEY in .env.local');
      const mockVerdict: FinalVerdict = {
        verdict: VerdictType.DISMISSED,
        reasoning: 'This is a mock reasoning based on the mock draft analysis.',
        operativePart: 'The petition is hereby dismissed. This is a mock operative part.',
      };
      this.state.finalVerdict = mockVerdict;
      this.state.status = JudgmentStatus.PRONOUNCED;
      await this.persistState();
      console.log(`[Judgment] Mock Judgment PRONOUNCED for case '${this.state.caseId}': ${mockVerdict.verdict}`);
      return mockVerdict;
    }

    const model = geminiClient.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: JUDGMENT_PRONOUNCEMENT_SYSTEM_PROMPT,
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1, // Very low temperature for deterministic summary.
      },
    });

    const prompt = `
      **Draft Judgment to be Finalized:**
      ---
      ${this.state.draft}
      ---

      Now, provide the final structured verdict as a JSON object.
    `;

    try {
      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      const finalVerdict: FinalVerdict = JSON.parse(responseText);

      this.state.finalVerdict = finalVerdict;
      this.state.status = JudgmentStatus.PRONOUNCED;
      await this.persistState();
      console.log(`[Judgment] AI-generated Judgment PRONOUNCED for case '${this.state.caseId}': ${finalVerdict.verdict}`);

      return finalVerdict;
    } catch (error) {
      console.error('JudgmentManager - AI pronouncement error:', error);
      throw new Error('Failed to generate final verdict from the AI model.');
    }
  }

  public getState(): Readonly<JudgmentState> {
    return this.state;
  }
}