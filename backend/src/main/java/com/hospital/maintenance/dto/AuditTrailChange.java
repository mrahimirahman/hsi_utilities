package com.hospital.maintenance.dto;

/** One field of an audited transaction: its value before and after the save. */
public class AuditTrailChange {

    private String field;
    private String before;
    private String after;

    public AuditTrailChange() {
    }

    public AuditTrailChange(String field, String before, String after) {
        this.field = field;
        this.before = before;
        this.after = after;
    }

    public String getField() {
        return field;
    }

    public void setField(String field) {
        this.field = field;
    }

    public String getBefore() {
        return before;
    }

    public void setBefore(String before) {
        this.before = before;
    }

    public String getAfter() {
        return after;
    }

    public void setAfter(String after) {
        this.after = after;
    }
}
