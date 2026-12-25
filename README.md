# RealityCheck

**Don't just believe it. Investigate it.**

RealityCheck is a mobile app for examining factual claims. Type a claim and the app searches Wikipedia and research papers, then Google's Gemini AI reads what was found and gives a verdict with its sources.

> The verdict is AI-generated and can be wrong. Open the sources to check it.

## Fewer "Not enough evidence" answers

- The app reads the matching paragraphs of whole encyclopedia articles, not only their introductions.
- If no source settles a claim, the AI's own general-knowledge answer is shown separately and labelled as unchecked. It never replaces the verdict.
- A claim already checked in the same language opens instantly; **Check again** runs a fresh search.
- Each report suggests related claims to check next.

## Features

- Type a claim and get an automatic verdict: supported, contradicted, mixed, answered or insufficient
- 50 languages with search. English is the original; the others are machine or AI-assisted translations
- Ask a question or check a claim
- Evidence balance bar, read aloud and sharing
- Glowing space-style design with a scanning animation
- Real sources with links, labelled as supporting, opposing or neutral
- Explanation, uncertainties and limitations, without made-up accuracy percentages
- Guess-the-verdict game with a score and levels
- Myth of the day and myths by topic
- Follow-up questions and "explain it simply"
- Check the claim inside a screenshot or photo (the chosen picture is sent to Google)
- Animations as you scroll
- Local history with search, filters, saving and deleting
- Three clearly labelled demonstration reports with real references
- Dark, light and match-phone themes
- Launch screen, onboarding and animations
- No key or sign-up for users, and no paid service

## How the AI key is protected

Users do not need a key. The app talks to a small Cloudflare Worker (free plan, `server/worker.js`) that holds the Google Gemini key as a secret, so the key is never in the app or in this repository. The worker allows 20 requests a minute per internet address, and all users share the key's free limit.

To run your own copy, deploy the worker with your own free [Google AI Studio](https://aistudio.google.com/apikey) key and put its address in `src/config.ts`. If that address is left empty, the app asks each user for their own key and stores it encrypted on the phone.

**Privacy:** claims and chosen screenshots are sent through the worker to Google; search words are sent to Wikipedia and Europe PMC. On Google's free tier, content may be used to improve its products and reviewed by people, so do not enter personal information.

## How the verdict works

1. The AI turns the claim into short search queries.
2. The app searches Wikipedia and Europe PMC.
3. The AI judges the claim using only the articles found.
4. The app checks the answer: titles and links come only from the search, and a verdict with no matching source becomes "insufficient".

The demonstration reports were written by hand from their sources.

## Technology

| Area | Choice |
|---|---|
| Framework | React Native with Expo (SDK 58) |
| Language | TypeScript (strict) |
| Navigation | Expo Router |
| Storage | SQLite (`expo-sqlite`), encrypted key storage (`expo-secure-store`) |
| Search and AI | Wikipedia, Europe PMC, Google Gemini API |
| Tests | Node's built-in test runner and SQLite |

## Getting started

You need [Node.js](https://nodejs.org) 22.13 or newer, and the Expo Go app on your phone.

```bash
git clone https://github.com/MRITUNJAY-8/RealityCheck.git
cd RealityCheck
npm install
npx expo start
```

Scan the QR code with Expo Go. The phone and computer must be on the same Wi-Fi network.

No environment variables or `.env` file are needed.

### Checks

```bash
npm run typecheck
npm test
```

### Android install file (APK)

This uses Expo's cloud build service, which needs a free Expo account.

```bash
npx eas-cli@latest build --platform android --profile preview
```

## Project structure

```text
src/
  app/          screens (each file is a route)
  components/   reusable interface pieces
  i18n/         translations
  theme/        colours, spacing, dark and light themes
  models/       TypeScript data types
  database/     SQLite schema, migrations and queries
  analysis/     search, AI request and verdict checks
  services/     saving reports and the API key
  utils/        links and confirmation dialogs
  data/         demonstration reports
tests/          engine and database tests
scripts/        draws the logo and icons
```

## Known limitations

- Needs internet. All users share one free usage limit, so checks can fail when it runs out.
- Searches only Wikipedia and Europe PMC (mostly medical research), so news and viral posts are often "insufficient".
- The AI reads short extracts and can misjudge them.
- Data exists only on the device, with no backup or export.
- Translations have not been reviewed by native speakers. Demonstration reports are in English.
- Reading aloud needs a voice for that language on the phone.
- Developed and tried on Android. iOS has not been tested.
- Screens have no automated tests.

## Roadmap

- More sources, such as published fact checks and news
- Export history
- iOS testing

## How it was built

Built as a learning project with the help of an AI coding assistant (Claude Code).
