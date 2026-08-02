package com.simats.myapplication;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.widget.Button;
import android.widget.Toast;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

public class PermissionActivity extends AppCompatActivity {

    private String sessionId;
    private static final int CAMERA_PERMISSION_CODE = 100;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        sessionId = getIntent().getStringExtra("session_id");

        // INSTANT BYPASS: If Android OS already granted permission previously, skip this entire UI!
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            goToNextScreen();
            finish(); // Kills the permission screen safely
            return;
        }

        // Load the Permission UI only if it has not been granted yet
        setContentView(R.layout.activity_permission);
        Button btnAllow = findViewById(R.id.btnAllow);
        btnAllow.setOnClickListener(v -> checkCameraPermission());
    }

    private void checkCameraPermission() {
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
            // Request permission
            ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.CAMERA}, CAMERA_PERMISSION_CODE);
        } else {
            // Already granted
            goToNextScreen();
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == CAMERA_PERMISSION_CODE) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                goToNextScreen();
                finish(); // Prevents navigating back
            } else {
                Toast.makeText(this, "Camera permission is absolutely necessary to visualize 3D products in your space. Please allow it.", Toast.LENGTH_LONG).show();
            }
        }
    }

    private void goToNextScreen() {
        Intent intent = new Intent(PermissionActivity.this, ModeSelectionActivity.class);
        intent.putExtra("session_id", sessionId);
        startActivity(intent);
    }
}
