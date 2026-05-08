# Phase 3: Streaming Judge Responses

## Overview
Implement real-time streaming judge responses to create a more immersive courtroom experience. Instead of judge responses appearing instantly, they will stream in character-by-character as if the judge is speaking/thinking in real-time.

## Objectives

1. **Streaming API Integration**
   - Use OpenAI's streaming API for real-time responses
   - Handle Server-Sent Events (SSE) in Next.js API routes
   - Maintain compatibility with existing mock fallback

2. **Enhanced UI Experience**
   - Typing indicators while judge is "thinking"
   - Character-by-character text streaming in transcript
   - Smooth animations for realistic courtroom feel

3. **Improved Judge Personas**
   - Variable response speeds based on judge personality
   - More nuanced timing for different judge types
   - Enhanced context awareness

4. **Performance Optimizations**
   - Efficient streaming without blocking UI
   - Proper cleanup of streaming connections
   - Error handling for interrupted streams

## Technical Implementation

### Files to Create/Modify

1. **`app/api/judge/stream/route.ts`** - New streaming API endpoint
2. **`lib/judgeClient.ts`** - Update to handle streaming responses
3. **`components/courtroom/StreamingTranscript.tsx`** - New streaming transcript component
4. **`store/useMootStore.ts`** - Add streaming state management

### Key Features

- **Real-time Streaming**: Judge responses appear character-by-character
- **Typing Indicators**: Visual feedback during AI processing
- **Judge Personality Timing**: Different speeds for different judges
- **Fallback Compatibility**: Works with mock responses too
- **Error Recovery**: Handles network interruptions gracefully

## Expected User Experience

1. Student submits argument
2. Judge panel shows "thinking" animation
3. Judge name appears in transcript with typing indicator
4. Response streams in character-by-character
5. Score updates when streaming completes
6. Next argument can be prepared while judge is responding

## Success Criteria

- ✅ Streaming responses work with real OpenAI API
- ✅ Mock fallback maintains streaming behavior
- ✅ No performance degradation
- ✅ Enhanced courtroom immersion
- ✅ Backward compatibility maintained