# Data Sources

This reference lists source names that can be used by `dataText` and `iconDataText` elements. The browser Palette tab exposes these sources for on-demand placement. For Japanese, see [data-sources.ja.md](data-sources.ja.md).

## Scope

Codex Face aims to expose the data available to a third-party Connect IQ watch face through official Garmin APIs on modern devices such as tactix 8 / fēnix 8. It does not use Garmin-private native screens or undocumented device internals.

Values can still show `--` when the device, firmware, simulator, permission, cache state, or user setting does not provide that value.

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

Garmin does not expose a general built-in Garmin health icon library for third-party watch faces. Codex Face uses simple drawn vector icons for `iconDataText` (`steps`, `heartRate`, `battery`, `calories`, `distance`, `weather`) or project-owned bitmap/vector assets under `codex-face/resources/drawables/`.
