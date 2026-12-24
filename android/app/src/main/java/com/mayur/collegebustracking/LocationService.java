
package com.mayur.collegebustracking;

import android.app.Service;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.Context;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.IBinder;
import android.os.Looper;
import android.util.Log;

import org.json.JSONObject;

import java.net.HttpURLConnection;
import java.net.URL;
import java.io.OutputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class LocationService extends Service {

    private static final String TAG = "LocationService";

    private static final String CHANNEL_ID = "bus_tracking_channel";
    private static final int NOTIFICATION_ID = 101;

    private static final String SERVER_URL =
            "https://college-bustrackingapp.onrender.com/location";

    private LocationManager locationManager;
    private LocationListener locationListener;

    private final ExecutorService networkExecutor =
            Executors.newSingleThreadExecutor();

    @Override
    public void onCreate() {
        super.onCreate();

        createNotificationChannel();
        locationManager =
                (LocationManager) getSystemService(Context.LOCATION_SERVICE);

        Log.d(TAG, "Location Service Created");
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {

        if (intent != null &&
                "STOP".equals(intent.getAction())) {

            stopSelf();
            return START_NOT_STICKY;
        }

        Notification notification = createNotification();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(
                    NOTIFICATION_ID,
                    notification,
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION
            );
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }

        startLocationUpdates();

        return START_STICKY;
    }

    private void createNotificationChannel() {

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {

            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    "Bus Live Tracking",
                    NotificationManager.IMPORTANCE_LOW
            );

            channel.setDescription("Driver live GPS tracking");

            NotificationManager manager =
                    getSystemService(NotificationManager.class);

            manager.createNotificationChannel(channel);
        }
    }

    private Notification createNotification() {

        Notification.Builder builder;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            builder = new Notification.Builder(this, CHANNEL_ID);
        } else {
            builder = new Notification.Builder(this);
        }

        return builder
                .setContentTitle("RouteMitra - Trip Active")
                .setContentText("Your bus location is being shared")
                .setSmallIcon(android.R.drawable.ic_menu_mylocation)
                .setOngoing(true)
                .build();
    }

    private void startLocationUpdates() {

        if (locationManager == null) return;

        if (checkSelfPermission(
                android.Manifest.permission.ACCESS_FINE_LOCATION
        ) != android.content.pm.PackageManager.PERMISSION_GRANTED &&
                checkSelfPermission(
                        android.Manifest.permission.ACCESS_COARSE_LOCATION
                ) != android.content.pm.PackageManager.PERMISSION_GRANTED) {

            Log.e(TAG, "Location permission not granted");
            stopSelf();
            return;
        }

        locationListener = new LocationListener() {

            @Override
            public void onLocationChanged(Location location) {

                double latitude = location.getLatitude();
                double longitude = location.getLongitude();
                float accuracy = location.getAccuracy();

                long timestamp = location.getTime();

                Log.d(TAG, "GPS: " + latitude + ", " + longitude);

                sendLocationToServer(
                        latitude,
                        longitude,
                        accuracy,
                        timestamp
                );
            }
        };

        try {
            locationManager.requestLocationUpdates(
                    LocationManager.GPS_PROVIDER,
                    2000,
                    0,
                    locationListener,
                    Looper.getMainLooper()
            );

            Log.d(TAG, "GPS updates started");

        } catch (SecurityException e) {
            Log.e(TAG, "GPS permission error", e);
            stopSelf();
        }
    }

    private void sendLocationToServer(
            double latitude,
            double longitude,
            float accuracy,
            long timestamp
    ) {

        networkExecutor.execute(() -> {

            HttpURLConnection connection = null;

            try {

                URL url = new URL(SERVER_URL);

                connection = (HttpURLConnection) url.openConnection();

                connection.setRequestMethod("POST");
                connection.setConnectTimeout(10000);
                connection.setReadTimeout(10000);
                connection.setDoOutput(true);

                connection.setRequestProperty(
                        "Content-Type",
                        "application/json"
                );

                JSONObject data = new JSONObject();

                data.put("busId", 101);
                data.put("latitude", latitude);
                data.put("longitude", longitude);
                data.put("accuracy", accuracy);
                data.put("timestamp", timestamp);

                byte[] body = data.toString().getBytes("UTF-8");

                try (OutputStream output = connection.getOutputStream()) {
                    output.write(body);
                    output.flush();
                }

                int responseCode = connection.getResponseCode();

                Log.d(TAG, "Server response: " + responseCode);

            } catch (Exception e) {

                Log.e(TAG, "Location upload failed", e);

            } finally {

                if (connection != null) {
                    connection.disconnect();
                }
            }
        });
    }

    @Override
    public void onDestroy() {

        if (locationManager != null && locationListener != null) {
            locationManager.removeUpdates(locationListener);
        }

        networkExecutor.shutdownNow();

        stopForeground(true);

        Log.d(TAG, "Location Service Stopped");

        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
