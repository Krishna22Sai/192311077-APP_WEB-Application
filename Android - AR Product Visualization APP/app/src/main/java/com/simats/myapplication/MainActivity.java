package com.simats.myapplication;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import java.util.UUID;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class MainActivity extends AppCompatActivity {

    private String resolvedModelUrl;
    public static boolean isHostApp = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        Intent intent = getIntent();
        String hostProductId = intent.getStringExtra("host_product_id");
        String hostProductName = intent.getStringExtra("host_product_name");
        String hostProductDesc = intent.getStringExtra("host_product_desc");
        String hostModelUrl = intent.getStringExtra("host_model_url");

        ProductManager.Product product;
        if (hostProductId != null && hostProductName != null) {
            // Received Intent from REAL Host App -> Build dynamic product representation
            isHostApp = true;
            product = new ProductManager.Product(hostProductId, hostProductName, 
                    hostProductDesc != null ? hostProductDesc : "Loaded from Host App", R.drawable.chair, 0);
            resolvedModelUrl = hostModelUrl;
        } else {
            // Offline/Standalone App launch
            isHostApp = false;
            product = ProductManager.getSelectedProduct();
            resolvedModelUrl = "https://mockedsystem.com/" + product.id + ".glb"; 
        }

        android.widget.ImageView ivProductDisplay = findViewById(R.id.ivProductDisplay);
        android.widget.TextView tvTitle = findViewById(R.id.tvTitle);
        android.widget.TextView tvDesc = findViewById(R.id.tvDesc);

        if (ivProductDisplay != null && product.imageResId != 0) ivProductDisplay.setImageResource(product.imageResId);
        if (tvTitle != null) tvTitle.setText(product.name);
        if (tvDesc != null) tvDesc.setText(product.description);

        Button btnArMode = findViewById(R.id.btnArMode);
        btnArMode.setOnClickListener(v -> startSessionAndGoToAR(product));

        android.widget.ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        android.widget.ImageView btnSavedImages = findViewById(R.id.btnSavedImages);
        if (btnSavedImages != null) {
            btnSavedImages.setOnClickListener(v -> {
                Intent galleryIntent = new Intent(MainActivity.this, SavedImagesActivity.class);
                startActivity(galleryIntent);
            });
        }
    }

    private void startSessionAndGoToAR(ProductManager.Product product) {
        String generatedSessionId = UUID.randomUUID().toString();

        // MOCK HOST APP PARAMETERS
        String hostAppId = "com.simats.mockHost";
        String mockProductId = product.id;
        String mockProductName = product.name;
        
        // Exact model url given by the host app (or dummy offline fallback url)
        String finalModelUrl = (resolvedModelUrl != null && !resolvedModelUrl.isEmpty()) 
                ? resolvedModelUrl 
                : "https://mockedsystem.com/" + product.id + ".glb";

        // Instatiate with the correct variable schemas
        SessionRequest request = new SessionRequest(hostAppId, mockProductId, mockProductName, finalModelUrl, 1.0, 0);

        ApiClient.getApiService().startSession(request).enqueue(new Callback<SessionResponse>() {
            @Override
            public void onResponse(Call<SessionResponse> call, Response<SessionResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    launchARFlow(response.body().getId());
                } else {
                    launchARFlow("offline-session-" + generatedSessionId);
                }
            }

            @Override
            public void onFailure(Call<SessionResponse> call, Throwable t) {
                launchARFlow("offline-session-" + generatedSessionId);
            }
        });
    }

    private void launchARFlow(String sessionId) {
        Intent intent = new Intent(MainActivity.this, PermissionActivity.class);
        intent.putExtra("session_id", sessionId);
        startActivity(intent);
    }
}
