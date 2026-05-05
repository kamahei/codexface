# Data Sources

This reference lists source names that can be used by `dataText` and `iconDataText` elements. The browser Palette tab exposes these sources for on-demand placement. For Japanese, see [data-sources.ja.md](data-sources.ja.md).

## Scope

Codex Face aims to expose the data available to a third-party Connect IQ watch face through official Garmin APIs on modern devices such as tactix 8 / fēnix 8. It does not use Garmin-private native screens or undocumented device internals.

Values can still show `--` when the device, firmware, simulator, permission, cache state, or user setting does not provide that value.

Enum-backed sources are normalized before drawing. If Garmin returns a numeric enum value, `dataText` renders a readable label, and `iconDataText` can use a source-aware drawable icon for weather conditions instead of showing the raw number. Template enum labels and icon mappings live in `codex-face/design/enum-mappings.json`; browser edits are saved as user customization in `codex-face/local/design/enum-mappings.json`.

Official references:

- ActivityMonitor: https://developer.garmin.com/connect-iq/api-docs/Toybox/ActivityMonitor.html
- ActivityMonitor.Info: https://developer.garmin.com/connect-iq/api-docs/Toybox/ActivityMonitor/Info.html
- SensorHistory: https://developer.garmin.com/connect-iq/api-docs/Toybox/SensorHistory.html
- System.Stats: https://developer.garmin.com/connect-iq/api-docs/Toybox/System/Stats.html
- System.DeviceSettings: https://developer.garmin.com/connect-iq/api-docs/Toybox/System/DeviceSettings.html
- UserProfile.Profile: https://developer.garmin.com/connect-iq/api-docs/Toybox/UserProfile/Profile.html
- Weather: https://developer.garmin.com/connect-iq/api-docs/Toybox/Weather.html
- Complications: https://developer.garmin.com/connect-iq/api-docs/Toybox/Complications.html

## Time And Date

```text
time
date
dateEn
dateJa
weekday
weekdayEn
weekdayJa
dateWeekEn
dateWeekJa
```

Use the `En` or `Ja` variants to control language for weekday/date display.

## System Stats

```text
battery
batteryInDays
charging
solarIntensity
freeMemoryKb
usedMemoryKb
totalMemoryKb
```

## Device Settings

```text
vibrateOn
tonesOn
phoneConnected
is24Hour
distanceUnits
paceUnits
elevationUnits
weightUnits
heightUnits
temperatureUnits
alarmCount
notificationCount
activityTrackingOn
doNotDisturb
screenShape
screenWidth
screenHeight
isTouchScreen
inputButtons
partNumber
firmwareVersion
monkeyVersion
connectionAvailable
firstDayOfWeek
requiresBurnInProtection
systemLanguage
isGlanceModeEnabled
isNightModeEnabled
isEnhancedReadabilityModeEnabled
fontScale
phoneOperatingSystem
```

Enum-backed fields:

| Source | Garmin enum | Values rendered by Codex Face |
| --- | --- | --- |
| `distanceUnits`, `paceUnits`, `elevationUnits`, `weightUnits`, `heightUnits`, `temperatureUnits` | `System.UNIT_*` | `0` / `UNIT_METRIC` = `Metric`; `1` / `UNIT_STATUTE` = `Statute` |
| `screenShape` | `System.SCREEN_SHAPE_*` | `1` = `Round`; `2` = `Semi-Round`; `3` = `Rectangle`; `4` = `Semi-Octagon` |
| `inputButtons` | `System.BUTTON_INPUT_*` bitmask | Bit flags are rendered as button names such as `Select Up Down Menu`. See the official `System.ButtonInputs` constants. |
| `firstDayOfWeek` | `Gregorian.DAY_*` | `1` = `SUN`; `2` = `MON`; `3` = `TUE`; `4` = `WED`; `5` = `THU`; `6` = `FRI`; `7` = `SAT` |
| `systemLanguage` | `System.LANGUAGE_*` | Common values are rendered as language names. See the official `System.Language` constants for the complete list. |
| `phoneOperatingSystem` | `System.PHONE_OS_*` | `0` = `Unknown`; `1` = `Android`; `2` = `iOS` |

## Activity And Health

```text
steps
stepGoal
calories
distance
floors
floorsClimbed
floorsClimbedGoal
floorsDescended
metersClimbed
metersDescended
moveBarLevel
activeMinutes
activeMinutesDay
activeMinutesDayModerate
activeMinutesDayVigorous
activeMinutesWeek
activeMinutesWeekModerate
activeMinutesWeekVigorous
activeMinutesWeekGoal
stress
respiration
timeToRecovery
pushes
pushGoal
pushDistance
heartRate
bodyBattery
oxygenSaturation
elevation
pressure
temperature
```

`heartRate` uses recent heart-rate history instead of raw live sensor streaming. `bodyBattery`, oxygen saturation, elevation, pressure, and temperature use `SensorHistory`.

`moveBarLevel` is not an enum, but Garmin documents it as a level from `ActivityMonitor.MOVE_BAR_LEVEL_MIN` (`0`) through `MOVE_BAR_LEVEL_MAX` (`5`).

## User Profile

```text
activityClass
averageRestingHeartRate
birthYear
gender
height
restingHeartRate
runningStepLength
sleepTime
vo2maxCycling
vo2maxRunning
wakeTime
walkingStepLength
weight
functionalThresholdPower
```

Profile values are device/user values and should not be added to committed screenshots or sample data.

`gender` is read from the `UserProfile.GENDER_*` enum and rendered as `Female`, `Male`, or `Unspecified` instead of the raw enum value.

## Weather

Current conditions:

```text
weatherTemperature
weatherFeelsLike
weatherHigh
weatherLow
weatherHumidity
weatherPrecipitationChance
weatherWindSpeed
weatherWindBearing
weatherPressure
weatherUvIndex
weatherCloudCover
weatherDewPoint
weatherVisibility
weatherCondition
weatherObservationTime
```

Daily forecast for indexes `0` through `3`:

```text
weatherDaily0Time
weatherDaily0High
weatherDaily0Low
weatherDaily0PrecipitationChance
weatherDaily0Condition
```

Replace `0` with `1`, `2`, or `3` for later days.

Hourly forecast for indexes `0` through `3`:

```text
weatherHourly0Time
weatherHourly0Temperature
weatherHourly0PrecipitationChance
weatherHourly0Condition
weatherHourly0Humidity
weatherHourly0WindSpeed
weatherHourly0WindBearing
weatherHourly0CloudCover
weatherHourly0DewPoint
weatherHourly0UvIndex
```

Replace `0` with `1`, `2`, or `3` for later hours.

Weather condition sources (`weatherCondition`, `weatherDaily*Condition`, and `weatherHourly*Condition`) use Garmin `Weather.CONDITION_*` values. Codex Face renders the readable label below. When a weather condition source is displayed with `iconDataText` and no fixed bitmap icon is selected, the drawn icon is chosen from the same condition value.

| Value | Garmin enum | Rendered label |
| --- | --- | --- |
| `0` | `CONDITION_CLEAR` | `Clear` |
| `1` | `CONDITION_PARTLY_CLOUDY` | `Partly Cloudy` |
| `2` | `CONDITION_MOSTLY_CLOUDY` | `Mostly Cloudy` |
| `3` | `CONDITION_RAIN` | `Rain` |
| `4` | `CONDITION_SNOW` | `Snow` |
| `5` | `CONDITION_WINDY` | `Windy` |
| `6` | `CONDITION_THUNDERSTORMS` | `Thunderstorms` |
| `7` | `CONDITION_WINTRY_MIX` | `Wintry Mix` |
| `8` | `CONDITION_FOG` | `Fog` |
| `9` | `CONDITION_HAZY` | `Hazy` |
| `10` | `CONDITION_HAIL` | `Hail` |
| `11` | `CONDITION_SCATTERED_SHOWERS` | `Scattered Showers` |
| `12` | `CONDITION_SCATTERED_THUNDERSTORMS` | `Scattered Storms` |
| `13` | `CONDITION_UNKNOWN_PRECIPITATION` | `Precipitation` |
| `14` | `CONDITION_LIGHT_RAIN` | `Light Rain` |
| `15` | `CONDITION_HEAVY_RAIN` | `Heavy Rain` |
| `16` | `CONDITION_LIGHT_SNOW` | `Light Snow` |
| `17` | `CONDITION_HEAVY_SNOW` | `Heavy Snow` |
| `18` | `CONDITION_LIGHT_RAIN_SNOW` | `Light Rain/Snow` |
| `19` | `CONDITION_HEAVY_RAIN_SNOW` | `Heavy Rain/Snow` |
| `20` | `CONDITION_CLOUDY` | `Cloudy` |
| `21` | `CONDITION_RAIN_SNOW` | `Rain/Snow` |
| `22` | `CONDITION_PARTLY_CLEAR` | `Partly Clear` |
| `23` | `CONDITION_MOSTLY_CLEAR` | `Mostly Clear` |
| `24` | `CONDITION_LIGHT_SHOWERS` | `Light Showers` |
| `25` | `CONDITION_SHOWERS` | `Showers` |
| `26` | `CONDITION_HEAVY_SHOWERS` | `Heavy Showers` |
| `27` | `CONDITION_CHANCE_OF_SHOWERS` | `Chance Showers` |
| `28` | `CONDITION_CHANCE_OF_THUNDERSTORMS` | `Chance Storms` |
| `29` | `CONDITION_MIST` | `Mist` |
| `30` | `CONDITION_DUST` | `Dust` |
| `31` | `CONDITION_DRIZZLE` | `Drizzle` |
| `32` | `CONDITION_TORNADO` | `Tornado` |
| `33` | `CONDITION_SMOKE` | `Smoke` |
| `34` | `CONDITION_ICE` | `Ice` |
| `35` | `CONDITION_SAND` | `Sand` |
| `36` | `CONDITION_SQUALL` | `Squall` |
| `37` | `CONDITION_SANDSTORM` | `Sandstorm` |
| `38` | `CONDITION_VOLCANIC_ASH` | `Volcanic Ash` |
| `39` | `CONDITION_HAZE` | `Haze` |
| `40` | `CONDITION_FAIR` | `Fair` |
| `41` | `CONDITION_HURRICANE` | `Hurricane` |
| `42` | `CONDITION_TROPICAL_STORM` | `Tropical Storm` |
| `43` | `CONDITION_CHANCE_OF_SNOW` | `Chance Snow` |
| `44` | `CONDITION_CHANCE_OF_RAIN_SNOW` | `Chance Rain/Snow` |
| `45` | `CONDITION_CLOUDY_CHANCE_OF_RAIN` | `Cloudy, Chance Rain` |
| `46` | `CONDITION_CLOUDY_CHANCE_OF_SNOW` | `Cloudy, Chance Snow` |
| `47` | `CONDITION_CLOUDY_CHANCE_OF_RAIN_SNOW` | `Cloudy, Chance Rain/Snow` |
| `48` | `CONDITION_FLURRIES` | `Flurries` |
| `49` | `CONDITION_FREEZING_RAIN` | `Freezing Rain` |
| `50` | `CONDITION_SLEET` | `Sleet` |
| `51` | `CONDITION_ICE_SNOW` | `Ice/Snow` |
| `52` | `CONDITION_THIN_CLOUDS` | `Thin Clouds` |
| `53` | `CONDITION_UNKNOWN` | `Unknown` |

Location name/position fields are intentionally not exposed because they are more privacy-sensitive and `observationLocationName` is deprecated in the current SDK.

## Native Complications

These sources use Garmin native complications when the device provides them. Codex Face only queries a complication when a visible element uses that source.

```text
complicationBattery
complicationSteps
complicationCalories
complicationFloorsClimbed
complicationIntensityMinutes
complicationDate
complicationWeekdayMonthday
complicationCurrentWeather
complicationForecastWeather1Day
complicationForecastWeather2Day
complicationForecastWeather3Day
complicationCalendarEvents
complicationSunrise
complicationSunset
complicationAltitude
complicationSeaLevelPressure
complicationNotificationCount
complicationHeartRate
complicationWeeklyRunDistance
complicationWeeklyBikeDistance
complicationRecoveryTime
complicationStress
complicationBodyBattery
complicationVo2maxRun
complicationVo2maxBike
complicationTrainingStatus
complicationRacePredictor5k
complicationRacePredictor10k
complicationRacePredictorHalfMarathon
complicationRacePredictorMarathon
complicationRacePacePredictor5k
complicationRacePacePredictor10k
complicationRacePacePredictorHalfMarathon
complicationRacePacePredictorMarathon
complicationPulseOx
complicationRespirationRate
complicationSolarInput
complicationCurrentTemperature
complicationHighLowTemperature
complicationWheelchairPushes
complicationLastGolfRoundScore
```

## Icons

Garmin does not expose a general built-in Garmin health icon library for third-party watch faces. Codex Face uses project-owned bitmap/vector assets under `codex-face/resources/drawables/` and user-local assets under `codex-face/local/resources/drawables/`. Users can add local PNG/JPG/SVG icons from the browser Enum tab; the server updates the local drawable resource definition automatically. Normal local builds merge template and local drawable definitions, while `-Template` builds ignore local icons.
