package com.hospital.maintenance.dto;

import java.util.ArrayList;
import java.util.List;

/**
 * One audited transaction from any of the audit tables. Fields that do not apply to a module are null
 * (e.g. wardCode for a discharge update, patientMrn for a PD103 cell edit).
 */
public class AuditTrailEntry {

    private String id;
    private String module;
    private String editedAt;
    private String editedBy;
    private String editedName;
    private String editedRole;
    private String ticketNo;
    private String patientMrn;
    private String encounterId;
    private String wardCode;
    private String wardName;
    private String reportDate;
    private String disciplineName;
    private String metricLabel;
    private String targetTable;
    private String targetKey;
    private String reason;
    private List<AuditTrailChange> changes = new ArrayList<AuditTrailChange>();

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getModule() {
        return module;
    }

    public void setModule(String module) {
        this.module = module;
    }

    public String getEditedAt() {
        return editedAt;
    }

    public void setEditedAt(String editedAt) {
        this.editedAt = editedAt;
    }

    public String getEditedBy() {
        return editedBy;
    }

    public void setEditedBy(String editedBy) {
        this.editedBy = editedBy;
    }

    public String getEditedName() {
        return editedName;
    }

    public void setEditedName(String editedName) {
        this.editedName = editedName;
    }

    public String getEditedRole() {
        return editedRole;
    }

    public void setEditedRole(String editedRole) {
        this.editedRole = editedRole;
    }

    public String getTicketNo() {
        return ticketNo;
    }

    public void setTicketNo(String ticketNo) {
        this.ticketNo = ticketNo;
    }

    public String getPatientMrn() {
        return patientMrn;
    }

    public void setPatientMrn(String patientMrn) {
        this.patientMrn = patientMrn;
    }

    public String getEncounterId() {
        return encounterId;
    }

    public void setEncounterId(String encounterId) {
        this.encounterId = encounterId;
    }

    public String getWardCode() {
        return wardCode;
    }

    public void setWardCode(String wardCode) {
        this.wardCode = wardCode;
    }

    public String getWardName() {
        return wardName;
    }

    public void setWardName(String wardName) {
        this.wardName = wardName;
    }

    public String getReportDate() {
        return reportDate;
    }

    public void setReportDate(String reportDate) {
        this.reportDate = reportDate;
    }

    public String getDisciplineName() {
        return disciplineName;
    }

    public void setDisciplineName(String disciplineName) {
        this.disciplineName = disciplineName;
    }

    public String getMetricLabel() {
        return metricLabel;
    }

    public void setMetricLabel(String metricLabel) {
        this.metricLabel = metricLabel;
    }

    public String getTargetTable() {
        return targetTable;
    }

    public void setTargetTable(String targetTable) {
        this.targetTable = targetTable;
    }

    public String getTargetKey() {
        return targetKey;
    }

    public void setTargetKey(String targetKey) {
        this.targetKey = targetKey;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public List<AuditTrailChange> getChanges() {
        return changes;
    }

    public void setChanges(List<AuditTrailChange> changes) {
        this.changes = changes;
    }
}
