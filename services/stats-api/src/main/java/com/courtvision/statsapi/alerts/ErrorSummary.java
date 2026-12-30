package com.courtvision.statsapi.alerts;

public final class ErrorSummary {

    static final int MAX_MESSAGE = 200;

    private ErrorSummary() {
    }

    public static String of(Throwable error) {
        String message = error.getMessage();
        String text = message == null || message.isBlank()
                ? error.getClass().getSimpleName()
                : error.getClass().getSimpleName() + ": " + shorten(message);
        return text + where(error);
    }

    private static String shorten(String message) {
        String oneLine = message.strip().replaceAll("\\s+", " ");
        return oneLine.length() <= MAX_MESSAGE
                ? oneLine
                : oneLine.substring(0, MAX_MESSAGE - 1) + "…";
    }

    private static String where(Throwable error) {
        for (StackTraceElement frame : error.getStackTrace()) {
            String name = frame.getClassName();
            if (name.startsWith("com.courtvision.") && !name.contains("$$")) {
                return " (" + frame.getFileName() + ":" + frame.getLineNumber() + ")";
            }
        }
        return "";
    }
}
