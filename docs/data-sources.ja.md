# データソース一覧

この文書は `dataText` と `iconDataText` の `source` に指定できる名前の一覧です。ブラウザのパレットタブでは、これらのソースを必要なときに配置できます。英語版は [data-sources.md](data-sources.md) です。

## 対象範囲

Codex Face は、tactix 8 / fēnix 8 などの現代的な Garmin デバイス上で、サードパーティ Connect IQ watch face が公式 API から取得できるデータを配置できるようにします。Garmin の非公開ネイティブ画面や未文書の内部データは使いません。

デバイス、ファームウェア、シミュレータ、権限、キャッシュ状態、ユーザー設定によって値が取得できない場合は `--` になります。

enum 由来の source は描画前に正規化します。Garmin が数値 enum を返す場合でも、`dataText` は読みやすいラベルを表示し、天気 condition の `iconDataText` は raw 数値ではなく condition に応じた描画アイコンを使えます。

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

enum 由来のフィールド:

| Source | Garmin enum | Codex Face の表示 |
| --- | --- | --- |
| `distanceUnits`、`paceUnits`、`elevationUnits`、`weightUnits`、`heightUnits`、`temperatureUnits` | `System.UNIT_*` | `0` / `UNIT_METRIC` = `Metric`; `1` / `UNIT_STATUTE` = `Statute` |
| `screenShape` | `System.SCREEN_SHAPE_*` | `1` = `Round`; `2` = `Semi-Round`; `3` = `Rectangle`; `4` = `Semi-Octagon` |
| `inputButtons` | `System.BUTTON_INPUT_*` bitmask | bit flag を `Select Up Down Menu` のようなボタン名として表示します。完全な値は公式の `System.ButtonInputs` constants を参照してください。 |
| `firstDayOfWeek` | `Gregorian.DAY_*` | `1` = `SUN`; `2` = `MON`; `3` = `TUE`; `4` = `WED`; `5` = `THU`; `6` = `FRI`; `7` = `SAT` |
| `systemLanguage` | `System.LANGUAGE_*` | よく使う値は言語名として表示します。完全な一覧は公式の `System.Language` constants を参照してください。 |
| `phoneOperatingSystem` | `System.PHONE_OS_*` | `0` = `Unknown`; `1` = `Android`; `2` = `iOS` |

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

`moveBarLevel` は enum ではありませんが、Garmin では `ActivityMonitor.MOVE_BAR_LEVEL_MIN` (`0`) から `MOVE_BAR_LEVEL_MAX` (`5`) までの level として定義されています。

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

`gender` は `UserProfile.GENDER_*` enum から読み取り、raw enum 値ではなく `Female`、`Male`、`Unspecified` として表示します。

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

天気 condition source（`weatherCondition`、`weatherDaily*Condition`、`weatherHourly*Condition`）は Garmin `Weather.CONDITION_*` の値です。Codex Face は下表の表示ラベルに変換します。天気 condition source を `iconDataText` で表示し、固定 bitmap icon が選ばれていない場合は、同じ condition 値から描画アイコンを選びます。

| 値 | Garmin enum | 表示ラベル |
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

## enum とアイコン表示

enum を返す source は描画前に正規化されます。Garmin が数値 enum を返しても、`dataText` は読みやすいラベルを表示し、`iconDataText` は天気などの値に応じた drawable アイコンを表示できます。

テンプレートの enum ラベルとアイコン対応は `codex-face\design\enum-mappings.json` にあります。ブラウザの Enum タブで編集した内容は、ユーザーカスタマイズとして `codex-face\local\design\enum-mappings.json` に保存されます。

ユーザーが追加する PNG/JPG/SVG アイコンは、Enum タブからアップロードします。ファイルは `codex-face\local\resources\drawables\` に保存され、local の `drawables.xml` はサーバーが自動更新します。通常の local ビルドではテンプレートと local の drawable 定義をマージし、`-Template` ビルドでは local アイコンを使いません。

## アイコン

Garmin は、サードパーティ watch face が自由に使える汎用の Garmin ヘルスアイコンライブラリを公開していません。Codex Face では `codex-face/resources/drawables/` に置いたプロジェクト所有の bitmap/vector 素材と、`codex-face/local/resources/drawables/` に置いたユーザー local 素材を使います。ユーザー local アイコンはブラウザの Enum タブから追加できます。
