package com.simats.myapplication;

public class SaveCaptureResponse {
    private String message;
    private String image_url;
    private String error;

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getImage_url() { return image_url; }
    public void setImage_url(String image_url) { this.image_url = image_url; }

    public String getError() { return error; }
    public void setError(String error) { this.error = error; }
}
