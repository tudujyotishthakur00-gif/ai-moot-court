# Phase 2: OpenAI Integration Setup & Usage

## Overview
Phase 2 implements AI-powered judge responses using OpenAI's API. The system provides three constitutional bench personas that respond to student arguments with contextually appropriate questions and feedback.

## Installation

The OpenAI SDK has been installed:
```bash
npm install openai
```

## Configuration

### Setting Up OpenAI API Key

1. **Get an API key** from [OpenAI Platform](https://platform.openai.com/api-keys)

2. **Create `.env.local`** in the project root:
```bash
cp .env.local.example .env.local
```

3. **Add your API key**:
```
OPENAI_API_KEY=sk-your-actual-api-key-here
```

4. **Restart the dev server**:
```bash
npm run dev
```

## Development Mode (Without API Key)

The system provides **mock judge responses** when `OPENAI_API_KEY` is not set. This allows testing without an API key:

```bash
npm run dev
# Mock responses will be used automatically
# Console will show: "⚠️ Using mock judge response..."
```

## Architecture

### Files Created

1. **`lib/openai/client.ts`**
   - OpenAI client initialization
   - Handles missing API key gracefully

2. **`lib/openai/prompts.ts`**
   - Judge persona definitions (Chief Justice, Justice Rao, Justice Sen)
   - System prompts for each judge
   - Context building utilities

3. **`app/api/judge/route.ts`**
   - API endpoint: `POST /api/judge`
   - Handles judge response generation
   - Falls back to mock responses if key is missing
   - Secure server-side API calls

4. **`lib/judgeClient.ts`**
   - Frontend client for judge API
   - Maps judge names to personas
   - Handles API communication

5. **`store/useMootStore.ts`** (Updated)
   - Added localStorage persistence
   - Added hydration state management
   - Prevents navigation issues

### Judge Personas

#### Chief Justice
- Formal and procedurally focused
- Questions constitutional validity and framework
- References constitutional structure and separation of powers
- Challenges arguments that deviate from constitutional bounds

#### Justice Rao
- Aggressive, probing questioning
- Heavy reliance on precedent and case law
- Frequent interruptions to test logical consistency
- Demands evidence-based reasoning

#### Justice Sen
- Civil liberties oriented
- Focuses on proportionality analysis
- Concerns about fundamental rights vs. state power
- Questions necessity and proportionality of measures

## Usage

### In the Courtroom

1. Navigate to `/moots` and select a moot
2. Choose Petitioner or Respondent side
3. Enter the courtroom
4. Type your argument in the textarea
5. Click "Submit Argument"
6. A random judge from the bench will respond
7. View responses in the transcript panel
8. Scores update automatically

### API Request Format

The frontend automatically sends:
```json
{
  "studentArgument": "Your argument text",
  "judgeName": "Justice Name",
  "judgeSide": "CHIEF_JUSTICE|JUSTICE_RAO|JUSTICE_SEN",
  "mootTitle": "Moot case title",
  "selectedSide": "Petitioner|Respondent",
  "transcript": [...]
}
```

### API Response Format

```json
{
  "message": "Judge's response text",
  "judge": "Judge Name",
  "isMock": false  // true if using mock responses
}
```

## Key Features

✅ **Server-side API calls** - API key never exposed to frontend
✅ **State persistence** - Zustand store with localStorage
✅ **Mock fallback** - Works without API key for development
✅ **Judge rotation** - Randomly selects judges from bench
✅ **Hydration handling** - Prevents navigation race conditions
✅ **Score tracking** - Updates scores with each response
✅ **Transcript logging** - Full conversation history

## Next.js 16 Compatibility

- ✅ App Router with dynamic routes
- ✅ Server-side API routes
- ✅ Client components with 'use client'
- ✅ Zustand state management
- ✅ No hydration issues

## Testing the Integration

### Without API Key (Mock Mode)
```bash
npm run dev
# Navigate to /moots, select a case, submit an argument
# You'll see mock judge responses
```

### With API Key (Real OpenAI)
```bash
# Set OPENAI_API_KEY in .env.local
npm run dev
# Navigate to /moots, select a case, submit an argument
# Real AI judges will respond
```

## Costs

When using real OpenAI API:
- Model: `gpt-4o-mini` (cost-effective)
- Max tokens: 150 per response
- Typical cost: ~$0.01-0.02 per judge response

## Error Handling

If the API fails:
- Toast notification: "Failed to get judge response. Please try again."
- Check browser console for error details
- Verify API key is correctly set in `.env.local`
- Check OpenAI account has available credits

## Monitoring

Check the development server terminal for:
```
⚠️ Using mock judge response...  (Development mode)
POST /api/judge 200 ...           (Successful response)
POST /api/judge 500 ...           (API error)
```

## Future Enhancements

Possible Phase 3 improvements:
- [ ] Streaming responses for real-time feedback
- [ ] Judge evaluation scoring
- [ ] Argument critique summaries
- [ ] Performance analytics
- [ ] Multi-bench panel interactions
- [ ] Precedent database integration
