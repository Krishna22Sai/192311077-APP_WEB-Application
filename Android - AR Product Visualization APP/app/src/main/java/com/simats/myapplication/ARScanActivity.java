package com.simats.myapplication;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.ImageView;
import androidx.appcompat.app.AppCompatActivity;

import com.google.ar.core.Plane;
import com.google.ar.sceneform.ux.ArFragment;

public class ARScanActivity extends AppCompatActivity {

    private String sessionId;
    private ArFragment arFragment;
    private Button btnContinue;
    private boolean isSurfaceDetected = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_ar_scan);

        sessionId = getIntent().getStringExtra("session_id");

        arFragment = (ArFragment) getSupportFragmentManager().findFragmentById(R.id.arFragment);

        ImageView btnClose = findViewById(R.id.btnClose);
        btnClose.setOnClickListener(v -> closeOrReturnToSelection());

        Button btnCancel = findViewById(R.id.btnCancel);
        btnCancel.setOnClickListener(v -> closeOrReturnToSelection());

        btnContinue = findViewById(R.id.btnContinue);
        btnContinue.setEnabled(false); // Initially disable until surface is found
        btnContinue.setAlpha(0.5f);

        android.widget.ProgressBar progressBar = findViewById(R.id.progressBar);
        progressBar.setIndeterminate(true); // Spin while scanning

        btnContinue.setOnClickListener(v -> {
            Intent intent = new Intent(ARScanActivity.this, ARPlacementActivity.class);
            intent.putExtra("session_id", sessionId);
            startActivity(intent);
        });

        // Listen to the AR scene for plane detection
        if (arFragment != null) {
            arFragment.getArSceneView().getScene().addOnUpdateListener(frameTime -> {
                if (isSurfaceDetected)
                    return; // Only trigger once

                com.google.ar.core.Frame frame = arFragment.getArSceneView().getArFrame();
                if (frame == null)
                    return;

                // Check if ARCore has identified at least one tracked plane
                for (Plane plane : frame.getUpdatedTrackables(Plane.class)) {
                    if (plane.getTrackingState() == com.google.ar.core.TrackingState.TRACKING) {
                        isSurfaceDetected = true;
                        runOnUiThread(() -> {
                            progressBar.setIndeterminate(false);
                            progressBar.setProgress(100);

                            btnContinue.setEnabled(true);
                            btnContinue.setAlpha(1.0f);
                            btnContinue.setText("Surface Detected! Continue");
                        });
                        break;
                    }
                }
            });
        }
    }

    private void closeOrReturnToSelection() {
        if (MainActivity.isHostApp) {
            finishAffinity();
        } else {
            Intent intent = new Intent(ARScanActivity.this, ProductSelectionActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
            finishAffinity();
        }
    }
}
