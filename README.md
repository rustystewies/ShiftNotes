# ShiftNotes

ShiftNotes is a simple static web app for restaurant shift reports. It gives managers and shift leads a calm daily logbook for capturing:

- 86'd items
- Menu/service notes
- Maintenance notes
- Prep/product shortages or changes
- Guest-facing reminders
- Shift handoff notes

The app uses only HTML, CSS, and vanilla JavaScript. There are no frameworks, build tools, Supabase dependencies, or server requirements.

## Files

- `index.html` is the new shift report form.
- `reports.html` displays saved reports, newest first.
- `style.css` contains the responsive layout and visual styling.
- `script.js` handles localStorage, form submission, report rendering, deleting one report, and clearing all reports.

## How LocalStorage Works

Submitted reports are saved in the browser's `localStorage` under this key:

```text
shiftnotes.reports.v1
```

Each saved report uses a simple object structure:

```js
{
  id: "report-...",
  date: "2026-05-19",
  shift: "AM",
  leadName: "Avery",
  notes: {
    eightySixed: "",
    menuService: "",
    maintenance: "",
    prepProduct: "",
    guestReminders: "",
    handoff: ""
  },
  createdAt: "2026-05-19T18:30:00.000Z"
}
```

Because the data shape is plain JSON, the storage functions in `script.js` can later be replaced with API calls without changing the form or report rendering much.

## Current Limitations

- Reports are saved only in the current browser on the current device.
- There is no login, user identity, or role-based access.
- Clearing browser data can remove saved reports.
- Multiple managers cannot share reports across devices.
- There is no audit history after a report is deleted.
- There is no offline sync or conflict handling.

## Future Supabase Upgrade Path

A future production version could replace localStorage with Supabase:

1. Add Supabase Auth so managers and shift leads can sign in.
2. Create a `shift_reports` table with columns for date, shift, lead name, note categories, created timestamp, and user/location ownership.
3. Replace `getReports()` and `saveReports()` in `script.js` with Supabase database reads and writes.
4. Add row-level security policies so users only see reports for their restaurant or assigned location.
5. Add permissions for roles such as owner, general manager, shift lead, and read-only staff.
6. Add optional filters for date, shift, location, and report author.

This first version keeps the interface and data model intentionally simple so that migration path stays clear.
