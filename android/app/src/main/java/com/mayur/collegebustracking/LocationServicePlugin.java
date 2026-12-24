
package com.mayur.collegebustracking;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.util.Log;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.PermissionState;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
        name = "LocationService",
        permissions = {
                @Permission(
                        alias = "notifications",
                        strings = { Manifest.permission.POST_NOTIFICATIONS }
                )
        }
)
public class LocationServicePlugin extends Plugin {

    @PluginMethod
    public void start(PluginCall call) {

        boolean fineLocation =
                ContextCompat.checkSelfPermission(
                        getContext(),
                        Manifest.permission.ACCESS_FINE_LOCATION
                ) == PackageManager.PERMISSION_GRANTED;

        boolean coarseLocation =
                ContextCompat.checkSelfPermission(
                        getContext(),
                        Manifest.permission.ACCESS_COARSE_LOCATION
                ) == PackageManager.PERMISSION_GRANTED;

        if (!fineLocation && !coarseLocation) {
            call.reject("Location permission is not granted");
            return;
        }

        try {
            Intent intent = new Intent(
                    getContext(),
                    LocationService.class
            );

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                getContext().startForegroundService(intent);
            } else {
                getContext().startService(intent);
            }

            JSObject result = new JSObject();
            result.put("success", true);
            result.put("message", "Location service start requested");

            call.resolve(result);

        } catch (Exception e) {
            Log.e("LocationServicePlugin", "Start failed", e);
            call.reject("Unable to start location service", e);
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {

        try {
            Intent intent = new Intent(
                    getContext(),
                    LocationService.class
            );

            getContext().stopService(intent);

            JSObject result = new JSObject();
            result.put("success", true);
            result.put("message", "Location service stop requested");

            call.resolve(result);

        } catch (Exception e) {
            call.reject("Unable to stop location service", e);
        }
    }

    @PluginMethod
    public void requestNotificationPermission(PluginCall call) {

        if (Build.VERSION.SDK_INT < 33) {
            JSObject result = new JSObject();
            result.put("granted", true);
            call.resolve(result);
            return;
        }

        if (getPermissionState("notifications") == PermissionState.GRANTED) {
            JSObject result = new JSObject();
            result.put("granted", true);
            call.resolve(result);
            return;
        }

        requestPermissionForAlias(
                "notifications",
                call,
                "notificationPermissionCallback"
        );
    }

    @PermissionCallback
    private void notificationPermissionCallback(PluginCall call) {

        JSObject result = new JSObject();

        result.put(
                "granted",
                getPermissionState("notifications") == PermissionState.GRANTED
        );

        call.resolve(result);
    }
}
