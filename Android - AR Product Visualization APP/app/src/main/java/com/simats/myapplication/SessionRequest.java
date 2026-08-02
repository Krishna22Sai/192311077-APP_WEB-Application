package com.simats.myapplication;

import com.google.gson.annotations.SerializedName;

public class SessionRequest {
    @SerializedName("host_app_id")
    private String hostAppId;
    @SerializedName("product_id")
    private String productId;
    @SerializedName("product_name")
    private String productName;
    @SerializedName("model_url")
    private String modelUrl;
    private double scale;
    private int rotation;

    public SessionRequest(String hostAppId, String productId, String productName, String modelUrl, double scale, int rotation) {
        this.hostAppId = hostAppId;
        this.productId = productId;
        this.productName = productName;
        this.modelUrl = modelUrl;
        this.scale = scale;
        this.rotation = rotation;
    }

    // Getters and Setters
    public String getHostAppId() { return hostAppId; }
    public void setHostAppId(String hostAppId) { this.hostAppId = hostAppId; }

    public String getProductId() { return productId; }
    public void setProductId(String productId) { this.productId = productId; }

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public String getModelUrl() { return modelUrl; }
    public void setModelUrl(String modelUrl) { this.modelUrl = modelUrl; }

    public double getScale() { return scale; }
    public void setScale(double scale) { this.scale = scale; }

    public int getRotation() { return rotation; }
    public void setRotation(int rotation) { this.rotation = rotation; }
}
