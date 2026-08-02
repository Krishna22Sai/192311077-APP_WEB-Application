package com.simats.myapplication;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import com.google.android.material.button.MaterialButton;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import okhttp3.ResponseBody;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class SavedImagesActivity extends AppCompatActivity {

    private RecyclerView rvSavedCaptures;
    private ProgressBar pbLoading;
    private LinearLayout layoutEmpty;
    private LinearLayout layoutError;
    private TextView tvErrorMessage;
    private MaterialButton btnRetry;

    private SavedCapturesAdapter adapter;
    private final List<CaptureItemResponse> captureList = new ArrayList<>();
    private final ExecutorService imageExecutor = Executors.newFixedThreadPool(4);
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_saved_images);

        ImageView btnBack = findViewById(R.id.btnBack);
        ImageView btnRefresh = findViewById(R.id.btnRefresh);

        rvSavedCaptures = findViewById(R.id.rvSavedCaptures);
        pbLoading = findViewById(R.id.pbLoading);
        layoutEmpty = findViewById(R.id.layoutEmpty);
        layoutError = findViewById(R.id.layoutError);
        tvErrorMessage = findViewById(R.id.tvErrorMessage);
        btnRetry = findViewById(R.id.btnRetry);

        btnBack.setOnClickListener(v -> finish());
        btnRefresh.setOnClickListener(v -> loadCapturesFromBackend());
        btnRetry.setOnClickListener(v -> loadCapturesFromBackend());

        rvSavedCaptures.setLayoutManager(new LinearLayoutManager(this));
        adapter = new SavedCapturesAdapter(captureList);
        rvSavedCaptures.setAdapter(adapter);

        loadCapturesFromBackend();
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadCapturesFromBackend();
    }

    private void loadCapturesFromBackend() {
        pbLoading.setVisibility(View.VISIBLE);
        layoutEmpty.setVisibility(View.GONE);
        layoutError.setVisibility(View.GONE);

        ApiClient.getApiService().listCaptures().enqueue(new Callback<List<CaptureItemResponse>>() {
            @Override
            public void onResponse(@NonNull Call<List<CaptureItemResponse>> call, @NonNull Response<List<CaptureItemResponse>> response) {
                pbLoading.setVisibility(View.GONE);

                if (response.isSuccessful() && response.body() != null) {
                    List<CaptureItemResponse> rawItems = response.body();
                    List<CaptureItemResponse> processed = processCaptures(rawItems);

                    captureList.clear();
                    captureList.addAll(processed);
                    adapter.notifyDataSetChanged();

                    if (captureList.isEmpty()) {
                        layoutEmpty.setVisibility(View.VISIBLE);
                    }
                } else {
                    showError("Server returned code: " + response.code());
                }
            }

            @Override
            public void onFailure(@NonNull Call<List<CaptureItemResponse>> call, @NonNull Throwable t) {
                pbLoading.setVisibility(View.GONE);
                showError("Network error: " + t.getMessage());
            }
        });
    }

    private List<CaptureItemResponse> processCaptures(List<CaptureItemResponse> rawItems) {
        // 1. Deduplicate by capture_id
        Map<String, CaptureItemResponse> uniqueMap = new HashMap<>();
        for (CaptureItemResponse item : rawItems) {
            String id = (item.getCaptureId() != null && !item.getCaptureId().isEmpty())
                    ? item.getCaptureId()
                    : item.getImageUrl();
            if (id != null && !uniqueMap.containsKey(id)) {
                uniqueMap.put(id, item);
            }
        }

        List<CaptureItemResponse> list = new ArrayList<>(uniqueMap.values());

        // 2. Sort descending (newest capture first)
        Collections.sort(list, new Comparator<CaptureItemResponse>() {
            @Override
            public int compare(CaptureItemResponse a, CaptureItemResponse b) {
                long timeA = parseTime(a.getTimestamp());
                long timeB = parseTime(b.getTimestamp());
                return Long.compare(timeB, timeA); // Descending order
            }
        });

        return list;
    }

    private long parseTime(String timeStr) {
        if (timeStr == null || timeStr.isEmpty()) return 0L;
        try {
            // Try ISO format
            SimpleDateFormat isoFormat = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.US);
            Date d = isoFormat.parse(timeStr);
            if (d != null) return d.getTime();
        } catch (Exception ignored) {}
        try {
            SimpleDateFormat simpleFormat = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US);
            Date d = simpleFormat.parse(timeStr);
            if (d != null) return d.getTime();
        } catch (Exception ignored) {}
        return 0L;
    }

    private void showError(String message) {
        tvErrorMessage.setText(message);
        layoutError.setVisibility(View.VISIBLE);
        if (captureList.isEmpty()) {
            rvSavedCaptures.setVisibility(View.GONE);
        }
    }

    private void deleteCaptureFromBackend(String captureId, int position) {
        if (position >= 0 && position < captureList.size()) {
            captureList.remove(position);
            adapter.notifyItemRemoved(position);
        }

        if (captureList.isEmpty()) {
            layoutEmpty.setVisibility(View.VISIBLE);
        }

        ApiClient.getApiService().deleteCapture(captureId).enqueue(new Callback<ResponseBody>() {
            @Override
            public void onResponse(@NonNull Call<ResponseBody> call, @NonNull Response<ResponseBody> response) {
                if (response.isSuccessful()) {
                    Toast.makeText(SavedImagesActivity.this, "Capture deleted", Toast.LENGTH_SHORT).show();
                } else {
                    Toast.makeText(SavedImagesActivity.this, "Failed to delete on server", Toast.LENGTH_SHORT).show();
                }
                loadCapturesFromBackend();
            }

            @Override
            public void onFailure(@NonNull Call<ResponseBody> call, @NonNull Throwable t) {
                Toast.makeText(SavedImagesActivity.this, "Error deleting capture", Toast.LENGTH_SHORT).show();
                loadCapturesFromBackend();
            }
        });
    }

    // RecyclerView Adapter for Gallery Items
    private class SavedCapturesAdapter extends RecyclerView.Adapter<SavedCapturesAdapter.ViewHolder> {
        private final List<CaptureItemResponse> items;

        public SavedCapturesAdapter(List<CaptureItemResponse> items) {
            this.items = items;
        }

        @NonNull
        @Override
        public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
            View v = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_saved_capture, parent, false);
            return new ViewHolder(v);
        }

        @Override
        public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
            CaptureItemResponse item = items.get(position);

            holder.tvProductName.setText(item.getProductName());
            holder.tvCaptureTime.setText(formatDateDisplay(item.getTimestamp()));

            // Set source badge (Android vs Web)
            String appSource = (item.getHostAppId() != null) ? item.getHostAppId().toLowerCase() : "";
            if (appSource.contains("android") || appSource.contains("simats")) {
                holder.tvSourceBadge.setText("Android App");
                holder.tvSourceBadge.setBackgroundResource(R.drawable.bg_badge_android);
                holder.tvSourceBadge.setTextColor(0xFF10B981);
            } else if (appSource.contains("web")) {
                holder.tvSourceBadge.setText("Web App");
                holder.tvSourceBadge.setBackgroundResource(R.drawable.bg_badge_web);
                holder.tvSourceBadge.setTextColor(0xFF2088F5);
            } else {
                holder.tvSourceBadge.setText("Web / App");
                holder.tvSourceBadge.setBackgroundResource(R.drawable.bg_badge_default);
                holder.tvSourceBadge.setTextColor(0xFFA0A0A0);
            }

            // Load Image thumbnail asynchronously
            loadImageAsync(item.getImageUrl(), holder.ivCaptureThumbnail);

            // Delete Action
            holder.btnDeleteCapture.setOnClickListener(v -> {
                new AlertDialog.Builder(SavedImagesActivity.this)
                        .setTitle("Delete Capture")
                        .setMessage("Are you sure you want to delete this capture snapshot?")
                        .setPositiveButton("Delete", (dialog, which) -> {
                            deleteCaptureFromBackend(item.getCaptureId(), holder.getAdapterPosition());
                        })
                        .setNegativeButton("Cancel", null)
                        .show();
            });

            // Click item to view full image in Lightbox Modal
            holder.itemView.setOnClickListener(v -> showImagePreviewDialog(item));
        }

        @Override
        public int getItemCount() {
            return items.size();
        }

        class ViewHolder extends RecyclerView.ViewHolder {
            ImageView ivCaptureThumbnail;
            TextView tvSourceBadge;
            TextView tvProductName;
            TextView tvCaptureTime;
            ImageView btnDeleteCapture;

            public ViewHolder(@NonNull View itemView) {
                super(itemView);
                ivCaptureThumbnail = itemView.findViewById(R.id.ivCaptureThumbnail);
                tvSourceBadge = itemView.findViewById(R.id.tvSourceBadge);
                tvProductName = itemView.findViewById(R.id.tvProductName);
                tvCaptureTime = itemView.findViewById(R.id.tvCaptureTime);
                btnDeleteCapture = itemView.findViewById(R.id.btnDeleteCapture);
            }
        }
    }

    private String formatDateDisplay(String rawDate) {
        if (rawDate == null || rawDate.isEmpty()) return "Recent Capture";
        long time = parseTime(rawDate);
        if (time > 0) {
            SimpleDateFormat displayFormat = new SimpleDateFormat("MMM dd, yyyy, hh:mm a", Locale.US);
            return displayFormat.format(new Date(time));
        }
        return rawDate;
    }

    private void loadImageAsync(String imageUrl, ImageView imageView) {
        if (imageUrl == null || imageUrl.isEmpty()) return;

        imageView.setTag(imageUrl);

        imageExecutor.execute(() -> {
            Bitmap bmp = null;
            try {
                if (imageUrl.startsWith("data:image/")) {
                    String base64Data = imageUrl.substring(imageUrl.indexOf(",") + 1);
                    byte[] decoded = Base64.decode(base64Data, Base64.DEFAULT);
                    bmp = BitmapFactory.decodeByteArray(decoded, 0, decoded.length);
                } else {
                    String resolvedUrl = imageUrl;
                    // Replace localhost/127.0.0.1 with actual server host IP if needed
                    if (resolvedUrl.contains("127.0.0.1") || resolvedUrl.contains("localhost")) {
                        resolvedUrl = resolvedUrl.replace("127.0.0.1", "10.147.16.222")
                                                 .replace("localhost", "10.147.16.222");
                    }
                    URL url = new URL(resolvedUrl);
                    HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                    conn.setConnectTimeout(5000);
                    conn.setReadTimeout(5000);
                    conn.setDoInput(true);
                    conn.connect();
                    InputStream input = conn.getInputStream();
                    bmp = BitmapFactory.decodeStream(input);
                }
            } catch (Exception e) {
                e.printStackTrace();
            }

            Bitmap finalBmp = bmp;
            mainHandler.post(() -> {
                if (finalBmp != null && imageUrl.equals(imageView.getTag())) {
                    imageView.setImageBitmap(finalBmp);
                }
            });
        });
    }

    private void showImagePreviewDialog(CaptureItemResponse item) {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        View dialogView = LayoutInflater.from(this).inflate(R.layout.item_saved_capture, null);

        ImageView ivThumb = dialogView.findViewById(R.id.ivCaptureThumbnail);
        TextView tvBadge = dialogView.findViewById(R.id.tvSourceBadge);
        TextView tvTitle = dialogView.findViewById(R.id.tvProductName);
        TextView tvTime = dialogView.findViewById(R.id.tvCaptureTime);
        ImageView btnDel = dialogView.findViewById(R.id.btnDeleteCapture);

        tvTitle.setText(item.getProductName());
        tvTime.setText(formatDateDisplay(item.getTimestamp()));

        String appSource = (item.getHostAppId() != null) ? item.getHostAppId().toLowerCase() : "";
        if (appSource.contains("android") || appSource.contains("simats")) {
            tvBadge.setText("Android App");
            tvBadge.setBackgroundResource(R.drawable.bg_badge_android);
            tvBadge.setTextColor(0xFF10B981);
        } else if (appSource.contains("web")) {
            tvBadge.setText("Web App");
            tvBadge.setBackgroundResource(R.drawable.bg_badge_web);
            tvBadge.setTextColor(0xFF2088F5);
        }

        btnDel.setVisibility(View.GONE);
        loadImageAsync(item.getImageUrl(), ivThumb);

        builder.setView(dialogView)
               .setPositiveButton("Close", null)
               .show();
    }
}
