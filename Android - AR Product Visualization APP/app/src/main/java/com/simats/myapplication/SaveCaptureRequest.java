package com.simats.myapplication;

public class SaveCaptureRequest {
    private String session_id;
    private String captured_image;

    public SaveCaptureRequest(String session_id, String captured_image) {
        this.session_id = session_id;
        this.captured_image = captured_image;
    }

    public String getSession_id() { return session_id; }
    public void setSession_id(String session_id) { this.session_id = session_id; }

    public String getCaptured_image() { return captured_image; }
    public void setCaptured_image(String captured_image) { this.captured_image = captured_image; }
}
