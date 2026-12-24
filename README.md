# RealityCheck

**Don't just believe it. Investigate it.**

RealityCheck is a mobile app for examining factual claims. You enter a claim, add the evidence you find, and the app organizes it, points out what is missing and gives a transparent, rule-based assessment. Everything stays on your phone.

> RealityCheck does **not** search the internet, verify sources or use AI. It helps you weigh evidence that you supply.

## Features

- Claim input with examples and recent investigations
- Evidence entry: title, source, description, link, and supporting / opposing / neutral
- Rule-based analysis with visible steps
- Assessment with explanation, uncertainties and limitations, without made-up accuracy percentages
- Evidence explorer with links to sources
- Local history with search, filters, saving and deleting
- Three clearly labelled demonstration reports with real references
- Dark, light and match-phone themes
- Launch screen, onboarding and animations
- No account, no server, no paid service

## Screenshots

_To be added._

## How the assessment works

| Evidence added | Result |
|---|---|
| None, or only neutral | Insufficient evidence |
| One side only, from 1 source | Insufficient evidence |
| One side only, from 2 or more sources | Supported or Contradicted |
| Both sides | Mixed evidence |

The engine also flags absolute wording ("always", "never"), unnamed experts, missing links and evidence that shares no keywords with the claim.

The demonstration reports were written by hand from their sources, so their assessments can differ from what the rules alone would produce.

## Technology

| Area | Choice |
|---|---|
| Framework | React Native with Expo (SDK 58) |
| Language | TypeScript (strict) |
| Navigation | Expo Router |
| Storage | SQLite (`expo-sqlite`) |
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

No environment variables, API keys or `.env` file are needed.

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
  theme/        colours, spacing, dark and light themes
  models/       TypeScript data types
  database/     SQLite schema, migrations and queries
  analysis/     rule-based engine behind a replaceable interface
  services/     runs an analysis and saves the report
  utils/        form checks and confirmation dialogs
  data/         demonstration reports
tests/          engine, database and form tests
scripts/        draws the logo and icons
```

A claim travels from a screen to the service, the analysis engine, the database and then the report screen.

## Known limitations

- No internet search or automatic source checking.
- Sources are counted, not weighed for quality. One weak opposing source makes a result "Mixed".
- The user decides whether evidence supports or opposes a claim.
- Keyword matching is basic and mainly suited to English.
- Reports cannot be edited after they are saved.
- Unsaved evidence is lost if you leave the investigation screen.
- Data exists only on the device, with no backup or export.
- Developed and tried on Android. iOS has not been tested.
- Screens have no automated tests.

## Roadmap

- Edit a report and add evidence later
- Export and share reports
- Weigh sources by type, such as systematic review or blog
- Better keyword matching and more languages
- Optional AI provider behind the existing `AnalysisEngine` interface
- iOS testing

## How it was built

Built as a learning project with the help of an AI coding assistant (Claude Code).
