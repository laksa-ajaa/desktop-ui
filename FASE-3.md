# Snoopy’s Little Blue Room — Phase 3

Open [index.html](./index.html) in Chrome or Edge. Hover over a widget or focus one of its controls with Tab to reveal its actions. On touch devices the actions stay visible. Everything stays in the room as you work.

| Widget | How to use it |
| --- | --- |
| Clock | Open **Settings → Clock & greeting** to set your name and choose a 12- or 24-hour clock. The clock uses the device time zone. |
| Calendar | Select a date and add an event under the calendar. You can include a time. **Today** returns to the current date. |
| To-do list | Add tasks with Enter, and click a task title to edit it. Hover or focus the row for **Doing**, **Done**, and delete. Select the active status again to return the task to **To do**. |
| Pomodoro | Move over the laptop screen to reveal the controls. Choose a 25-minute focus or 5-minute break, then start, pause, or reset. |
| Journal | Click the book to open it. Click the date to reveal the in-book month calendar. Dots mark dates with entries. The side arrows turn one page at a time. Set your mood with an emoji and write on the right page. |
| Notes | Type on the paper. Hover or use Tab to reach the controls for switching, adding, or deleting notes. |
| Weather | Open **Settings → Weather** to search by city, district, or a latitude/longitude pair. Both **Jakarta Selatan** and **South Jakarta** work, as do Kebayoran Baru, Tebet, Setiabudi, and Cilandak. Select a result to update the forecast. **Auto** uses the latest city data for the room. |
| Layout | Choose **Edit layout**, then drag a **Move** handle or focus it and use the arrow keys. Hold Shift for larger moves. |
| Settings | Adjust or mute the Pomodoro sound, choose room ambience, position Snoopy, and manage backups. |

Tasks, local events, journal entries, notes, the timer, layout, and settings are stored locally. Existing task statuses and journal moods from the Indonesian interface are migrated when older data or backups are loaded. Your own writing and city names are preserved.

The room controls start hidden. For **Settings**, move the pointer to the bottom-right corner and click **⋯**. To type after applying the wallpaper, enable **Wallpaper → Interaction → Wallpaper Input → Keyboard** in the Lively app settings. [Lively keyboard input documentation](https://github.com/lively-community/lively/wiki/Web-Guide-IV-%3A-Interaction)

For WebView2 backups, use **Settings → Copy or paste a backup**. **Export JSON** in WebView2 selects the JSON text for copying. Paste it into the destination profile, click **Check import text**, and confirm the restore. [Lively web player documentation](https://github.com/lively-community/lively/wiki/Web-Player)

Calendar public holidays and collective leave are available offline for 2026 and 2027. The calendar can browse beyond those dates. Live weather and city search require an internet connection. Offline, the room uses the last saved weather and still supports manual scene controls. [Official 2026 announcement](https://www.kemenkopmk.go.id/pemerintah-tetapkan-17-hari-libur-nasional-dan-8-hari-cuti-bersama-tahun-2026), [2027 decree](https://kemenkopmk.go.id/surat-keputusan-bersama-menteri-agama-menteri-ketenagakerjaan-dan-menteri-pan-rb-tentang-hari-libur)

## Optional Google Calendar

For Lively or a local file, export a calendar from Google Calendar and select the `.ics` file in **Settings → Google Calendar → Import .ics**. Extract the `.ics` files if Google exports a ZIP. You can also paste the calendar text. Imported events appear under their dates and are included in local backups. A new successful import replaces the previous imported snapshot. Recurring series are skipped with a notice. [Google Calendar export instructions](https://support.google.com/calendar/answer/37111?hl=en)

For live sync, use a regular browser with an HTTPS or localhost origin registered in Google Cloud. Enable the Calendar API and create a web OAuth client ID. In **Settings → Google Calendar → Live connection in a browser**, enter the client ID, select **Set up connection**, then **Connect**. The selected month's events from your primary calendar appear under the dates. The authorization token stays in memory while the page is open. [Google Calendar documentation](https://developers.google.com/workspace/calendar/api/quickstart/js)

## Verification

Chrome on Windows and the Lively WebView2 player passed checks for hover, keyboard focus, emulated touch, the journal date picker, emoji moods, and migration of older backups. The new English labels and saved entries persisted after restarting the player with the same test profile. Earlier checks covered Full HD, QHD, and 4K viewport sizes and live Open-Meteo weather and city searches. A real Google account and Windows desktop input forwarding with the room applied as a wallpaper still need verification.
