# Daily Report for iOS

Get the weather, daylight hours and today's calendar in a single iMessage each morning. Apple Shortcuts collects the weather and sends the message. [Scriptable](https://scriptable.app/) reads the calendar and formats the report on your iPhone.

## Example morning report

> ☀️ Good morning!  
> Monday, 5 April 2027
>
> 🌧️ Light Rain · 8°C (feels like 6°C)  
> ↓ 5°C · ↑ 12°C  
> 🌧️ Precipitation: 65% · 3.2 mm  
> 💨 Wind: 10.4 km/h SSW  
> 💧 Humidity: 85%
>
> 🌅 06:42 · 🌇 19:56  
> ☀️ Daylight: 13h 14m
>
> 📌 All-day events  
> • Spring break  
> • Library books due
>
> 📅 Today's schedule  
> ↤ 06:00 Night shift  
> 09:00–09:30 Team call  
> 15:00–16:00 Piano lesson

## Apps used

| App Store | Role in Daily Report |
| --- | --- |
| [Scriptable](https://apps.apple.com/de/app/scriptable/id1405459188) | Runs the JavaScript, reads calendar events and formats the report. |
| [Shortcuts](https://apps.apple.com/de/app/kurzbefehle/id915249334) | Schedules the morning run and passes weather data to Scriptable. |
| [Weather](https://apps.apple.com/de/app/wetter/id1069513131) | Supplies current conditions, the daily forecast, sunrise and sunset. |
| [Calendar](https://apps.apple.com/de/app/kalender/id1108185179) | Holds the all-day events and appointments included in the report. |
| [Messages](https://apps.apple.com/de/app/nachrichten/id1146560473) | Delivers the report to you via iMessage. |

## Get started

1. Install Scriptable on an iPhone with Shortcuts, Weather, Calendar and iMessage set up.
2. Copy [Daily Report.js](Daily%20Report.js) into a new Scriptable script named **Daily Report**. Run it once and grant calendar access. Running it directly previews the date and calendar. Weather comes from Shortcuts.
3. [Build the seven-action shortcut](docs/shortcut.md), check the recipient and test the report.
4. [Schedule the shortcut](docs/shortcut.md#schedule-the-report) for your preferred time.

## Personalize the report

Edit the `settings` object at the top of your local script.

| Setting | Default | Effect |
| --- | --- | --- |
| `name` | Empty | Adds a name to the greeting when filled in |
| `showFeelsLike`, `showWind`, `showHumidity` | On | Controls each weather detail independently |
| `showVisibility`, `showUV` | Off | Adds visibility in kilometres or the UV index |
| `showDaylight` | On | Adds the duration between sunrise and sunset |
| `dayOffset` | 0 | Shifts the date and calendar only. Leave at zero for today's weather and schedule |
| `debug` | Off | Prints the report, including event titles, to the Scriptable console |

## How calendar entries work

The report includes events from all accessible calendars that start before tomorrow and end after today's local midnight. It keeps past appointments from earlier today, recurring occurrences and identical titles. Empty sections disappear.

An arrow marks a timed event crossing a day boundary. `↤ 06:00` means it began earlier and ends at 06:00 today. `22:00 ↦` means it continues tomorrow. Two arrows mean it spans the day. An end time of `24:00` means midnight at the end of today.

## Privacy

The script makes no network requests and requires no API key. Apple Weather may use location and network services. Messages sends the report to the recipient configured in Shortcuts. Event titles can contain sensitive details and may appear in notifications or on synced devices. Check the recipient before enabling automation.

## License

Daily Report is available under the [MIT License](LICENSE).
