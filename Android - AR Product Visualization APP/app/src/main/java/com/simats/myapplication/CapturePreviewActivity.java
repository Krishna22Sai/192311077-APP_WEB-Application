package com.simats.myapplication;

import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import java.io.File;
import java.io.OutputStream;

public class CapturePreviewActivity extends AppCompatActivity {

    private String imagePath;
    private Bitmap capturedBitmap;
    private String sessionId;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_capture_preview);

        ImageView ivCapturePreview = findViewById(R.id.ivCapturePreview);
        imagePath = getIntent().getStringExtra("image_path");
        sessionId = getIntent().getStringExtra("session_id");

        if (imagePath != null) {
            File imgFile = new File(imagePath);
            if (imgFile.exists()) {
                capturedBitmap = BitmapFactory.decodeFile(imgFile.getAbsolutePath());
                ivCapturePreview.setImageBitmap(capturedBitmap);
            }
        }

        Button btnSave = findViewById(R.id.btnSave);
        btnSave.setOnClickListener(v -> {
            if (capturedBitmap != null) {
                saveImageToGallery(capturedBitmap);
                saveImageToBackend(capturedBitmap);
            } else {
                Toast.makeText(this, "No image to save!", Toast.LENGTH_SHORT).show();
            }
        });

        Button btnViewGallery = findViewById(R.id.btnViewGallery);
        if (btnViewGallery != null) {
            btnViewGallery.setOnClickListener(v -> {
                Intent intent = new Intent(CapturePreviewActivity.this, SavedImagesActivity.class);
                startActivity(intent);
            });
        }

        Button btnCloseAR = findViewById(R.id.btnCloseAR);
        btnCloseAR.setOnClickListener(v -> {
            if (MainActivity.isHostApp) {
                // Exits all AR module activities in this task and seamlessly returns to the caller
                finishAffinity();
            } else {
                Intent intent = new Intent(CapturePreviewActivity.this, ProductSelectionActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
                finishAffinity();
            }
        });
    }

    private void saveImageToGallery(Bitmap bitmap) {
        ContentValues values = new ContentValues();
        values.put(MediaStore.Images.Media.DISPLAY_NAME, "AR_Capture_" + System.currentTimeMillis() + ".jpg");
        values.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
        
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            values.put(MediaStore.Images.Media.IS_PENDING, 1);
            values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/AR_Captures");
        }

        Uri uri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
        
        try {
            if (uri != null) {
                OutputStream out = getContentResolver().openOutputStream(uri);
                bitmap.compress(Bitmap.CompressFormat.JPEG, 100, out);
                if (out != null) out.close();

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    values.clear();
                    values.put(MediaStore.Images.Media.IS_PENDING, 0);
                    getContentResolver().update(uri, values, null, null);
                }
                
                Toast.makeText(this, "Saved to Gallery successfully!", Toast.LENGTH_LONG).show();
            }
        } catch (Exception e) {
            e.printStackTrace();
            Toast.makeText(this, "Failed to save image", Toast.LENGTH_LONG).show();
        }
    }

    private void saveImageToBackend(Bitmap bitmap) {
        if (sessionId == null || sessionId.isEmpty()) return;
        
        java.io.ByteArrayOutputStream baos = new java.io.ByteArrayOutputStream();
        bitmap.compress(Bitmap.CompressFormat.JPEG, 80, baos);
        byte[] imageBytes = baos.toByteArray();
        String base64Image = android.util.Base64.encodeToString(imageBytes, android.util.Base64.DEFAULT);
        
        // Add required prefix matching what Django expects:
        String finalBase64 = "data:image/jpeg;base64," + base64Image;

        SaveCaptureRequest req = new SaveCaptureRequest(sessionId, finalBase64);
        
        ApiClient.getApiService().saveCapture(req).enqueue(new retrofit2.Callback<SaveCaptureResponse>() {
            @Override
            public void onResponse(retrofit2.Call<SaveCaptureResponse> call, retrofit2.Response<SaveCaptureResponse> response) {
                if (response.isSuccessful()) {
                    Toast.makeText(CapturePreviewActivity.this, "Cloud Sync Successful!", Toast.LENGTH_LONG).show();
                } else {
                    Toast.makeText(CapturePreviewActivity.this, "Cloud Sync Failed: " + response.code(), Toast.LENGTH_LONG).show();
                }
            }
            @Override
            public void onFailure(retrofit2.Call<SaveCaptureResponse> call, Throwable t) {
                Toast.makeText(CapturePreviewActivity.this, "Cloud Sync Error: " + t.getMessage(), Toast.LENGTH_LONG).show();
            }
        });
    }
}
