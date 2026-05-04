import Toybox.Activity;
import Toybox.ActivityMonitor;
import Toybox.Complications;
import Toybox.Graphics;
import Toybox.Lang;
import Toybox.SensorHistory;
import Toybox.System;
import Toybox.Time;
import Toybox.Time.Gregorian;
import Toybox.UserProfile;
import Toybox.WatchUi;
import Toybox.Weather;

class CodexFaceView extends WatchUi.WatchFace {
    private var _isAwake as Boolean;

    function initialize() {
        WatchFace.initialize();
        _isAwake = true;
    }

    function onLayout(dc as Dc) as Void {
    }

    function onShow() as Void {
    }

    function onUpdate(dc as Dc) as Void {
        var clockTime = System.getClockTime();
        var timeString = Lang.format("$1$:$2$", [
            clockTime.hour.format("%02d"),
            clockTime.min.format("%02d")
        ]);

        var now = Time.now();
        var dateInfo = Gregorian.info(now, Time.FORMAT_SHORT);
        var month = dateInfo.month.toNumber();
        var day = dateInfo.day.toNumber();
        var weekdayNumber = dateInfo.day_of_week.toNumber();
        var dateEn = Lang.format("$1$ $2$", [monthNameEn(month), day.format("%02d")]);
        var dateJa = Lang.format("$1$月$2$日", [month, day]);
        var weekdayEn = weekdayNameEn(weekdayNumber);
        var weekdayJa = weekdayNameJa(weekdayNumber);
        var data = {};

        put(data, "date", dateEn);
        put(data, "dateEn", dateEn);
        put(data, "dateJa", dateJa);
        put(data, "weekday", weekdayEn);
        put(data, "weekdayEn", weekdayEn);
        put(data, "weekdayJa", weekdayJa);
        put(data, "dateWeekEn", Lang.format("$1$ $2$", [weekdayEn, dateEn]));
        put(data, "dateWeekJa", Lang.format("$1$ $2$", [dateJa, weekdayJa]));
        put(data, "time", timeString);
        addSystemData(data);
        addDeviceSettingsData(data);
        addActivityData(data, ActivityMonitor.getInfo());
        addSensorHistoryData(data);
        addUserProfileData(data);
        addWeatherData(data);
        addComplicationData(data);

        FaceDesign.draw(dc, clockTime, data, _isAwake);
    }

    function onHide() as Void {
    }

    function onExitSleep() as Void {
        _isAwake = true;
        WatchUi.requestUpdate();
    }

    function onEnterSleep() as Void {
        _isAwake = false;
        WatchUi.requestUpdate();
    }

    private function put(data as Dictionary, key as String, value) as Void {
        data[key] = value == null ? "--" : value.toString();
    }

    private function putBool(data as Dictionary, key as String, value) as Void {
        if (value == null) {
            data[key] = "--";
        } else {
            data[key] = value ? "YES" : "NO";
        }
    }

    private function putFixed(data as Dictionary, key as String, value, divisor as Float, pattern as String) as Void {
        if (value == null) {
            data[key] = "--";
        } else {
            data[key] = (value.toFloat() / divisor).format(pattern);
        }
    }

    private function putDurationTime(data as Dictionary, key as String, value) as Void {
        if (value == null) {
            data[key] = "--";
            return;
        }

        var seconds = value.value();
        var hour = (seconds / 3600).toNumber();
        var minute = ((seconds % 3600) / 60).toNumber();
        data[key] = Lang.format("$1$:$2$", [
            hour.format("%02d"),
            minute.format("%02d")
        ]);
    }

    private function putMissing(data as Dictionary, key as String) as Void {
        data[key] = "--";
    }

    private function versionString(value as Array<Number> or Null) as String {
        if (value == null) {
            return "--";
        }

        var result = "";
        for (var i = 0; i < value.size(); i++) {
            if (i > 0) {
                result += ".";
            }
            result += value[i].toString();
        }
        return result;
    }

    private function momentValue(value) as String {
        if (value == null) {
            return "--";
        }

        var info = Gregorian.info(value, Time.FORMAT_SHORT);
        return Lang.format("$1$/$2$ $3$:$4$", [
            info.month.toNumber().format("%02d"),
            info.day.toNumber().format("%02d"),
            info.hour.toNumber().format("%02d"),
            info.min.toNumber().format("%02d")
        ]);
    }

    private function addSystemData(data as Dictionary) as Void {
        var stats = System.getSystemStats();

        putFixed(data, "battery", stats.battery, 1.0, "%.0f");
        putBool(data, "charging", stats.charging);
        putFixed(data, "freeMemoryKb", stats.freeMemory, 1024.0, "%.0f");
        putFixed(data, "usedMemoryKb", stats.usedMemory, 1024.0, "%.0f");
        putFixed(data, "totalMemoryKb", stats.totalMemory, 1024.0, "%.0f");

        if (stats has :batteryInDays) {
            putFixed(data, "batteryInDays", stats.batteryInDays, 1.0, "%.1f");
        } else {
            putMissing(data, "batteryInDays");
        }

        if (stats has :solarIntensity) {
            put(data, "solarIntensity", stats.solarIntensity);
        } else {
            putMissing(data, "solarIntensity");
        }
    }

    private function addDeviceSettingsData(data as Dictionary) as Void {
        var settings = System.getDeviceSettings();

        putBool(data, "vibrateOn", settings.vibrateOn);
        putBool(data, "tonesOn", settings.tonesOn);
        putBool(data, "phoneConnected", settings.phoneConnected);
        putBool(data, "is24Hour", settings.is24Hour);
        put(data, "distanceUnits", settings.distanceUnits);
        put(data, "paceUnits", settings.paceUnits);
        put(data, "elevationUnits", settings.elevationUnits);
        put(data, "weightUnits", settings.weightUnits);
        put(data, "heightUnits", settings.heightUnits);
        put(data, "temperatureUnits", settings.temperatureUnits);
        put(data, "alarmCount", settings.alarmCount);
        put(data, "notificationCount", settings.notificationCount);
        putBool(data, "activityTrackingOn", settings.activityTrackingOn);
        putBool(data, "doNotDisturb", settings.doNotDisturb);
        put(data, "screenShape", settings.screenShape);
        put(data, "screenWidth", settings.screenWidth);
        put(data, "screenHeight", settings.screenHeight);
        putBool(data, "isTouchScreen", settings.isTouchScreen);
        put(data, "inputButtons", settings.inputButtons);
        put(data, "partNumber", settings.partNumber);
        put(data, "firmwareVersion", versionString(settings.firmwareVersion));
        put(data, "monkeyVersion", versionString(settings.monkeyVersion));
        putBool(data, "connectionAvailable", settings.connectionAvailable);
        put(data, "firstDayOfWeek", settings.firstDayOfWeek);
        putBool(data, "requiresBurnInProtection", settings.requiresBurnInProtection);
        put(data, "systemLanguage", settings.systemLanguage);

        if (settings has :isGlanceModeEnabled) {
            putBool(data, "isGlanceModeEnabled", settings.isGlanceModeEnabled);
        } else {
            putMissing(data, "isGlanceModeEnabled");
        }

        if (settings has :isNightModeEnabled) {
            putBool(data, "isNightModeEnabled", settings.isNightModeEnabled);
        } else {
            putMissing(data, "isNightModeEnabled");
        }

        if (settings has :isEnhancedReadabilityModeEnabled) {
            putBool(data, "isEnhancedReadabilityModeEnabled", settings.isEnhancedReadabilityModeEnabled);
        } else {
            putMissing(data, "isEnhancedReadabilityModeEnabled");
        }

        if (settings has :fontScale) {
            putFixed(data, "fontScale", settings.fontScale, 1.0, "%.1f");
        } else {
            putMissing(data, "fontScale");
        }

        if (settings has :phoneOperatingSystem) {
            put(data, "phoneOperatingSystem", settings.phoneOperatingSystem);
        } else {
            putMissing(data, "phoneOperatingSystem");
        }
    }

    private function addActivityData(data as Dictionary, info as ActivityMonitor.Info) as Void {
        put(data, "steps", (info has :steps) ? info.steps : null);
        put(data, "stepGoal", (info has :stepGoal) ? info.stepGoal : null);
        put(data, "calories", (info has :calories) ? info.calories : null);
        putFixed(data, "distance", (info has :distance) ? info.distance : null, 100000.0, "%.1f");
        put(data, "floors", (info has :floorsClimbed) ? info.floorsClimbed : null);
        put(data, "floorsClimbed", (info has :floorsClimbed) ? info.floorsClimbed : null);
        put(data, "floorsClimbedGoal", (info has :floorsClimbedGoal) ? info.floorsClimbedGoal : null);
        put(data, "floorsDescended", (info has :floorsDescended) ? info.floorsDescended : null);
        putFixed(data, "metersClimbed", (info has :metersClimbed) ? info.metersClimbed : null, 1.0, "%.0f");
        putFixed(data, "metersDescended", (info has :metersDescended) ? info.metersDescended : null, 1.0, "%.0f");
        put(data, "moveBarLevel", (info has :moveBarLevel) ? info.moveBarLevel : null);
        put(data, "stress", (info has :stressScore) ? info.stressScore : null);
        put(data, "respiration", (info has :respirationRate) ? info.respirationRate : null);
        put(data, "timeToRecovery", (info has :timeToRecovery) ? info.timeToRecovery : null);
        put(data, "pushes", (info has :pushes) ? info.pushes : null);
        put(data, "pushGoal", (info has :pushGoal) ? info.pushGoal : null);
        putFixed(data, "pushDistance", (info has :pushDistance) ? info.pushDistance : null, 100000.0, "%.1f");

        if (info has :activeMinutesDay) {
            putActiveMinutes(data, "activeMinutesDay", info.activeMinutesDay, 0);
            putActiveMinutes(data, "activeMinutesDayModerate", info.activeMinutesDay, 1);
            putActiveMinutes(data, "activeMinutesDayVigorous", info.activeMinutesDay, 2);
        } else {
            putMissing(data, "activeMinutesDay");
            putMissing(data, "activeMinutesDayModerate");
            putMissing(data, "activeMinutesDayVigorous");
        }

        if (info has :activeMinutesWeek) {
            putActiveMinutes(data, "activeMinutes", info.activeMinutesWeek, 0);
            putActiveMinutes(data, "activeMinutesWeek", info.activeMinutesWeek, 0);
            putActiveMinutes(data, "activeMinutesWeekModerate", info.activeMinutesWeek, 1);
            putActiveMinutes(data, "activeMinutesWeekVigorous", info.activeMinutesWeek, 2);
        } else {
            putMissing(data, "activeMinutes");
            putMissing(data, "activeMinutesWeek");
            putMissing(data, "activeMinutesWeekModerate");
            putMissing(data, "activeMinutesWeekVigorous");
        }

        put(data, "activeMinutesWeekGoal", (info has :activeMinutesWeekGoal) ? info.activeMinutesWeekGoal : null);
        put(data, "heartRate", getHeartRateString());
    }

    private function putActiveMinutes(data as Dictionary, key as String, activeMinutes, field as Number) as Void {
        if (activeMinutes == null) {
            putMissing(data, key);
            return;
        }

        if (field == 1) {
            put(data, key, activeMinutes.moderate);
        } else if (field == 2) {
            put(data, key, activeMinutes.vigorous);
        } else {
            put(data, key, activeMinutes.total);
        }
    }

    private function addSensorHistoryData(data as Dictionary) as Void {
        put(data, "bodyBattery", getBodyBatteryString());
        put(data, "oxygenSaturation", getOxygenSaturationString());
        put(data, "elevation", getElevationString());
        put(data, "pressure", getPressureString());
        put(data, "temperature", getTemperatureString());
    }

    private function addUserProfileData(data as Dictionary) as Void {
        putMissing(data, "activityClass");
        putMissing(data, "averageRestingHeartRate");
        putMissing(data, "birthYear");
        putMissing(data, "gender");
        putMissing(data, "height");
        putMissing(data, "restingHeartRate");
        putMissing(data, "runningStepLength");
        putMissing(data, "sleepTime");
        putMissing(data, "vo2maxCycling");
        putMissing(data, "vo2maxRunning");
        putMissing(data, "wakeTime");
        putMissing(data, "walkingStepLength");
        putMissing(data, "weight");
        putMissing(data, "functionalThresholdPower");

        if (!((Toybox has :UserProfile) && (Toybox.UserProfile has :getProfile))) {
            return;
        }

        var profile = UserProfile.getProfile();

        put(data, "activityClass", (profile has :activityClass) ? profile.activityClass : null);
        put(data, "averageRestingHeartRate", (profile has :averageRestingHeartRate) ? profile.averageRestingHeartRate : null);
        put(data, "birthYear", (profile has :birthYear) ? profile.birthYear : null);
        put(data, "gender", (profile has :gender) ? genderString(profile.gender) : null);
        put(data, "height", (profile has :height) ? profile.height : null);
        put(data, "restingHeartRate", (profile has :restingHeartRate) ? profile.restingHeartRate : null);
        put(data, "runningStepLength", (profile has :runningStepLength) ? profile.runningStepLength : null);
        putDurationTime(data, "sleepTime", (profile has :sleepTime) ? profile.sleepTime : null);
        put(data, "vo2maxCycling", (profile has :vo2maxCycling) ? profile.vo2maxCycling : null);
        put(data, "vo2maxRunning", (profile has :vo2maxRunning) ? profile.vo2maxRunning : null);
        putDurationTime(data, "wakeTime", (profile has :wakeTime) ? profile.wakeTime : null);
        put(data, "walkingStepLength", (profile has :walkingStepLength) ? profile.walkingStepLength : null);
        putFixed(data, "weight", (profile has :weight) ? profile.weight : null, 1000.0, "%.1f");

        if ((Toybox.UserProfile has :getFunctionalThresholdPower) && (Toybox has :Activity)) {
            put(data, "functionalThresholdPower", UserProfile.getFunctionalThresholdPower(Activity.SPORT_CYCLING));
        }
    }

    private function addWeatherData(data as Dictionary) as Void {
        putMissing(data, "weatherTemperature");
        putMissing(data, "weatherFeelsLike");
        putMissing(data, "weatherHigh");
        putMissing(data, "weatherLow");
        putMissing(data, "weatherHumidity");
        putMissing(data, "weatherPrecipitationChance");
        putMissing(data, "weatherWindSpeed");
        putMissing(data, "weatherWindBearing");
        putMissing(data, "weatherPressure");
        putMissing(data, "weatherUvIndex");
        putMissing(data, "weatherCloudCover");
        putMissing(data, "weatherDewPoint");
        putMissing(data, "weatherVisibility");
        putMissing(data, "weatherCondition");
        putMissing(data, "weatherObservationTime");
        putWeatherForecastMissing(data);

        if (!((Toybox has :Weather) && (Toybox.Weather has :getCurrentConditions))) {
            return;
        }

        var conditions = Weather.getCurrentConditions();
        if (conditions != null) {
            putFixed(data, "weatherTemperature", (conditions has :temperature) ? conditions.temperature : null, 1.0, "%.0f");
            putFixed(data, "weatherFeelsLike", (conditions has :feelsLikeTemperature) ? conditions.feelsLikeTemperature : null, 1.0, "%.0f");
            putFixed(data, "weatherHigh", (conditions has :highTemperature) ? conditions.highTemperature : null, 1.0, "%.0f");
            putFixed(data, "weatherLow", (conditions has :lowTemperature) ? conditions.lowTemperature : null, 1.0, "%.0f");
            put(data, "weatherHumidity", (conditions has :relativeHumidity) ? conditions.relativeHumidity : null);
            put(data, "weatherPrecipitationChance", (conditions has :precipitationChance) ? conditions.precipitationChance : null);
            putFixed(data, "weatherWindSpeed", (conditions has :windSpeed) ? conditions.windSpeed : null, 1.0, "%.1f");
            put(data, "weatherWindBearing", (conditions has :windBearing) ? conditions.windBearing : null);
            putFixed(data, "weatherPressure", (conditions has :pressure) ? conditions.pressure : null, 100.0, "%.0f");
            putFixed(data, "weatherUvIndex", (conditions has :uvIndex) ? conditions.uvIndex : null, 1.0, "%.1f");
            put(data, "weatherCloudCover", (conditions has :cloudCover) ? conditions.cloudCover : null);
            putFixed(data, "weatherDewPoint", (conditions has :dewPoint) ? conditions.dewPoint : null, 1.0, "%.0f");
            putFixed(data, "weatherVisibility", (conditions has :visibility) ? conditions.visibility : null, 1000.0, "%.1f");
            put(data, "weatherCondition", (conditions has :condition) ? conditions.condition : null);
            put(data, "weatherObservationTime", (conditions has :observationTime) ? momentValue(conditions.observationTime) : null);
        }

        if (Toybox.Weather has :getDailyForecast) {
            var daily = Weather.getDailyForecast();
            if (daily != null) {
                for (var i = 0; (i < daily.size()) && (i < 4); i++) {
                    putDailyForecast(data, Lang.format("weatherDaily$1$", [i]), daily[i]);
                }
            }
        }

        if (Toybox.Weather has :getHourlyForecast) {
            var hourly = Weather.getHourlyForecast();
            if (hourly != null) {
                for (var j = 0; (j < hourly.size()) && (j < 4); j++) {
                    putHourlyForecast(data, Lang.format("weatherHourly$1$", [j]), hourly[j]);
                }
            }
        }
    }

    private function putWeatherForecastMissing(data as Dictionary) as Void {
        for (var i = 0; i < 4; i++) {
            var dailyPrefix = Lang.format("weatherDaily$1$", [i]);
            putMissing(data, dailyPrefix + "Time");
            putMissing(data, dailyPrefix + "High");
            putMissing(data, dailyPrefix + "Low");
            putMissing(data, dailyPrefix + "PrecipitationChance");
            putMissing(data, dailyPrefix + "Condition");

            var hourlyPrefix = Lang.format("weatherHourly$1$", [i]);
            putMissing(data, hourlyPrefix + "Time");
            putMissing(data, hourlyPrefix + "Temperature");
            putMissing(data, hourlyPrefix + "PrecipitationChance");
            putMissing(data, hourlyPrefix + "Condition");
            putMissing(data, hourlyPrefix + "Humidity");
            putMissing(data, hourlyPrefix + "WindSpeed");
            putMissing(data, hourlyPrefix + "WindBearing");
            putMissing(data, hourlyPrefix + "CloudCover");
            putMissing(data, hourlyPrefix + "DewPoint");
            putMissing(data, hourlyPrefix + "UvIndex");
        }
    }

    private function putDailyForecast(data as Dictionary, prefix as String, forecast) as Void {
        if (forecast == null) {
            return;
        }

        put(data, prefix + "Time", (forecast has :forecastTime) ? momentValue(forecast.forecastTime) : null);
        putFixed(data, prefix + "High", (forecast has :highTemperature) ? forecast.highTemperature : null, 1.0, "%.0f");
        putFixed(data, prefix + "Low", (forecast has :lowTemperature) ? forecast.lowTemperature : null, 1.0, "%.0f");
        put(data, prefix + "PrecipitationChance", (forecast has :precipitationChance) ? forecast.precipitationChance : null);
        put(data, prefix + "Condition", (forecast has :condition) ? forecast.condition : null);
    }

    private function putHourlyForecast(data as Dictionary, prefix as String, forecast) as Void {
        if (forecast == null) {
            return;
        }

        put(data, prefix + "Time", (forecast has :forecastTime) ? momentValue(forecast.forecastTime) : null);
        putFixed(data, prefix + "Temperature", (forecast has :temperature) ? forecast.temperature : null, 1.0, "%.0f");
        put(data, prefix + "PrecipitationChance", (forecast has :precipitationChance) ? forecast.precipitationChance : null);
        put(data, prefix + "Condition", (forecast has :condition) ? forecast.condition : null);
        put(data, prefix + "Humidity", (forecast has :relativeHumidity) ? forecast.relativeHumidity : null);
        putFixed(data, prefix + "WindSpeed", (forecast has :windSpeed) ? forecast.windSpeed : null, 1.0, "%.1f");
        put(data, prefix + "WindBearing", (forecast has :windBearing) ? forecast.windBearing : null);
        put(data, prefix + "CloudCover", (forecast has :cloudCover) ? forecast.cloudCover : null);
        putFixed(data, prefix + "DewPoint", (forecast has :dewPoint) ? forecast.dewPoint : null, 1.0, "%.0f");
        putFixed(data, prefix + "UvIndex", (forecast has :uvIndex) ? forecast.uvIndex : null, 1.0, "%.1f");
    }

    private function addComplicationData(data as Dictionary) as Void {
        addComplication(data, "complicationBattery", Complications.COMPLICATION_TYPE_BATTERY);
        addComplication(data, "complicationSteps", Complications.COMPLICATION_TYPE_STEPS);
        addComplication(data, "complicationCalories", Complications.COMPLICATION_TYPE_CALORIES);
        addComplication(data, "complicationFloorsClimbed", Complications.COMPLICATION_TYPE_FLOORS_CLIMBED);
        addComplication(data, "complicationIntensityMinutes", Complications.COMPLICATION_TYPE_INTENSITY_MINUTES);
        addComplication(data, "complicationDate", Complications.COMPLICATION_TYPE_DATE);
        addComplication(data, "complicationWeekdayMonthday", Complications.COMPLICATION_TYPE_WEEKDAY_MONTHDAY);
        addComplication(data, "complicationCurrentWeather", Complications.COMPLICATION_TYPE_CURRENT_WEATHER);
        addComplication(data, "complicationForecastWeather1Day", Complications.COMPLICATION_TYPE_FORECAST_WEATHER_1DAY);
        addComplication(data, "complicationForecastWeather2Day", Complications.COMPLICATION_TYPE_FORECAST_WEATHER_2DAY);
        addComplication(data, "complicationForecastWeather3Day", Complications.COMPLICATION_TYPE_FORECAST_WEATHER_3DAY);
        addComplication(data, "complicationCalendarEvents", Complications.COMPLICATION_TYPE_CALENDAR_EVENTS);
        addComplication(data, "complicationSunrise", Complications.COMPLICATION_TYPE_SUNRISE);
        addComplication(data, "complicationSunset", Complications.COMPLICATION_TYPE_SUNSET);
        addComplication(data, "complicationAltitude", Complications.COMPLICATION_TYPE_ALTITUDE);
        addComplication(data, "complicationSeaLevelPressure", Complications.COMPLICATION_TYPE_SEA_LEVEL_PRESSURE);
        addComplication(data, "complicationNotificationCount", Complications.COMPLICATION_TYPE_NOTIFICATION_COUNT);
        addComplication(data, "complicationHeartRate", Complications.COMPLICATION_TYPE_HEART_RATE);
        addComplication(data, "complicationWeeklyRunDistance", Complications.COMPLICATION_TYPE_WEEKLY_RUN_DISTANCE);
        addComplication(data, "complicationWeeklyBikeDistance", Complications.COMPLICATION_TYPE_WEEKLY_BIKE_DISTANCE);
        addComplication(data, "complicationRecoveryTime", Complications.COMPLICATION_TYPE_RECOVERY_TIME);
        addComplication(data, "complicationStress", Complications.COMPLICATION_TYPE_STRESS);
        addComplication(data, "complicationBodyBattery", Complications.COMPLICATION_TYPE_BODY_BATTERY);
        addComplication(data, "complicationVo2maxRun", Complications.COMPLICATION_TYPE_VO2MAX_RUN);
        addComplication(data, "complicationVo2maxBike", Complications.COMPLICATION_TYPE_VO2MAX_BIKE);
        addComplication(data, "complicationTrainingStatus", Complications.COMPLICATION_TYPE_TRAINING_STATUS);
        addComplication(data, "complicationRacePredictor5k", Complications.COMPLICATION_TYPE_RACE_PREDICTOR_5K);
        addComplication(data, "complicationRacePredictor10k", Complications.COMPLICATION_TYPE_RACE_PREDICTOR_10K);
        addComplication(data, "complicationRacePredictorHalfMarathon", Complications.COMPLICATION_TYPE_RACE_PREDICTOR_HALF_MARATHON);
        addComplication(data, "complicationRacePredictorMarathon", Complications.COMPLICATION_TYPE_RACE_PREDICTOR_MARATHON);
        addComplication(data, "complicationRacePacePredictor5k", Complications.COMPLICATION_TYPE_RACE_PACE_PREDICTOR_5K);
        addComplication(data, "complicationRacePacePredictor10k", Complications.COMPLICATION_TYPE_RACE_PACE_PREDICTOR_10K);
        addComplication(data, "complicationRacePacePredictorHalfMarathon", Complications.COMPLICATION_TYPE_RACE_PACE_PREDICTOR_HALF_MARATHON);
        addComplication(data, "complicationRacePacePredictorMarathon", Complications.COMPLICATION_TYPE_RACE_PACE_PREDICTOR_MARATHON);
        addComplication(data, "complicationPulseOx", Complications.COMPLICATION_TYPE_PULSE_OX);
        addComplication(data, "complicationRespirationRate", Complications.COMPLICATION_TYPE_RESPIRATION_RATE);
        addComplication(data, "complicationSolarInput", Complications.COMPLICATION_TYPE_SOLAR_INPUT);
        addComplication(data, "complicationCurrentTemperature", Complications.COMPLICATION_TYPE_CURRENT_TEMPERATURE);
        addComplication(data, "complicationHighLowTemperature", Complications.COMPLICATION_TYPE_HIGH_LOW_TEMPERATURE);
        addComplication(data, "complicationWheelchairPushes", Complications.COMPLICATION_TYPE_WHEELCHAIR_PUSHES);
        addComplication(data, "complicationLastGolfRoundScore", Complications.COMPLICATION_TYPE_LAST_GOLF_ROUND_SCORE);
    }

    private function addComplication(data as Dictionary, key as String, complicationType as Complications.Type) as Void {
        putMissing(data, key);

        if (!FaceDesign.wantsSource(key)) {
            return;
        }

        try {
            var complication = Complications.getComplication(new Complications.Id(complicationType));
            if (complication != null) {
                put(data, key, complication.value);
            }
        } catch (e instanceof Complications.ComplicationNotFoundException) {
        }
    }

    private function genderString(value) as String {
        if (value == null) {
            return "--";
        }
        if (value == UserProfile.GENDER_MALE) {
            return "M";
        }
        if (value == UserProfile.GENDER_FEMALE) {
            return "F";
        }
        return "--";
    }

    private function monthNameEn(month as Number) as String {
        var months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
        if ((month < 1) || (month > 12)) {
            return "--";
        }
        return months[month - 1];
    }

    private function weekdayNameEn(day as Number) as String {
        var days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
        if ((day < 1) || (day > 7)) {
            return "--";
        }
        return days[day - 1];
    }

    private function weekdayNameJa(day as Number) as String {
        var days = ["日", "月", "火", "水", "木", "金", "土"];
        if ((day < 1) || (day > 7)) {
            return "--";
        }
        return days[day - 1];
    }

    private function latestSampleString(iterator, divisor as Float, pattern as String) as String {
        if (iterator == null) {
            return "--";
        }

        var sample = iterator.next();
        if ((sample == null) || !(sample has :data) || (sample.data == null)) {
            return "--";
        }

        return (sample.data.toFloat() / divisor).format(pattern);
    }

    private function getBodyBatteryString() as String {
        if ((Toybox has :SensorHistory) && (Toybox.SensorHistory has :getBodyBatteryHistory)) {
            return latestSampleString(SensorHistory.getBodyBatteryHistory({}), 1.0, "%.0f");
        }
        return "--";
    }

    private function getOxygenSaturationString() as String {
        if ((Toybox has :SensorHistory) && (Toybox.SensorHistory has :getOxygenSaturationHistory)) {
            return latestSampleString(SensorHistory.getOxygenSaturationHistory({}), 1.0, "%.0f");
        }
        return "--";
    }

    private function getElevationString() as String {
        if ((Toybox has :SensorHistory) && (Toybox.SensorHistory has :getElevationHistory)) {
            return latestSampleString(SensorHistory.getElevationHistory({}), 1.0, "%.0f");
        }
        return "--";
    }

    private function getPressureString() as String {
        if ((Toybox has :SensorHistory) && (Toybox.SensorHistory has :getPressureHistory)) {
            return latestSampleString(SensorHistory.getPressureHistory({}), 100.0, "%.0f");
        }
        return "--";
    }

    private function getTemperatureString() as String {
        if ((Toybox has :SensorHistory) && (Toybox.SensorHistory has :getTemperatureHistory)) {
            return latestSampleString(SensorHistory.getTemperatureHistory({}), 1.0, "%.1f");
        }
        return "--";
    }

    private function getHeartRateString() as String {
        var iterator = ActivityMonitor.getHeartRateHistory(5, true);
        var sample = iterator.next();
        while (sample != null) {
            var heartRate = sample.heartRate;
            if ((heartRate != null) && (heartRate != ActivityMonitor.INVALID_HR_SAMPLE)) {
                return heartRate.toString();
            }
            sample = iterator.next();
        }
        return "--";
    }
}
