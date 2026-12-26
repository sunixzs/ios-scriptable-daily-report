# Build the Morning Report shortcut

[Back to Daily Report](../readme.md)

Create a shortcut named **Morning Report** on the iPhone. The seven actions below reproduce the working shortcut. Use metric weather units and a 24-hour clock.

## 1–3. Get the two weather inputs

1. **Get Current Weather** at **Current Location**. Use this result for the current readings.
2. **Get Weather Forecast** at **Current Location**. Choose **Daily**.
3. **Get Item from List**. Choose **First Item** and select the forecast from action 2 as its input. This gives today's forecast.

Both weather actions may label their output *Weather Conditions*. When choosing a Magic Variable, check which action produced it. The daily properties below come from the single item in action 3.

<img src="images/weather.webp" width="340" alt="Current weather and daily forecast actions, followed by First Item and the first weather dictionary fields">

## 4. Build the Dictionary

Add **Dictionary**. For each row, tap **Add New Item → Text**, enter the exact key, insert the indicated action's Magic Variable in the value field and tap the variable to select its property. Keep the units supplied by Weather.

| Key | Source | Property |
| --- | --- | --- |
| `condition` | 1 · Current | Condition |
| `temperature` | 1 · Current | Temperature |
| `feelsLike` | 1 · Current | Feels Like |
| `windSpeed` | 1 · Current | Wind Speed |
| `windDirection` | 1 · Current | Wind Direction |
| `humidity` | 1 · Current | Humidity |
| `visibility` | 1 · Current | Visibility |
| `uvIndex` | 1 · Current | UV Index |
| `low` | 3 · First Item | Low |
| `high` | 3 · First Item | High |
| `precipitationChance` | 3 · First Item | Precipitation Chance |
| `precipitationAmount` | 3 · First Item | Precipitation Amount |
| `sunrise` | 3 · First Item | Sunrise Time |
| `sunset` | 3 · First Item | Sunset Time |

The script expects wind in km/h, direction in degrees, humidity as a percentage and sunrise/sunset as times containing `HH:mm`. It accepts decimal commas and decimal points. English condition names select the weather icon.

For precipitation, a bare value from 0 to 1 is treated as a fraction. Use an explicit percent sign to disambiguate `1%` from `1` (100%). When the chance is positive, the script converts amounts in m, cm or mm to millimetres. This field measures precipitation and cannot supply a separate snow depth.

## 5. Run Scriptable

Add Scriptable's **Run Script** action. Select **saved script** and choose **Daily Report**. Expand the action using the blue arrow.

| Option | Value |
| --- | --- |
| Input Type | Dictionary or List (JSON) |
| Input | Dictionary from action 4 |
| Allow Long Running | Off |
| Show When Run | Off |
| Open When Run | Off |

## 6–7. Send one message

6. Add **Text**. Insert only **Script Result** from action 5. Leave out any extra text or quotation marks.
7. Add **Send Message**. Select the yellow **Text** result from action 6 as the message body. Choose your own iMessage-enabled number or email address. Expand the action and turn **Show Compose Sheet** off.

<img src="images/delivery.webp" width="340" alt="Remaining dictionary fields, Daily Report, Script Result in Text, and Send Message with the recipient blurred">

## Test before scheduling

To preview privately, replace action 7 temporarily with **Show Result** using the yellow **Text** variable. Check the weather, daylight and any calendar entries. Remove the preview and restore **Send Message** before scheduling. Run once while unlocked, approve the required permissions and verify delivery in Messages.

| Symptom | What to check |
| --- | --- |
| Raw JSON arrives | Trace Text back to Script Result and confirm the saved script is Daily Report. |
| Weather is missing | Check the Dictionary input in action 5 and the source of each weather property. |
| Calendar section is missing | Empty sections are expected. For known events, check Scriptable's full calendar access and run the script directly. |
| A sheet waits for confirmation | Remove any Show Result or Quick Look actions and check the switches in actions 5 and 7. |
| The preview works but delivery stalls | Check the conversation for a pending message before retrying. Test a short message to the same address in Messages. |

## Schedule the report

In **Shortcuts → Automation**, create a **Time of Day** personal automation. Choose a time such as **07:00**, set the repeat interval to **Daily**, select **Run Immediately** and choose **Morning Report**. If the automation already exists, point it to this shortcut to avoid duplicate messages.
