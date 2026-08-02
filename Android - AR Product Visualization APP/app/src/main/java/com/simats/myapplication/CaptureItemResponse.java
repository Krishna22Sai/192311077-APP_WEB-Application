package com.simats.myapplication;

import com.google.gson.annotations.SerializedName;

public class CaptureItemResponse {

    @SerializedName("capture_id")
    private String captureId;

    @SerializedName("image_url")
    private String imageUrl;

    @SerializedName("timestamp")
    private String timestamp;

    @SerializedName("created_at")
    private String createdAt;

    @SerializedName("captured_at")
    private String capturedAt;

    @SerializedName("date_time")
    private String dateTime;

    @SerializedName("product_name")
    private String productName;

    @SerializedName("host_app_id")
    private String hostAppId;

    public String getCaptureId() {
        return captureId;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public String getTimestamp() {
        if (timestamp != null && !timestamp.isEmpty()) return timestamp;
        if (createdAt != null && !createdAt.isEmpty()) return createdAt;
        if (capturedAt != null && !capturedAt.isEmpty()) return capturedAt;
        if (dateTime != null && !dateTime.isEmpty()) return dateTime;
        return "";
    }

    public String getProductName() {
        if (productName != null && !productName.isEmpty()) return productName;
        return "AR Product";
    }

    public String getHostAppId() {
        return hostAppId;
    }
}
