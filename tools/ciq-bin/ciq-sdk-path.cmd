@echo off
setlocal
set "CIQ_CFG=%APPDATA%\Garmin\ConnectIQ\current-sdk.cfg"
if not exist "%CIQ_CFG%" (
  echo Connect IQ SDK is not configured. Run Garmin SDK Manager and set an active SDK. 1>&2
  exit /b 1
)
type "%CIQ_CFG%"
