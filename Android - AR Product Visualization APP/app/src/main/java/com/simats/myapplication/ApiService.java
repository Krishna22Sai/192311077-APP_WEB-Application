package com.simats.myapplication;

import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.POST;

import retrofit2.http.Headers;

public interface ApiService {

    @Headers({
        "X-API-KEY: secret123",
        "Content-Type: application/json"
    })
    @POST("session/start/")
    Call<SessionResponse> startSession(@Body SessionRequest request);

    @Headers({
        "X-API-KEY: secret123",
        "Content-Type: application/json"
    })
    @POST("model/load/")
    Call<ModelDataResponse> getModelData(@Body ModelDataRequest request);

    @Headers({
        "X-API-KEY: secret123",
        "Content-Type: application/json"
    })
    @POST("model/update/")
    Call<UpdateTransformResponse> updateTransform(@Body UpdateTransformRequest request);

    @Headers({
        "X-API-KEY: secret123",
        "Content-Type: application/json"
    })
    @POST("capture/save/")
    Call<SaveCaptureResponse> saveCapture(@Body SaveCaptureRequest request);

    @Headers({
        "X-API-KEY: secret123",
        "Content-Type: application/json"
    })
    @retrofit2.http.GET("capture/list/")
    Call<java.util.List<CaptureItemResponse>> listCaptures();

    @Headers({
        "X-API-KEY: secret123",
        "Content-Type: application/json"
    })
    @retrofit2.http.DELETE("capture/delete/{capture_id}/")
    Call<okhttp3.ResponseBody> deleteCapture(@retrofit2.http.Path("capture_id") String captureId);
}
