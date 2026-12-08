package com.trip.tripmanagement.provider.railway;

public class RailwayApiException extends RuntimeException {

    private final String errorType; // AUTH_ERROR, RATE_LIMITED, TIMEOUT, UNAVAILABLE, BAD_REQUEST
    private final int httpStatus;

    public RailwayApiException(String errorType, int httpStatus, String message) {
        super(message);
        this.errorType = errorType;
        this.httpStatus = httpStatus;
    }

    public String getErrorType() { return errorType; }
    public int getHttpStatus() { return httpStatus; }
}
