package com.hospital.maintenance.dto;

import java.util.ArrayList;
import java.util.List;

public class AuditTrailResponse {

    private String fromDate;
    private String toDate;
    private int totalRecords;
    /** True when more rows matched than the response limit; the newest ones are returned. */
    private boolean truncated;
    private List<AuditTrailEntry> rows = new ArrayList<AuditTrailEntry>();
    /** Audit tables that could not be read (e.g. missing table or column); their rows are absent. */
    private List<String> unavailableSources = new ArrayList<String>();

    public String getFromDate() {
        return fromDate;
    }

    public void setFromDate(String fromDate) {
        this.fromDate = fromDate;
    }

    public String getToDate() {
        return toDate;
    }

    public void setToDate(String toDate) {
        this.toDate = toDate;
    }

    public int getTotalRecords() {
        return totalRecords;
    }

    public void setTotalRecords(int totalRecords) {
        this.totalRecords = totalRecords;
    }

    public boolean isTruncated() {
        return truncated;
    }

    public void setTruncated(boolean truncated) {
        this.truncated = truncated;
    }

    public List<AuditTrailEntry> getRows() {
        return rows;
    }

    public void setRows(List<AuditTrailEntry> rows) {
        this.rows = rows;
    }

    public List<String> getUnavailableSources() {
        return unavailableSources;
    }

    public void setUnavailableSources(List<String> unavailableSources) {
        this.unavailableSources = unavailableSources;
    }
}
