package com.simats.myapplication;

public class UpdateTransformRequest {
    private String session_id;
    private float scale;
    private int rotation;

    public UpdateTransformRequest(String session_id, float scale, int rotation) {
        this.session_id = session_id;
        this.scale = scale;
        this.rotation = rotation;
    }

    public String getSession_id() { return session_id; }
    public void setSession_id(String session_id) { this.session_id = session_id; }

    public float getScale() { return scale; }
    public void setScale(float scale) { this.scale = scale; }

    public int getRotation() { return rotation; }
    public void setRotation(int rotation) { this.rotation = rotation; }
}
