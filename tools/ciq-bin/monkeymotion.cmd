@echo off
setlocal
set "CIQ_CFG=%APPDATA%\Garmin\ConnectIQ\current-sdk.cfg"
if not exist "%CIQ_CFG%" (
  echo Connect IQ SDK is not configured. Run Garmin SDK Manager and set an active SDK. 1>&2
  exit /b 1
)
set /p CIQ_SDK=<"%CIQ_CFG%"
if not exist "%CIQ_SDK%\bin\monkeymotion.bat" (
  echo monkeymotion was not found in "%CIQ_SDK%\bin". 1>&2
  exit /b 1
)
call "%CIQ_SDK%\bin\monkeymotion.bat" %*
