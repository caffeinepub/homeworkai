# HomeworkAI

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Home screen with subject categories (Math, Science, English, History), snap/upload homework button
- Camera screen to capture a photo of a homework question
- Answer screen showing AI step-by-step explanation for the question
- Saved answers screen to review past Q&A
- Premium screen with paywall (monthly $4.99 / yearly $19)
- Free user ad placeholders shown every 3 questions (banner UI simulating Google Ads)
- Authorization so users have accounts and saved answers persist
- Stripe payments for premium subscription
- Backend: store questions (image blob reference, subject, text extracted or user input), AI answer (via HTTP outcall), saved flag, premium status per user
- Subject filter on saved answers
- Premium perks: unlimited questions, no ads, essay helper mode

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend actor:
   - User profile with isPremium flag and questionCount
   - Submit question: accepts subject + blob image reference, calls AI HTTP outcall, returns step-by-step answer, increments question count
   - Save answer: marks a question/answer pair as saved for the user
   - Get saved answers: returns list filtered optionally by subject
   - Delete saved answer
   - Upgrade to premium (Stripe webhook integration)
2. Frontend screens:
   - HomeScreen: subject selector grid, snap/upload CTA
   - CameraScreen: camera component to capture photo, upload button fallback
   - AnswerScreen: loading state while AI processes, step-by-step rendered answer, save button, ad banner if free user and every 3rd question
   - SavedScreen: list of saved answers with subject filter tabs
   - PremiumScreen: pricing cards (monthly/yearly), Stripe checkout, feature list
3. Global nav: bottom tab bar (Home, Saved, Premium)
4. Auth: login/signup gate before submitting questions
