import Toybox.Application;
import Toybox.Lang;
import Toybox.WatchUi;

class CodexFaceApp extends Application.AppBase {

    function initialize() {
        AppBase.initialize();
    }

    function onStart(state as Dictionary?) as Void {
    }

    function onStop(state as Dictionary?) as Void {
    }

    function getInitialView() as [Views] or [Views, InputDelegates] {
        return [ new CodexFaceView() ];
    }
}

function getApp() as CodexFaceApp {
    return Application.getApp() as CodexFaceApp;
}
