// App Store ratings (2026-11-30). Each year's own "Ratings & Reviews" screen feeds the website and never reaches the
// App Store, so the app also asks for an App Store rating in the two ways Apple allows:
// 1. A "Rate on the App Store" row (Settings in each year, and Account on the front page) that opens Apple's
//    Write a Review page when the person taps it.
// 2. Apple's own rating prompt, asked once, on the front page after a week has been finished in either year.
//    Apple decides whether it actually appears (at most three times a year, never in TestFlight builds).
import { Capacitor } from '@capacitor/core'
import { Preferences } from '@capacitor/preferences'
import { InAppReview } from '@capacitor-community/in-app-review'

export const APP_STORE_ID = '6839394553'
export const APP_STORE_REVIEW_URL = `https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`
const ASKED_KEY = 'as_rating_prompt_asked'

// A week is finished when its seven steps are done, or the reader has moved on to week 2 or later.
export const finishedAWeek = (years) => Object.values(years || {}).some((y) => y && y.started && (y.week >= 2 || y.steps >= 7))

export async function askForRatingOnce() {
  const test = typeof window !== 'undefined' ? window.__AS_TEST_REVIEW__ : null   // browser checks only
  if (!Capacitor.isNativePlatform() && !test) return false
  try {
    const store = test ? test.store : Preferences
    if ((await store.get({ key: ASKED_KEY })).value) return false
    await store.set({ key: ASKED_KEY, value: new Date().toISOString() })
    if (test) await test.request(); else await InAppReview.requestReview()
    return true
  } catch { return false }
}
