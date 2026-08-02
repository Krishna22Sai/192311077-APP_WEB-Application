package com.simats.myapplication;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import androidx.appcompat.app.AppCompatActivity;

public class ModeSelectionActivity extends AppCompatActivity {

    private String sessionId;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_mode_selection);

        sessionId = getIntent().getStringExtra("session_id");

        android.view.View btnDetectWall = findViewById(R.id.btnDetectWall);
        android.view.View btnDetectFloor = findViewById(R.id.btnDetectFloor);

        btnDetectWall.setOnClickListener(v -> navigateToPlacement("WALL"));
        btnDetectFloor.setOnClickListener(v -> navigateToPlacement("FLOOR"));
    }

    private void navigateToPlacement(String mode) {
        Intent intent = new Intent(ModeSelectionActivity.this, ARPlacementActivity.class);
        intent.putExtra("session_id", sessionId);
        intent.putExtra("MODE", mode);
        startActivity(intent);
    }
}
