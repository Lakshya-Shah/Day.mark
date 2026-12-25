# Daymark | Standalone web app

## Deploy from GitHub

1. Extract the ZIP and upload all the files together into an empty GitHub repository. Check that index.html and vercel.json are at the top level.
2. Commit to main. Open https://vercel.com/new and import the repository.
3. Select Other if prompted. Keep the project root at ./ and leave build and output settings at their defaults. No dependencies or environment variables are required.
4. Deploy and open the production HTTPS address. Try the demo, then sign up, save a habit, sign out and log back in on the same site and browser to verify persistence.

## Account storage

This edition uses encrypted browser storage. There is no hosted database or cross-device sync. Each browser profile and domain has its own accounts. Pick a stable production domain before sharing. Clearing site data removes accounts. Email is an identifier only. Keep the recovery code safe. It cannot recover deleted data. Never commit personal exports or credentials.

## Routines and rest days

On Today, choose Starter routines to customize a schedule. Use the menu on an unfinished habit to take a rest day. Undo restores partial progress. Your week in review saves a PNG of aggregate progress without names or notes.

## Daily use


1. Create an account and choose a suggested habit or New habit.
2. Set a target, unit, repeat days and time. Use plus and minus for individual units, or the circle for full completion. Changing a target or repeat schedule starts a new streak and keeps the old schedule in past dates.
3. Use Progress to select previous dates. Use Settings to manage widgets, habits and CSV exports. CSV files contain readable personal data and are reports, not restorable backups.
4. For in-app reminders, tick Remind me and keep Daymark open. Enable browser alerts in Settings for notifications where supported. Sleeping devices and background tab throttling may delay or suppress alerts.
5. For closed-app reminders, save the habit, reopen its menu, choose Export saved schedule, and import the ICS file into a calendar with notifications enabled. Changes to a habit do not update an imported event. Remove the old calendar event before importing a replacement.

## Reading room

Open Library from the dashboard or Free books from the landing page. Visitors can explore without an account. Use an account to retain bookmarks, reading time, saved titles, completed books and the last page. The timer counts while the book is visible and the reading timer is running. Every full minute can advance a linked reading habit. The Library goal and habit target are independently editable.

The eight English texts in classics.js are full Project Gutenberg files with their original notices, obtained from the GITenberg repositories. Edition and licence in the reader displays the notices. The source catalogue pages are https://www.gutenberg.org/ebooks/11, /1342, /1661, /35, /4507, /55, /43 and /1952. The other 112 titles use the reading order from the corresponding Standard Ebooks EPUB packages at https://github.com/standardebooks. Their text loads one section at a time as needed. The reader extracts readable text from the source XHTML. The source edition links provide original formatting, illustrations and notes. Copyright status varies by country.

## Progress and play

Choose 7, 14 or 30 days and a metric in Progress. Select a point to inspect that day. Challenges count activity from the day you join, including earlier check-ins that day. A six-pair memory game saves your best move count. Challenge results reflect the current habit history.

## Focus, mood and themes

Choose Blue ridge, Pine valley or Afterglow using the colour dots. The focus timer offers 5, 15, 25 or 45 minutes with optional locally generated wave sound. Pick an unfinished minute-based habit to add the entire session at completion, capped at its daily target. Pausing keeps the remaining time. Reset discards that session. Progress includes a Focus minutes chart. The countdown uses a deadline, so leaving the tab does not pause it.

On Today, tap a face to log the selected day's mood. Tap it again to clear it. Progress shows the past seven days. Both moods and completed focus sessions are saved with account data. The existing CSV export covers habit check-ins and journal entries.
