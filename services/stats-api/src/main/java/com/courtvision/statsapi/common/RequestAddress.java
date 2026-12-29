package com.courtvision.statsapi.common;

import jakarta.servlet.http.HttpServletRequest;

public final class RequestAddress {

    private RequestAddress() {
    }

    public static String of(HttpServletRequest request) {
        String query = request.getQueryString();
        String address = query == null || query.isEmpty()
                ? request.getRequestURI()
                : request.getRequestURI() + "?" + query;
        return request.getMethod() + " " + address;
    }
}
