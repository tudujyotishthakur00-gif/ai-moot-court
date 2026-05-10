import type { ArgumentEvaluationMetrics } from './types';

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export class ArgumentEvaluator {
  evaluate(argumentText: string): ArgumentEvaluationMetrics {
    const text = argumentText.toLowerCase();
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const words = text.split(/\s+/);
    const wordCount = words.length;

    // --- 1. Clarity: Based on sentence length and overall word count ---
    // Ideal average sentence length is between 15 and 25 words.
    const avgSentenceLength = wordCount / sentences.length;
    const sentenceLengthScore = 1 - Math.min(Math.abs(avgSentenceLength - 20) / 15, 1);
    // Penalize very short or very long arguments. Ideal is 75-150 words.
    const wordCountScore = 1 - Math.abs(wordCount - 110) / 110;
    const clarity = (sentenceLengthScore * 0.6) + (wordCountScore * 0.4);

    // --- 2. Structural Coherence: Based on use of structural keywords ---
    const openingWords = ['firstly', 'to begin', 'the primary submission is'];
    const transitionWords = ['secondly', 'furthermore', 'in addition', 'moreover', 'consequently', 'therefore'];
    const closingWords = ['in conclusion', 'to summarize', 'for these reasons'];

    const hasOpening = openingWords.some(w => text.startsWith(w));
    const transitionCount = transitionWords.filter(w => text.includes(w)).length;
    const hasClosing = closingWords.some(w => text.endsWith(w) || text.endsWith(`${w}.`));

    let structureScore = 0;
    if (hasOpening) structureScore += 0.3;
    if (hasClosing) structureScore += 0.3;
    structureScore += Math.min(transitionCount / 2, 0.4); // Max 0.4 from transitions

    // --- 3. Precedent Entanglement: Improved regex for case citations ---
    const precedentRegex = /([a-z\s.'’]+)\s+(v|vs)\.?\s+([a-z\s.'’]+)(\s+\(\d{4}\))?/gi;
    const precedentCount = (argumentText.match(precedentRegex) || []).length;
    const precedentEntanglement = Math.min(precedentCount / 2, 1);

    // --- 4. Constitutional Depth: Tiered keyword analysis ---
    const depthKeywords = {
      tier1: ['basic structure', 'golden triangle', 'proportionality', 'substantive due process', 'manifest arbitrariness'], // High value
      tier2: ['article 14', 'article 19', 'article 21', 'reasonable classification', 'intelligible differentia'], // Medium value
      tier3: ['constitution', 'fundamental right', 'liberty', 'equality', 'justice'], // Low value
    };

    const tier1Score = depthKeywords.tier1.filter(w => text.includes(w)).length * 0.5;
    const tier2Score = depthKeywords.tier2.filter(w => text.includes(w)).length * 0.2;
    const tier3Score = depthKeywords.tier3.filter(w => text.includes(w)).length * 0.05;
    const constitutionalDepth = tier1Score + tier2Score + tier3Score;

    // --- 5. Emotional Tone: Penalize emotionally charged language for a neutral, dispassionate tone ---
    const emotionalWords = [
      'outrageous', 'shocking', 'disgusting', 'clearly', 'obvious',
      'unbelievable', 'absurd', 'ridiculous', 'terrible', 'horrible',
      'blatant', 'egregious', 'shameful', 'deplorable', 'pathetic'
    ];
    const emotionalWordCount = words.filter(w => emotionalWords.includes(w)).length;
    // Each emotional word has a penalty. The score is 1 (perfectly neutral) minus penalties.
    const emotionalPenalty = emotionalWordCount * 0.15;
    const emotionalTone = 1 - emotionalPenalty;

    // --- 6. Respectful Language: Penalize overly personal or directly confrontational language ---
    const disrespectfulPhrases = [
      'you are wrong',
      'you are mistaken',
      "that's incorrect",
      'with all due respect',
      'i think',
      'i feel',
      'i believe',
    ];
    const disrespectfulPhraseCount = disrespectfulPhrases.filter((p) => text.includes(p)).length;
    const respectfulPenalty = disrespectfulPhraseCount * 0.2;
    const respectfulLanguage = 1 - respectfulPenalty;

    // --- 7. Conciseness: Penalize overly verbose arguments ---
    const conciseness = 1 - Math.abs(wordCount - 100) / 200; // Optimal around 100 words

    return {
      clarity: clamp(clarity),
      structuralCoherence: clamp(structureScore),
      precedentEntanglement: clamp(precedentEntanglement),
      constitutionalDepth: clamp(constitutionalDepth),
      emotionalTone: clamp(emotionalTone),
      respectfulLanguage: clamp(respectfulLanguage),
      conciseness: clamp(conciseness),
    };
  }
}