package com.simats.myapplication;

import com.google.gson.annotations.SerializedName;

public class SessionResponse {
    @SerializedName("session_id")
    private String id;
    private String status;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
