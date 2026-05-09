import { geminiClient } from '@lib/gemini/client';
import { TranscriptEntry } from '@types';

export interface MemoryAnalysisResult {
  newSummary: string;
  detectedConcessions: string[];
  detectedContradictions: string[];
}

export async function analyzeTranscriptMemory(
  currentSummary: string,
  recentTranscript: TranscriptEntry[],
  mootTitle: string,
  selectedSide: 'Petitioner' | 'Respondent'
): Promise<MemoryAnalysisResult> {
  const transcriptText = recentTranscript
    .map(entry => `${entry.speaker}: ${entry.message}`)
    .join('\n');

  const systemInstruction = `You are an expert legal analyst observing a moot court hearing. Your task is to maintain a rolling summary of the proceedings and identify any strategic concessions or logical contradictions made by the counsel.

You will be provided with:
1. The current rolling summary of the case so far.
2. The recent transcript of the latest exchanges between the judge and counsel.

Your goals:
1. Update the rolling summary to incorporate the new information from the recent transcript. Keep it concise, focused on legal arguments, and factual.
2. Identify any new strategic legal concessions made by the counsel in the recent transcript. A concession is when counsel admits a weakness, agrees with a detrimental fact, or gives up a legal claim.
3. Identify any logical contradictions between the counsel's recent statements and the current summary. A contradiction is when counsel's new argument directly opposes a previously established position.

Output your analysis as a strictly valid JSON object with the following schema:
{
  "newSummary": "The updated, concise rolling summary incorporating the latest exchanges. Do not exceed 3 paragraphs.",
  "detectedConcessions": ["List of any newly detected concessions made by counsel. Empty array if none."],
  "detectedContradictions": ["List of any newly detected contradictions by counsel. Empty array if none."]
}`;

  const prompt = `Case Context: ${mootTitle}
Counsel representing: ${selectedSide}

Current Rolling Summary:
${currentSummary || 'None (This is the start of the hearing)'}

Recent Transcript:
${transcriptText}

Analyze the recent transcript and provide the updated summary, new concessions, and new contradictions in JSON format.`;

  const model = geminiClient.getGenerativeModel({
    model: 'gemini-1.5-flash',
    systemInstruction,
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json',
    },
  });

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();

  try {
    const analysis = JSON.parse(responseText) as MemoryAnalysisResult;
    return {
      newSummary: analysis.newSummary || currentSummary,
      detectedConcessions: analysis.detectedConcessions || [],
      detectedContradictions: analysis.detectedContradictions || [],
    };
  } catch (e) {
    console.error('Failed to parse MemoryAnalysisResult JSON:', e);
    return {
      newSummary: currentSummary,
      detectedConcessions: [],
      detectedContradictions: [],
    };
  }
}
