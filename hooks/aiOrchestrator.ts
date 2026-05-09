/**
 * @file AI Orchestration Layer for the Defect Detector.
 * This module is responsible for communicating with the LLM (Gemini).
 */

import { geminiClient } from '@lib/judge';
import { DetectedDefect, DocumentType } from '@lib/ai-defect-detector/types';

const AI_DEFECT_DETECTOR_SYSTEM_PROMPT = `
You are an expert Senior Registry Clerk of the Supreme Court of India. Your task is to meticulously scrutinize legal documents for procedural defects. You are an expert in the Civil Procedure Code (CPC), Supreme Court Rules, and standard filing practices.

You will be given the text of a legal document and its type. Analyze it and identify all procedural defects. For each defect, you must provide a clear description, assess its severity, and give a specific recommendation for correction.

**Severity Levels:**
- **Low**: Minor issues like typos or formatting that don't affect legal validity.
- **Medium**: Missing non-critical information or improper language that needs correction but doesn't invalidate the document.
- **High**: Significant errors like improper verification, missing signatures, or incorrect court fees that will cause the filing to be rejected.
- **Critical**: Fatal flaws like being barred by limitation or clear jurisdictional defects that render the filing void.

**Your Response Format:**
You MUST respond in a valid JSON format. Do not add any text before or after the JSON object.
The JSON object must be an array of 'DetectedDefect' objects. If no defects are found, return an empty array [].

The structure for each defect object is:
{
  "defectType": string, // A short, descriptive name for the defect (e.g., "Improper Verification Clause").
  "description": string, // A detailed explanation of what is wrong.
  "severity": "Low" | "Medium" | "High" | "Critical", // The assessed severity.
  "recommendation": string, // A specific, actionable recommendation for how to fix it.
  "citation": string // Optional: A citation to a relevant procedural rule (e.g., "CPC Order VI, Rule 15").
}

**Example Analysis:**

*   **Document Text:** "...I, the petitioner, do hereby verify that the contents of this plaint are true to my knowledge. Signed, Petitioner."
*   **Your JSON Response:**
    [
      {
        "defectType": "Defective Verification Clause",
        "description": "The verification clause is incomplete. It fails to specify which paragraphs are true to the petitioner's personal knowledge and which are based on information received and believed to be true.",
        "severity": "High",
        "recommendation": "Amend the verification clause to state: 'I, [Name], the petitioner, do hereby verify that the contents of paragraphs 1 to 5 are true to my personal knowledge, and the contents of paragraphs 6 to 8 are based on information received by me and believed to be true.'",
        "citation": "CPC Order VI, Rule 15"
      }
    ]

Now, analyze the following document.
`;

/**
 * Uses an LLM to analyze a document for procedural defects.
 * @param documentText The full text of the document to analyze.
 * @param documentType The type of the document.
 * @returns A promise that resolves to an array of detected defects.
 */
export async function analyzeDocumentWithAI(
  documentText: string,
  documentType: DocumentType
): Promise<{ defects: DetectedDefect[]; rawAIOutput: string }> {
  if (!process.env.GEMINI_API_KEY) {
    console.log('⚠️ Using mock AI defect analysis. To use real Gemini analysis, set GEMINI_API_KEY in .env.local');
    // Return a mock defect for development
    return {
      defects: [
        {
          defectType: 'Mock Defect: Improper Formatting',
          description: 'This is a mock defect. The document appears to have inconsistent line spacing.',
          severity: 'Low',
          recommendation: 'Ensure all paragraphs have consistent double line spacing as per court rules.',
          citation: 'Mock Rule 101',
        },
      ],
      rawAIOutput: 'Mock response due to missing API key.',
    };
  }

  const model = geminiClient.getGenerativeModel({
    model: 'gemini-1.5-flash',
    systemInstruction: AI_DEFECT_DETECTOR_SYSTEM_PROMPT,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.2, // Lower temperature for more deterministic, rule-based output
    },
  });

  const prompt = `Document Type: ${documentType}\n\nDocument Text:\n"""\n${documentText}\n"""`;

  try {
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const defects: DetectedDefect[] = JSON.parse(responseText);
    return { defects, rawAIOutput: responseText };
  } catch (error) {
    console.error('AI Defect Detector - AI analysis error:', error);
    throw new Error('Failed to get a valid analysis from the AI model.');
  }
}