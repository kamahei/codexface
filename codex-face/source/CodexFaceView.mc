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
        var deviceSettings = System.getDeviceSettings();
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
        addDeviceSettingsData(data, deviceSettings);
        addActivityData(data, ActivityMonitor.getInfo());
        addSensorHistoryData(data);
        addUserProfileData(data);
        addWeatherData(data);
        addComplicationData(data);

        FaceDesign.draw(dc, clockTime, data, _isAwake, deviceRequiresBurnInProtection(deviceSettings));
    }

    function onHide() as Void {
    }

    function onPartialUpdate(dc as Dc) as Void {
        // AOD keeps second-by-second partial updates empty; minute redraws handle the sleep face.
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

    private function deviceRequiresBurnInProtection(settings) as Boolean {
        return (settings has :requiresBurnInProtection) && (settings.requiresBurnInProtection == true);
    }

    private function addDeviceSettingsData(data as Dictionary, settings) as Void {
        putBool(data, "vibrateOn", settings.vibrateOn);
        putBool(data, "tonesOn", settings.tonesOn);
        putBool(data, "phoneConnected", settings.phoneConnected);
        putBool(data, "is24Hour", settings.is24Hour);
        put(data, "distanceUnits", unitSystemString(settings.distanceUnits));
        put(data, "paceUnits", unitSystemString(settings.paceUnits));
        put(data, "elevationUnits", unitSystemString(settings.elevationUnits));
        put(data, "weightUnits", unitSystemString(settings.weightUnits));
        put(data, "heightUnits", unitSystemString(settings.heightUnits));
        put(data, "temperatureUnits", unitSystemString(settings.temperatureUnits));
        put(data, "alarmCount", settings.alarmCount);
        put(data, "notificationCount", settings.notificationCount);
        putBool(data, "activityTrackingOn", settings.activityTrackingOn);
        putBool(data, "doNotDisturb", settings.doNotDisturb);
        put(data, "screenShape", screenShapeString(settings.screenShape));
        put(data, "screenWidth", settings.screenWidth);
        put(data, "screenHeight", settings.screenHeight);
        putBool(data, "isTouchScreen", settings.isTouchScreen);
        put(data, "inputButtons", inputButtonsString(settings.inputButtons));
        put(data, "partNumber", settings.partNumber);
        put(data, "firmwareVersion", versionString(settings.firmwareVersion));
        put(data, "monkeyVersion", versionString(settings.monkeyVersion));
        putBool(data, "connectionAvailable", settings.connectionAvailable);
        put(data, "firstDayOfWeek", dayOfWeekString(settings.firstDayOfWeek));
        putBool(data, "requiresBurnInProtection", settings.requiresBurnInProtection);
        put(data, "systemLanguage", systemLanguageString(settings.systemLanguage));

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
            put(data, "phoneOperatingSystem", phoneOperatingSystemString(settings.phoneOperatingSystem));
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
            put(data, "weatherCondition", (conditions has :condition) ? weatherConditionString(conditions.condition) : null);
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
        put(data, prefix + "Condition", (forecast has :condition) ? weatherConditionString(forecast.condition) : null);
    }

    private function putHourlyForecast(data as Dictionary, prefix as String, forecast) as Void {
        if (forecast == null) {
            return;
        }

        put(data, prefix + "Time", (forecast has :forecastTime) ? momentValue(forecast.forecastTime) : null);
        putFixed(data, prefix + "Temperature", (forecast has :temperature) ? forecast.temperature : null, 1.0, "%.0f");
        put(data, prefix + "PrecipitationChance", (forecast has :precipitationChance) ? forecast.precipitationChance : null);
        put(data, prefix + "Condition", (forecast has :condition) ? weatherConditionString(forecast.condition) : null);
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

    private function unitSystemString(value) as String {
        if (value == null) {
            return "--";
        }
        var text = value.toString();
        if (text.equals("0") || text.equals("UNIT_METRIC") || text.equals("METRIC")) {
            return "Metric";
        }
        if (text.equals("1") || text.equals("UNIT_STATUTE") || text.equals("STATUTE")) {
            return "Statute";
        }
        return text;
    }

    private function screenShapeString(value) as String {
        if (value == null) {
            return "--";
        }
        var text = value.toString();
        if (text.equals("1") || text.equals("SCREEN_SHAPE_ROUND") || text.equals("ROUND")) {
            return "Round";
        }
        if (text.equals("2") || text.equals("SCREEN_SHAPE_SEMI_ROUND") || text.equals("SEMI_ROUND")) {
            return "Semi-Round";
        }
        if (text.equals("3") || text.equals("SCREEN_SHAPE_RECTANGLE") || text.equals("RECTANGLE")) {
            return "Rectangle";
        }
        if (text.equals("4") || text.equals("SCREEN_SHAPE_SEMI_OCTAGON") || text.equals("SEMI_OCTAGON")) {
            return "Semi-Octagon";
        }
        return text;
    }

    private function dayOfWeekString(value) as String {
        if (value == null) {
            return "--";
        }
        var text = value.toString();
        if (text.equals("1") || text.equals("DAY_SUNDAY") || text.equals("SUNDAY")) {
            return "SUN";
        }
        if (text.equals("2") || text.equals("DAY_MONDAY") || text.equals("MONDAY")) {
            return "MON";
        }
        if (text.equals("3") || text.equals("DAY_TUESDAY") || text.equals("TUESDAY")) {
            return "TUE";
        }
        if (text.equals("4") || text.equals("DAY_WEDNESDAY") || text.equals("WEDNESDAY")) {
            return "WED";
        }
        if (text.equals("5") || text.equals("DAY_THURSDAY") || text.equals("THURSDAY")) {
            return "THU";
        }
        if (text.equals("6") || text.equals("DAY_FRIDAY") || text.equals("FRIDAY")) {
            return "FRI";
        }
        if (text.equals("7") || text.equals("DAY_SATURDAY") || text.equals("SATURDAY")) {
            return "SAT";
        }
        return text;
    }

    private function phoneOperatingSystemString(value) as String {
        if (value == null) {
            return "--";
        }
        var text = value.toString();
        if (text.equals("0") || text.equals("PHONE_OS_NOT_KNOWN") || text.equals("NOT_KNOWN")) {
            return "Unknown";
        }
        if (text.equals("1") || text.equals("PHONE_OS_ANDROID") || text.equals("ANDROID")) {
            return "Android";
        }
        if (text.equals("2") || text.equals("PHONE_OS_IOS") || text.equals("IOS")) {
            return "iOS";
        }
        return text;
    }

    private function systemLanguageString(value) as String {
        if (value == null) {
            return "--";
        }
        var text = value.toString();
        if (text.equals("8389355") || text.equals("LANGUAGE_ENG") || text.equals("ENG") || text.equals("EN")) {
            return "English";
        }
        if (text.equals("8389373") || text.equals("LANGUAGE_JPN") || text.equals("JPN") || text.equals("JA")) {
            return "Japanese";
        }
        if (text.equals("8389372") || text.equals("LANGUAGE_CHS") || text.equals("CHS")) {
            return "Chinese Simplified";
        }
        if (text.equals("8389371") || text.equals("LANGUAGE_CHT") || text.equals("CHT")) {
            return "Chinese Traditional";
        }
        if (text.equals("8389696") || text.equals("LANGUAGE_KOR") || text.equals("KOR")) {
            return "Korean";
        }
        if (text.equals("8389357") || text.equals("LANGUAGE_FRE") || text.equals("FRE")) {
            return "French";
        }
        if (text.equals("8389358") || text.equals("LANGUAGE_DEU") || text.equals("DEU")) {
            return "German";
        }
        if (text.equals("8389369") || text.equals("LANGUAGE_SPA") || text.equals("SPA")) {
            return "Spanish";
        }
        return text;
    }

    private function inputButtonsString(value) as String {
        if (value == null) {
            return "--";
        }
        var buttons = value.toNumber();
        var result = "";
        result = appendInputButton(result, buttons, 0x00000001, "Select");
        result = appendInputButton(result, buttons, 0x00000002, "Up");
        result = appendInputButton(result, buttons, 0x00000004, "Down");
        result = appendInputButton(result, buttons, 0x00000008, "Menu");
        result = appendInputButton(result, buttons, 0x00000010, "Clock");
        result = appendInputButton(result, buttons, 0x00000020, "DownLeft");
        result = appendInputButton(result, buttons, 0x00000040, "DownRight");
        result = appendInputButton(result, buttons, 0x00000080, "Esc");
        result = appendInputButton(result, buttons, 0x00000100, "Find");
        result = appendInputButton(result, buttons, 0x00000200, "Lap");
        result = appendInputButton(result, buttons, 0x00000400, "Left");
        result = appendInputButton(result, buttons, 0x00000800, "Light");
        result = appendInputButton(result, buttons, 0x00001000, "Mode");
        result = appendInputButton(result, buttons, 0x00002000, "Page");
        result = appendInputButton(result, buttons, 0x00004000, "Power");
        result = appendInputButton(result, buttons, 0x00008000, "Reset");
        result = appendInputButton(result, buttons, 0x00010000, "Right");
        result = appendInputButton(result, buttons, 0x00020000, "Sport");
        result = appendInputButton(result, buttons, 0x00040000, "Start");
        result = appendInputButton(result, buttons, 0x00080000, "UpLeft");
        result = appendInputButton(result, buttons, 0x00100000, "UpRight");
        result = appendInputButton(result, buttons, 0x00200000, "ZoomIn");
        result = appendInputButton(result, buttons, 0x00400000, "ZoomOut");
        return result.equals("") ? "--" : result;
    }

    private function appendInputButton(result as String, buttons as Number, flag as Number, label as String) as String {
        if ((buttons & flag) == 0) {
            return result;
        }
        return result.equals("") ? label : result + " " + label;
    }

    private function genderString(value) as String {
        if (value == null) {
            return "--";
        }
        var text = value.toString();
        if (text.equals("0") || text.equals("GENDER_FEMALE") || text.equals("FEMALE") || text.equals("F")) {
            return "Female";
        }
        if (text.equals("1") || text.equals("GENDER_MALE") || text.equals("MALE") || text.equals("M")) {
            return "Male";
        }
        if (text.equals("2") || text.equals("GENDER_UNSPECIFIED") || text.equals("UNSPECIFIED")) {
            return "Unspecified";
        }
        return text;
    }

    private function weatherConditionString(value) as String {
        if (value == null) {
            return "--";
        }
        var text = value.toString();
        if (text.equals("0") || text.equals("CONDITION_CLEAR") || text.equals("CLEAR")) {
            return "Clear";
        }
        if (text.equals("1") || text.equals("CONDITION_PARTLY_CLOUDY") || text.equals("PARTLY_CLOUDY")) {
            return "Partly Cloudy";
        }
        if (text.equals("2") || text.equals("CONDITION_MOSTLY_CLOUDY") || text.equals("MOSTLY_CLOUDY")) {
            return "Mostly Cloudy";
        }
        if (text.equals("3") || text.equals("CONDITION_RAIN") || text.equals("RAIN")) {
            return "Rain";
        }
        if (text.equals("4") || text.equals("CONDITION_SNOW") || text.equals("SNOW")) {
            return "Snow";
        }
        if (text.equals("5") || text.equals("CONDITION_WINDY") || text.equals("WINDY")) {
            return "Windy";
        }
        if (text.equals("6") || text.equals("CONDITION_THUNDERSTORMS") || text.equals("THUNDERSTORMS")) {
            return "Thunderstorms";
        }
        if (text.equals("7") || text.equals("CONDITION_WINTRY_MIX") || text.equals("WINTRY_MIX")) {
            return "Wintry Mix";
        }
        if (text.equals("8") || text.equals("CONDITION_FOG") || text.equals("FOG")) {
            return "Fog";
        }
        if (text.equals("9") || text.equals("CONDITION_HAZY") || text.equals("HAZY")) {
            return "Hazy";
        }
        if (text.equals("10") || text.equals("CONDITION_HAIL") || text.equals("HAIL")) {
            return "Hail";
        }
        if (text.equals("11") || text.equals("CONDITION_SCATTERED_SHOWERS") || text.equals("SCATTERED_SHOWERS")) {
            return "Scattered Showers";
        }
        if (text.equals("12") || text.equals("CONDITION_SCATTERED_THUNDERSTORMS") || text.equals("SCATTERED_THUNDERSTORMS")) {
            return "Scattered Storms";
        }
        if (text.equals("13") || text.equals("CONDITION_UNKNOWN_PRECIPITATION") || text.equals("UNKNOWN_PRECIPITATION")) {
            return "Precipitation";
        }
        if (text.equals("14") || text.equals("CONDITION_LIGHT_RAIN") || text.equals("LIGHT_RAIN")) {
            return "Light Rain";
        }
        if (text.equals("15") || text.equals("CONDITION_HEAVY_RAIN") || text.equals("HEAVY_RAIN")) {
            return "Heavy Rain";
        }
        if (text.equals("16") || text.equals("CONDITION_LIGHT_SNOW") || text.equals("LIGHT_SNOW")) {
            return "Light Snow";
        }
        if (text.equals("17") || text.equals("CONDITION_HEAVY_SNOW") || text.equals("HEAVY_SNOW")) {
            return "Heavy Snow";
        }
        if (text.equals("18") || text.equals("CONDITION_LIGHT_RAIN_SNOW") || text.equals("LIGHT_RAIN_SNOW")) {
            return "Light Rain/Snow";
        }
        if (text.equals("19") || text.equals("CONDITION_HEAVY_RAIN_SNOW") || text.equals("HEAVY_RAIN_SNOW")) {
            return "Heavy Rain/Snow";
        }
        if (text.equals("20") || text.equals("CONDITION_CLOUDY") || text.equals("CLOUDY")) {
            return "Cloudy";
        }
        if (text.equals("21") || text.equals("CONDITION_RAIN_SNOW") || text.equals("RAIN_SNOW")) {
            return "Rain/Snow";
        }
        if (text.equals("22") || text.equals("CONDITION_PARTLY_CLEAR") || text.equals("PARTLY_CLEAR")) {
            return "Partly Clear";
        }
        if (text.equals("23") || text.equals("CONDITION_MOSTLY_CLEAR") || text.equals("MOSTLY_CLEAR")) {
            return "Mostly Clear";
        }
        if (text.equals("24") || text.equals("CONDITION_LIGHT_SHOWERS") || text.equals("LIGHT_SHOWERS")) {
            return "Light Showers";
        }
        if (text.equals("25") || text.equals("CONDITION_SHOWERS") || text.equals("SHOWERS")) {
            return "Showers";
        }
        if (text.equals("26") || text.equals("CONDITION_HEAVY_SHOWERS") || text.equals("HEAVY_SHOWERS")) {
            return "Heavy Showers";
        }
        if (text.equals("27") || text.equals("CONDITION_CHANCE_OF_SHOWERS") || text.equals("CHANCE_OF_SHOWERS")) {
            return "Chance Showers";
        }
        if (text.equals("28") || text.equals("CONDITION_CHANCE_OF_THUNDERSTORMS") || text.equals("CHANCE_OF_THUNDERSTORMS")) {
            return "Chance Storms";
        }
        if (text.equals("29") || text.equals("CONDITION_MIST") || text.equals("MIST")) {
            return "Mist";
        }
        if (text.equals("30") || text.equals("CONDITION_DUST") || text.equals("DUST")) {
            return "Dust";
        }
        if (text.equals("31") || text.equals("CONDITION_DRIZZLE") || text.equals("DRIZZLE")) {
            return "Drizzle";
        }
        if (text.equals("32") || text.equals("CONDITION_TORNADO") || text.equals("TORNADO")) {
            return "Tornado";
        }
        if (text.equals("33") || text.equals("CONDITION_SMOKE") || text.equals("SMOKE")) {
            return "Smoke";
        }
        if (text.equals("34") || text.equals("CONDITION_ICE") || text.equals("ICE")) {
            return "Ice";
        }
        if (text.equals("35") || text.equals("CONDITION_SAND") || text.equals("SAND")) {
            return "Sand";
        }
        if (text.equals("36") || text.equals("CONDITION_SQUALL") || text.equals("SQUALL")) {
            return "Squall";
        }
        if (text.equals("37") || text.equals("CONDITION_SANDSTORM") || text.equals("SANDSTORM")) {
            return "Sandstorm";
        }
        if (text.equals("38") || text.equals("CONDITION_VOLCANIC_ASH") || text.equals("VOLCANIC_ASH")) {
            return "Volcanic Ash";
        }
        if (text.equals("39") || text.equals("CONDITION_HAZE") || text.equals("HAZE")) {
            return "Haze";
        }
        if (text.equals("40") || text.equals("CONDITION_FAIR") || text.equals("FAIR")) {
            return "Fair";
        }
        if (text.equals("41") || text.equals("CONDITION_HURRICANE") || text.equals("HURRICANE")) {
            return "Hurricane";
        }
        if (text.equals("42") || text.equals("CONDITION_TROPICAL_STORM") || text.equals("TROPICAL_STORM")) {
            return "Tropical Storm";
        }
        if (text.equals("43") || text.equals("CONDITION_CHANCE_OF_SNOW") || text.equals("CHANCE_OF_SNOW")) {
            return "Chance Snow";
        }
        if (text.equals("44") || text.equals("CONDITION_CHANCE_OF_RAIN_SNOW") || text.equals("CHANCE_OF_RAIN_SNOW")) {
            return "Chance Rain/Snow";
        }
        if (text.equals("45") || text.equals("CONDITION_CLOUDY_CHANCE_OF_RAIN") || text.equals("CLOUDY_CHANCE_OF_RAIN")) {
            return "Cloudy, Chance Rain";
        }
        if (text.equals("46") || text.equals("CONDITION_CLOUDY_CHANCE_OF_SNOW") || text.equals("CLOUDY_CHANCE_OF_SNOW")) {
            return "Cloudy, Chance Snow";
        }
        if (text.equals("47") || text.equals("CONDITION_CLOUDY_CHANCE_OF_RAIN_SNOW") || text.equals("CLOUDY_CHANCE_OF_RAIN_SNOW")) {
            return "Cloudy, Chance Rain/Snow";
        }
        if (text.equals("48") || text.equals("CONDITION_FLURRIES") || text.equals("FLURRIES")) {
            return "Flurries";
        }
        if (text.equals("49") || text.equals("CONDITION_FREEZING_RAIN") || text.equals("FREEZING_RAIN")) {
            return "Freezing Rain";
        }
        if (text.equals("50") || text.equals("CONDITION_SLEET") || text.equals("SLEET")) {
            return "Sleet";
        }
        if (text.equals("51") || text.equals("CONDITION_ICE_SNOW") || text.equals("ICE_SNOW")) {
            return "Ice/Snow";
        }
        if (text.equals("52") || text.equals("CONDITION_THIN_CLOUDS") || text.equals("THIN_CLOUDS")) {
            return "Thin Clouds";
        }
        if (text.equals("53") || text.equals("CONDITION_UNKNOWN") || text.equals("UNKNOWN")) {
            return "Unknown";
        }
        return text;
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
