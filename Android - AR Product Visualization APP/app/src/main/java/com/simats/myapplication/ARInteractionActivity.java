package com.simats.myapplication;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import androidx.appcompat.app.AppCompatActivity;

public class ARInteractionActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_ar_interaction);

        Button btnCapture = findViewById(R.id.btnCapture);
        btnCapture.setOnClickListener(v -> {
            Intent intent = new Intent(ARInteractionActivity.this, CapturePreviewActivity.class);
            startActivity(intent);
        });

        Button btnCloseAR = findViewById(R.id.btnCloseAR);
        btnCloseAR.setOnClickListener(v -> {
            Intent intent = new Intent(ARInteractionActivity.this, MainActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            startActivity(intent);
        });
    }
}
