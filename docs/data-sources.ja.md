# データソース一覧

この文書は `dataText` と `iconDataText` の `source` に指定できる名前の一覧です。ブラウザのパレットタブでは、これらのソースを必要なときに配置できます。英語版は [data-sources.md](data-sources.md) です。

## 対象範囲

Codex Face は、tactix 8 / fēnix 8 などの現代的な Garmin デバイス上で、サードパーティ Connect IQ watch face が公式 API から取得できるデータを配置できるようにします。Garmin の非公開ネイティブ画面や未文書の内部データは使いません。

デバイス、ファームウェア、シミュレータ、権限、キャッシュ状態、ユーザー設定によって値が取得できない場合は `--` になります。

公式リファレンス:

- ActivityMonitor: https://developer.garmin.com/connect-iq/api-docs/Toybox/ActivityMonitor.html
- ActivityMonitor.Info: https://developer.garmin.com/connect-iq/api-docs/Toybox/ActivityMonitor/Info.html
- SensorHistory: https://developer.garmin.com/connect-iq/api-docs/Toybox/SensorHistory.html
- System.Stats: https://developer.garmin.com/connect-iq/api-docs/Toybox/System/Stats.html
- System.DeviceSettings: https://developer.garmin.com/connect-iq/api-docs/Toybox/System/DeviceSettings.html
- UserProfile.Profile: https://developer.garmin.com/connect-iq/api-docs/Toybox/UserProfile/Profile.html
- Weather: https://developer.garmin.com/connect-iq/api-docs/Toybox/Weather.html
- Complications: https://developer.garmin.com/connect-iq/api-docs/Toybox/Complications.html

## 時刻と日付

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

曜日や日付の表示言語は `En` または `Ja` の source で選びます。

## システム状態

```text
battery
batteryInDays
charging
solarIntensity
freeMemoryKb
usedMemoryKb
totalMemoryKb
```

## デバイス設定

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

## アクティビティとヘルス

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

`heartRate` は raw live sensor streaming ではなく、直近の heart-rate history を使います。`bodyBattery`、酸素飽和度、標高、気圧、温度は `SensorHistory` を使います。

## ユーザープロファイル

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

プロファイル値はユーザー固有の値です。コミットするスクリーンショットやサンプル値には入れないでください。

## 天気

現在の天気:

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

日別予報、index `0` から `3`:

```text
weatherDaily0Time
weatherDaily0High
weatherDaily0Low
weatherDaily0PrecipitationChance
weatherDaily0Condition
```

`0` を `1`、`2`、`3` に置き換えると後続日の値になります。

時間別予報、index `0` から `3`:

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

`0` を `1`、`2`、`3` に置き換えると後続時間の値になります。

観測地点名や位置は、位置情報に近く、現行 SDK で `observationLocationName` が deprecated のため公開していません。

## Native Complications

デバイスが提供する Garmin native complications を使う source です。Codex Face は、その source を使う表示中パーツがある場合だけ complication を取得します。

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

## アイコン

Garmin は、サードパーティ watch face が自由に使える汎用の Garmin ヘルスアイコンライブラリを公開していません。Codex Face では `iconDataText` 用のシンプルな描画アイコン（`steps`、`heartRate`、`battery`、`calories`、`distance`、`weather`）または `codex-face/resources/drawables/` に置いたプロジェクト所有の bitmap/vector 素材を使います。
