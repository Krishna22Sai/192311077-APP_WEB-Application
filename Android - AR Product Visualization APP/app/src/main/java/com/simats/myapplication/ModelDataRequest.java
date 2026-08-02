package com.simats.myapplication;

public class ModelDataRequest {
    private String session_id;

    public ModelDataRequest(String session_id) {
        this.session_id = session_id;
    }

    public String getSession_id() { return session_id; }
    public void setSession_id(String session_id) { this.session_id = session_id; }
}
