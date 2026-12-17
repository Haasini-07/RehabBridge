# RehabBridge

A hackathon prototype for camera-guided physiotherapy: patients perform prescribed
exercises in front of their webcam, MediaPipe pose estimation tracks their
movement in real time, gives live spoken-style feedback, counts reps/sets, and
generates a structured session report — all without ever recording or
uploading video.

## Core feature

`src/pages/CameraSession.tsx` is the centerpiece: live camera preview, pose
skeleton overlay, real-time rep counting and form feedback, powered by
`src/exerciseAnalyzers/`.

Supported exercises (easy to extend — see `exerciseAnalyzers/index.ts`):
- Squat
- Knee Extension
- Bicep Curl

## Quick start

```bash
npm install
npm run dev
```

Open the printed local URL, allow camera access, and log in with one of the
demo accounts shown on the login screen (no password needed).

By default the app runs entirely in the browser using an in-memory/localStorage
mock database — no Supabase project required to try it out.

## Connecting real Supabase (optional)

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor to create the tables.
3. Copy `.env.example` to `.env.local` and fill in your project URL + anon key.
4. Restart `npm run dev` — `src/lib/db.ts` automatically switches from the
   mock store to real Supabase queries once those env vars are present.

## Project structure

```
src/
  exerciseAnalyzers/   pose-angle math + rep-counting state machine, one file per exercise
  hooks/usePoseDetection.ts   MediaPipe camera + pose loop
  components/          shared UI (layouts, pose overlay, exercise cards)
  lib/                 auth, data access (mock + Supabase), report generation
  pages/                each screen in the patient and physiotherapist flows
supabase/schema.sql     Postgres schema + RLS policies
```

## Notes

- Camera frames are analyzed on-device, frame by frame, and never stored.
  Only structured session results (reps, sets, form score, issues, feedback)
  are saved.
- Pose detection uses `@mediapipe/tasks-vision` (PoseLandmarker, lite model),
  loaded from a CDN at runtime — no local model files needed.
