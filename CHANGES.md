# CHANGES: art direction round 4, "photo-first" (design/ only, no app code)

**Open:** `design/round4-photo-first.html`. It is standalone and offline, 344 KB:
- 243 KB of photos;
- 41 KB of Heebo;
- 59 KB of code.

Round 3 (the sketchbook) is dropped entirely.

## Research: 10 patterns from current apps

Sources: Instagram, TikTok, Spotify, Strava and BeReal, plus the Mobbin onboarding study and the Appcues and UserTesting guides. I took patterns only, no brand marks or assets.

1. **One question per screen, with a thin top progress bar** and a back arrow (Spotify, Strava). Onboarding should feel like it takes about a minute.
2. **Progress must be honest:** show where you are and what's left, and never promise a length the flow won't keep.
3. **Picking things from big media tiles**, not lists, as in Spotify's artist picker and Pinterest's interests. The selected state is a ring plus a check, and the cards stay readable.
4. **The primary action sits in a fixed bottom dock** in the thumb zone. It stays disabled until there's a valid answer.
5. **First impression = one full-bleed photo or video, one line and one button** (BeReal, Strava's welcome). No carousel of feature slides.
6. **The profile has a 9:16 grid with 2 px gaps** under sticky tabs. Instagram moved to vertical thumbnails so videos fit. The stats are a single row of number plus label.
7. **The vertical feed:** full-bleed video, an action rail on one edge, name and caption at the bottom, a thin progress line at the top, and a bottom nav with a central "+".
8. **Motion is small and physical:** a press scale of about .97 with a spring, shared-element moves between steps, and staggered reveals. Skeletons stand in for media while it loads.
9. **Optional asks after completion go in a bottom sheet** (notifications, "available now"). They never block the flow.
10. **Type is restrained:** one family, hierarchy by size and weight, near-black on warm neutrals, one bright accent reserved for action and selection.

## Assets

- **Photos:** the 10 owner-supplied photos, enough to proceed.
  - The source files were screen captures with white margins and rounded corners, which I trimmed.
  - All share one grade (slightly warm, contrast ×1.08) and a fine grain. They are WebP, load lazily when a phone nears the viewport, and blur up.
- **Licensing:** the source URL and photographer of each photo are **pending**, as recorded in ASSETS-LICENSES.md. They are for the design page only until confirmed.
- **Still missing:** photos for voice, violin, trumpet and saxophone. On the instrument screen they appear as pills.
- **Mood images:** the Pinterest mood images were not visible to me again this round. Nothing was stored or traced.

## Screens

There are 8 phones: screens 2 and 4 each come in light and dark.

0. **Welcome:** a hero photo, the line "מוצאים עם מי לנגן. קרוב לבית." and one button.
1. **Drum level** (step 2 of 6).
2. **Instrument choice:** the count goes from 5 to 6 live, and a third pick gets a gentle "no".
   - "המשך" flies the chosen photo into the level step, a real shared-element move.
3. **Finish:** "הפרופיל באוויר", then a bottom sheet with "פנויים לנגן הערב?".
4. **Profile:**
   - cover parallax, stats, bio and chips;
   - the "available tonight" switch, which rings the avatar;
   - sliding tabs and a 9:16 "דמו" grid with a skeleton.
5. **Feed:** full-bleed video, search by name, a rail with "ג׳אם?", and a bottom nav.

## Checks

- No page errors, and it fits 390 px.
- No buttons under 44 px.
- No gender slashes and no "כרטיס".
- Reduced motion works through the system setting and the page toggle.
- Accent contrast with white text: 6.2:1 in light, 5.0:1 in dark.

## Self-critique

After screenshotting every phone, I fixed the following:
- the avatar rendered as a square;
- the cover slid over the profile with parallax;
- the avatar image filled the whole finish card;
- a class-name clash collapsed the dark profile into one row;
- the level bars looked like pause icons;
- the white screenshot borders showed on the photos.

- **Does it look like a real app shipping in 2026?** Mostly yes. It has the conventions of current top apps, real photos and calm type. It is not childish and not outdated.
- **AI or template tells:**
  - the violet accent and the rounded cards are safe and somewhat generic;
  - "RIFF" is plain text, not a designed wordmark;
  - the status bar is a placeholder.
- **Would a 15-year-old musician open it?** The welcome and the feed, yes; they carry the "cool". The questionnaire is clean but quiet.
- **Still weak:**
  - **Resolution:** the photos are low-res (about 400–550 px wide), so they look soft on retina screens. I need the originals.
  - **Missing photos:** 4 instruments have no photo.
  - **Repetition:** the same handful of photos repeats across the thumbnails and feed.
  - **Video:** the feed is a still photo, not video.
  - **Brand:** there is no brand mark yet. A real wordmark and a distinctive accent decision would add personality.
