package com.simats.myapplication;

import android.content.Intent;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.HandlerThread;
import android.util.Log;
import android.view.PixelCopy;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;

import com.google.ar.core.Anchor;
import com.google.ar.sceneform.AnchorNode;
import com.google.ar.sceneform.ArSceneView;
import com.google.ar.sceneform.rendering.ModelRenderable;
import com.google.ar.sceneform.ux.ArFragment;
import com.google.ar.sceneform.ux.TransformableNode;
import com.google.ar.core.Plane;
import com.google.ar.sceneform.math.Quaternion;
import com.google.ar.sceneform.math.Vector3;

import java.io.File;
import java.io.FileOutputStream;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ARPlacementActivity extends AppCompatActivity {

    private String sessionId;
    private ArFragment arFragment;
    private ModelRenderable productRenderable;
    private boolean isModelPlaced = false;

    private Button btnCapture;
    private TextView tvInstruction;

    private String mode = "FLOOR"; // Default mode

    private String fallbackModelUrl; // Will be initialized in onCreate
    private float serverScale = 0.1f; // Default small scale to avoid zoomed-in models
    private int serverRotation = 0;
    private com.google.ar.sceneform.ux.TransformableNode activeModelNode;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_ar_placement);

        // Initialize fallback offline model path from selected product
        int selectedModelResId = ProductManager.getSelectedProduct().modelResId;
        fallbackModelUrl = "android.resource://" + getPackageName() + "/" + selectedModelResId;

        sessionId = getIntent().getStringExtra("session_id");
        if (sessionId == null || sessionId.isEmpty()) {
            sessionId = java.util.UUID.randomUUID().toString();
        }

        arFragment = (ArFragment) getSupportFragmentManager().findFragmentById(R.id.arFragment);

        if (arFragment != null) {
            arFragment.setOnSessionConfigurationListener((session, config) -> {
                // Focus mode AUTO is critical for wall surface feature point detection
                config.setFocusMode(com.google.ar.core.Config.FocusMode.AUTO);

                // ENABLE FULL PLANE DETECTION (Horizontal + Vertical)
                config.setPlaneFindingMode(com.google.ar.core.Config.PlaneFindingMode.HORIZONTAL_AND_VERTICAL);
                config.setLightEstimationMode(com.google.ar.core.Config.LightEstimationMode.ENVIRONMENTAL_HDR);

                // SUPPORT LOW-TEXTURE WALL DETECTION
                if (session.isDepthModeSupported(com.google.ar.core.Config.DepthMode.AUTOMATIC)) {
                    config.setDepthMode(com.google.ar.core.Config.DepthMode.AUTOMATIC);
                }

                // Use Instant Placement Mode
                config.setInstantPlacementMode(com.google.ar.core.Config.InstantPlacementMode.LOCAL_Y_UP);

                // CRITICAL: Force apply the configuration to the session!
                session.configure(config);
            });

            // Ensure Plane Renderer is enabled and visible so surface dots show up on walls & floors!
            if (arFragment.getArSceneView() != null) {
                arFragment.getArSceneView().getPlaneRenderer().setEnabled(true);
                arFragment.getArSceneView().getPlaneRenderer().setVisible(true);
            }
        }

        btnCapture = findViewById(R.id.btnCapture);
        tvInstruction = findViewById(R.id.tvInstruction);

        // Extract detection mode
        if (getIntent().hasExtra("MODE")) {
            mode = getIntent().getStringExtra("MODE");
            if (mode == null)
                mode = "FLOOR";
        }

        // Update UI instructions dynamically
        if ("WALL".equals(mode)) {
            tvInstruction.setText("Move camera side-to-side to detect wall surface");
        } else {
            tvInstruction.setText("Move camera slowly to detect floor surface");
        }

        // Fetch AR model from server, fallback to Sample Model if fails
        fetchModelData();

        // 🚨 REAL-TIME SURFACE DETECTION GUIDANCE (Non-destructive)
        if (arFragment != null) {
            arFragment.getArSceneView().getScene().addOnUpdateListener(frameTime -> {
                com.google.ar.core.Frame frame = arFragment.getArSceneView().getArFrame();
                if (frame == null || isModelPlaced)
                    return;

                boolean verticalPlaneFound = false;
                boolean horizontalPlaneFound = false;

                for (com.google.ar.core.Plane plane : frame.getUpdatedTrackables(com.google.ar.core.Plane.class)) {
                    if (plane.getTrackingState() == com.google.ar.core.TrackingState.TRACKING) {
                        if (plane.getType() == com.google.ar.core.Plane.Type.VERTICAL) {
                            verticalPlaneFound = true;
                        } else if (plane.getType() == com.google.ar.core.Plane.Type.HORIZONTAL_UPWARD_FACING) {
                            horizontalPlaneFound = true;
                        }
                    }
                }

                if ("WALL".equals(mode)) {
                    if (verticalPlaneFound) {
                        tvInstruction.setText("✨ Wall Surface Detected!\nTap on the dotted wall to place product");
                    } else {
                        tvInstruction.setText("Move camera side-to-side across the wall\nto detect surface dots");
                    }
                } else {
                    if (horizontalPlaneFound) {
                        tvInstruction.setText("✨ Floor Surface Detected!\nTap on the dotted floor to place product");
                    } else {
                        tvInstruction.setText("Move camera slowly to detect floor surface");
                    }
                }
            });
        }

        // Listen for user TAP to place the model
        if (arFragment != null) {
            arFragment.setOnTapArPlaneListener((hitResult, plane, motionEvent) -> {
                if (isModelPlaced) {
                    Toast.makeText(this, "Model already placed! Use gestures to interact.", Toast.LENGTH_SHORT).show();
                    return;
                }
                if (productRenderable == null) {
                    Toast.makeText(this, "Model is still loading, please wait...", Toast.LENGTH_SHORT).show();
                    return;
                }

                com.google.ar.core.Plane targetPlane = plane;
                Anchor anchor = null;

                if (hitResult != null) {
                    anchor = hitResult.createAnchor();
                }

                // Fallback hit testing on frame if default plane listener target is unclassified
                if ((targetPlane == null || ("WALL".equals(mode) && targetPlane.getType() != Plane.Type.VERTICAL))
                        && arFragment.getArSceneView().getArFrame() != null) {
                    for (com.google.ar.core.HitResult hit : arFragment.getArSceneView().getArFrame().hitTest(motionEvent)) {
                        com.google.ar.core.Trackable trackable = hit.getTrackable();
                        if (trackable instanceof com.google.ar.core.Plane) {
                            com.google.ar.core.Plane p = (com.google.ar.core.Plane) trackable;
                            if ("WALL".equals(mode) && p.getType() == Plane.Type.VERTICAL) {
                                targetPlane = p;
                                anchor = hit.createAnchor();
                                break;
                            } else if ("FLOOR".equals(mode) && p.getType() == Plane.Type.HORIZONTAL_UPWARD_FACING) {
                                targetPlane = p;
                                anchor = hit.createAnchor();
                                break;
                            }
                        }
                    }
                }

                if (targetPlane == null) {
                    Toast.makeText(this, "Detecting surface... Please tap a recognized dotted area.",
                            Toast.LENGTH_SHORT).show();
                    return;
                }

                // Strict Mode Filtering with friendly user feedback (No activity termination!)
                if ("WALL".equals(mode)) {
                    if (targetPlane.getType() != Plane.Type.VERTICAL) {
                        Toast.makeText(this, "⚠️ Please tap directly on the vertical WALL surface.", Toast.LENGTH_SHORT).show();
                        return;
                    }
                } else if ("FLOOR".equals(mode)) {
                    if (targetPlane.getType() != Plane.Type.HORIZONTAL_UPWARD_FACING) {
                        Toast.makeText(this, "⚠️ Please tap directly on a horizontal FLOOR surface.", Toast.LENGTH_SHORT).show();
                        return;
                    }
                }

                if (anchor == null) {
                    if (hitResult != null) {
                        anchor = hitResult.createAnchor();
                    } else {
                        anchor = targetPlane.createAnchor(targetPlane.getCenterPose());
                    }
                }
                AnchorNode anchorNode = new AnchorNode(anchor);
                anchorNode.setParent(arFragment.getArSceneView().getScene());

                // Create the Interactive Node
                activeModelNode = new TransformableNode(arFragment.getTransformationSystem());
                activeModelNode.setParent(anchorNode);

                // CRITICAL FIX: TransformableNode continuously resets pitch/roll to 0 during
                // gestures!
                // To prevent wall posters from snapping out of the wall, we attach the
                // Renderable
                // to a dedicated child node and apply the -90 pitch there!
                com.google.ar.sceneform.Node renderableNode = new com.google.ar.sceneform.Node();
                renderableNode.setParent(activeModelNode);
                renderableNode.setRenderable(productRenderable);

                // --- Apply Host App Details (Scale) ---
                activeModelNode.getScaleController().setMinScale(0.01f);
                activeModelNode.getScaleController().setMaxScale(10.0f);
                activeModelNode.getScaleController().setSensitivity(0.05f);
                activeModelNode.setLocalScale(new Vector3(serverScale, serverScale, serverScale));

                Log.d("AR_DEBUG", "Plane type: " + targetPlane.getType());

                if (targetPlane.getType() == Plane.Type.HORIZONTAL_UPWARD_FACING) {
                    // Place object on floor/table, oriented towards camera
                    renderableNode.setLocalRotation(Quaternion.identity());

                    if (arFragment != null && arFragment.getArSceneView() != null) {
                        Vector3 cameraPosition = arFragment.getArSceneView().getScene().getCamera().getWorldPosition();
                        Vector3 nodePosition = activeModelNode.getWorldPosition();
                        Vector3 direction = Vector3.subtract(cameraPosition, nodePosition);
                        direction.y = 0f; // Keep rotation upright on horizontal plane
                        if (direction.length() > 0.001f) {
                            Quaternion lookRotation = Quaternion.lookRotation(direction, Vector3.up());
                            activeModelNode.setWorldRotation(lookRotation);
                        }
                    }
                } else if (plane.getType() == Plane.Type.VERTICAL) {
                    // Place object on wall: Pitch backward 90 degrees around X so model's front (+Z) faces OUT into the room towards camera
                    Quaternion qWall = Quaternion.axisAngle(new Vector3(1f, 0, 0), -90f);
                    renderableNode.setLocalRotation(qWall);
                } else {
                    // Default fallback for other surface types
                    renderableNode.setLocalRotation(Quaternion.identity());
                }
                // --------------------------------------------------

                activeModelNode.select();

                isModelPlaced = true;

                // Switch UI to Capture Mode
                if (tvInstruction != null)
                    tvInstruction.setVisibility(View.GONE);
                if (btnCapture != null)
                    btnCapture.setVisibility(View.VISIBLE);
            });
        }

        // Capture Button transitions to Screen 6 with the screenshot
        if (btnCapture != null) {
            btnCapture.setOnClickListener(v -> takePhotoAndGoToScreen6());
        }

        ImageView btnCloseIcon = findViewById(R.id.btnCloseIcon);
        if (btnCloseIcon != null) {
            btnCloseIcon.setOnClickListener(v -> navigateToHost());
        }

        Button btnCloseAR = findViewById(R.id.btnCloseAR);
        if (btnCloseAR != null) {
            btnCloseAR.setOnClickListener(v -> navigateToHost());
        }
    }

    private void takePhotoAndGoToScreen6() {
        if (activeModelNode != null) {
            float finalScale = activeModelNode.getLocalScale().x;
            com.google.ar.sceneform.math.Quaternion q = activeModelNode.getLocalRotation();
            int finalRotation = (int) Math
                    .round(Math.toDegrees(2.0 * Math.acos(Math.max(-1.0, Math.min(1.0, q.w)))) * Math.signum(q.y));

            UpdateTransformRequest updateReq = new UpdateTransformRequest(sessionId, finalScale, finalRotation);
            ApiClient.getApiService().updateTransform(updateReq)
                    .enqueue(new retrofit2.Callback<UpdateTransformResponse>() {
                        @Override
                        public void onResponse(retrofit2.Call<UpdateTransformResponse> call,
                                retrofit2.Response<UpdateTransformResponse> response) {
                            android.util.Log.d("ARPlacement", "Transform sync to Django API complete!");
                        }

                        @Override
                        public void onFailure(retrofit2.Call<UpdateTransformResponse> call, Throwable t) {
                            android.util.Log.e("ARPlacement", "Failed to sync transform", t);
                        }
                    });
        }

        ArSceneView view = arFragment.getArSceneView();
        Bitmap bitmap = Bitmap.createBitmap(view.getWidth(), view.getHeight(), Bitmap.Config.ARGB_8888);

        final HandlerThread handlerThread = new HandlerThread("PixelCopier");
        handlerThread.start();

        PixelCopy.request(view, bitmap, (copyResult) -> {
            if (copyResult == PixelCopy.SUCCESS) {
                try {
                    File file = new File(getExternalFilesDir(null), "ar_capture.jpg");
                    FileOutputStream fos = new FileOutputStream(file);
                    bitmap.compress(Bitmap.CompressFormat.JPEG, 100, fos);
                    fos.flush();
                    fos.close();
                    Intent intent = new Intent(ARPlacementActivity.this, CapturePreviewActivity.class);
                    intent.putExtra("image_path", file.getAbsolutePath());
                    intent.putExtra("session_id", sessionId);
                    startActivity(intent);
                } catch (Exception e) {
                    e.printStackTrace();
                }
            } else {
                runOnUiThread(() -> Toast
                        .makeText(ARPlacementActivity.this, "Failed to capture AR view", Toast.LENGTH_LONG).show());
            }
            handlerThread.quitSafely();
        }, new Handler(handlerThread.getLooper()));
    }

    private void fetchModelData() {
        ModelDataRequest request = new ModelDataRequest(sessionId);
        ApiClient.getApiService().getModelData(request).enqueue(new Callback<ModelDataResponse>() {
            @Override
            public void onResponse(Call<ModelDataResponse> call, Response<ModelDataResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    String modelUrl = response.body().getModel_url();

                    // Host App Config
                    serverScale = response.body().getScale();
                    serverRotation = response.body().getRotation();
                    // If backend doesn't provide scale (0.0) or provides exact 1.0 (which is often
                    // too massive for raw models), default to 0.1f
                    if (serverScale <= 0f || serverScale == 1.0f) {
                        serverScale = 0.1f;
                    }

                    if (modelUrl != null && modelUrl.startsWith("/")) {
                        modelUrl = "http://10.133.76.222:8000" + modelUrl;
                    }

                    loadModelIntoSceneform(modelUrl);
                } else {
                    Log.e("ARPlacement", "API Error, loading fallback sample model.");
                    loadOfflineFallbackModel();
                }
            }

            @Override
            public void onFailure(Call<ModelDataResponse> call, Throwable t) {
                Log.e("ARPlacement", "Network Error, loading fallback sample model.", t);
                loadOfflineFallbackModel();
            }
        });
    }

    private void loadModelIntoSceneform(String modelUrl) {
        if (modelUrl == null || modelUrl.isEmpty() || modelUrl.contains("mockedsystem.com")) {
            // 🚀 FORCE INSTANT LOAD for Offline modes
            int selectedModelResId = ProductManager.getSelectedProduct().modelResId;
            ModelRenderable.builder()
                    .setSource(this, selectedModelResId)
                    .setIsFilamentGltf(true)
                    .build()
                    .thenAccept(renderable -> {
                        productRenderable = renderable;
                    })
                    .exceptionally(throwable -> {
                        loadOfflineFallbackModel();
                        return null;
                    });
            return;
        }

        // Real Host App Mode: Dynamically download exact model
        java.util.concurrent.CompletableFuture.supplyAsync(() -> {
            try {
                java.net.URL url = new java.net.URL(modelUrl);
                java.net.HttpURLConnection connection = (java.net.HttpURLConnection) url.openConnection();
                connection.connect();
                java.io.InputStream input = connection.getInputStream();
                java.io.File file = new java.io.File(getCacheDir(), "temp_host_model.glb");
                java.io.FileOutputStream output = new java.io.FileOutputStream(file);
                byte[] buffer = new byte[8192];
                int bytesRead;
                while ((bytesRead = input.read(buffer)) != -1) {
                    output.write(buffer, 0, bytesRead);
                }
                output.close();
                input.close();
                return file;
            } catch (Exception e) {
                e.printStackTrace();
                return null;
            }
        }).thenAccept(file -> {
            if (file != null) {
                runOnUiThread(() -> {
                    ModelRenderable.builder()
                            .setSource(ARPlacementActivity.this, android.net.Uri.fromFile(file))
                            .setIsFilamentGltf(true)
                            .build()
                            .thenAccept(renderable -> {
                                productRenderable = renderable;
                            })
                            .exceptionally(throwable -> {
                                loadOfflineFallbackModel();
                                return null;
                            });
                });
            } else {
                runOnUiThread(() -> {
                    loadOfflineFallbackModel();
                });
            }
        });
    }

    private void loadOfflineFallbackModel() {
        int selectedModelResId = ProductManager.getSelectedProduct().modelResId;
        ModelRenderable.builder()
                .setSource(this, selectedModelResId)
                .setIsFilamentGltf(true)
                .build()
                .thenAccept(renderable -> {
                    productRenderable = renderable;
                })
                .exceptionally(throwable -> {
                    return null;
                });
    }

    private void navigateToHost() {
        if (MainActivity.isHostApp) {
            // Exits all AR module activities in this task and seamlessly returns to the
            // caller (Host App)
            finishAffinity();
        } else {
            // Offline standalone testing: return to Product Selection screen to pick a
            // different product
            Intent intent = new Intent(ARPlacementActivity.this, ProductSelectionActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
            finishAffinity();
        }
    }
}
