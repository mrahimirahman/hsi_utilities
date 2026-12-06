package com.hospital.maintenance.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hospital.maintenance.dto.AuditTrailChange;
import com.hospital.maintenance.dto.AuditTrailEntry;
import com.hospital.maintenance.dto.AuditTrailResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Iterator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * Audit Log: every audited transaction, with or without a Ticket No, from all three audit tables:
 * discharge_date_audit (Update Discharge Time / Update Death Date), report_edit_audit (PD103, one row per
 * edited cell) and his_fix_audit (the /fix/* HIS correction utilities). Read-only: it never creates the
 * tables, so a missing table just contributes no rows.
 */
@Service
public class AuditTrailService {

    private static final Logger log = LoggerFactory.getLogger(AuditTrailService.class);

    public static final String SOURCE_DISCHARGE = "discharge_date_audit";
    public static final String SOURCE_PD103 = "report_edit_audit";
    public static final String SOURCE_HIS_FIX = "his_fix_audit";

    private static final int MAX_ROWS = 1000;

    private final NamedParameterJdbcTemplate namedParameterJdbcTemplate;
    private final InpatientReportService inpatientReportService;
    private final ObjectMapper objectMapper;

    public AuditTrailService(NamedParameterJdbcTemplate namedParameterJdbcTemplate,
                             InpatientReportService inpatientReportService,
                             ObjectMapper objectMapper) {
        this.namedParameterJdbcTemplate = namedParameterJdbcTemplate;
        this.inpatientReportService = inpatientReportService;
        this.objectMapper = objectMapper;
    }

    /**
     * @param module empty for all, otherwise DISCHARGE, DEATH, PD103 or a HIS fix module code
     * @param query  optional text matched against ticket no, MRN, encounter, ward and user
     */
    public AuditTrailResponse load(String fromDate, String toDate, String module, String query) {
        LocalDate from = parseDate(fromDate, "From Date");
        LocalDate to = parseDate(toDate, "To Date");
        if (from.isAfter(to)) {
            throw new IllegalArgumentException("From Date tidak boleh selepas To Date.");
        }
        if (from.plusDays(366).isBefore(to)) {
            throw new IllegalArgumentException("Tempoh maksimum ialah 366 hari.");
        }
        String moduleFilter = isBlank(module) ? null : module.trim().toUpperCase();

        MapSqlParameterSource params = new MapSqlParameterSource()
                .addValue("fromDate", from.toString())
                .addValue("toDate", to.toString())
                .addValue("limit", MAX_ROWS + 1);
        String where = "a.edited_at >= STR_TO_DATE(:fromDate, '%Y-%m-%d') "
                + "AND a.edited_at < DATE_ADD(STR_TO_DATE(:toDate, '%Y-%m-%d'), INTERVAL 1 DAY) ";
        if (!isBlank(query)) {
            params.addValue("query", "%" + query.trim() + "%");
        }

        AuditTrailResponse response = new AuditTrailResponse();
        response.setFromDate(from.toString());
        response.setToDate(to.toString());
        List<AuditTrailEntry> rows = new ArrayList<AuditTrailEntry>();

        if (moduleFilter == null || DischargeDateService.MODE_DISCHARGE.equals(moduleFilter)
                || DischargeDateService.MODE_DEATH.equals(moduleFilter)) {
            readSource(SOURCE_DISCHARGE, rows, response, where, params, moduleFilter, query);
        }
        if (moduleFilter == null || TicketReportService.MODULE_PD103.equals(moduleFilter)) {
            readSource(SOURCE_PD103, rows, response, where, params, moduleFilter, query);
        }
        if (moduleFilter == null || !isFixedModule(moduleFilter)) {
            readSource(SOURCE_HIS_FIX, rows, response, where, params, moduleFilter, query);
        }

        Collections.sort(rows, new Comparator<AuditTrailEntry>() {
            @Override
            public int compare(AuditTrailEntry left, AuditTrailEntry right) {
                return right.getEditedAt().compareTo(left.getEditedAt());
            }
        });
        response.setTotalRecords(rows.size());
        if (rows.size() > MAX_ROWS) {
            response.setTruncated(true);
            rows = new ArrayList<AuditTrailEntry>(rows.subList(0, MAX_ROWS));
        }
        response.setRows(rows);
        return response;
    }

    private boolean isFixedModule(String module) {
        return DischargeDateService.MODE_DISCHARGE.equals(module) || DischargeDateService.MODE_DEATH.equals(module)
                || TicketReportService.MODULE_PD103.equals(module);
    }

    // One unreadable table (missing, or an older schema) must not hide the other sources.
    private void readSource(String source, List<AuditTrailEntry> rows, AuditTrailResponse response, String where,
                            MapSqlParameterSource params, String moduleFilter, String query) {
        if (!tableExists(source)) {
            return;
        }
        try {
            List<AuditTrailEntry> found;
            if (SOURCE_DISCHARGE.equals(source)) {
                found = loadDischarge(where, params, moduleFilter, query);
            } else if (SOURCE_PD103.equals(source)) {
                found = loadPd103(where, params, query);
            } else {
                found = loadHisFix(where, params, moduleFilter, query);
            }
            if (found.size() > MAX_ROWS) {
                response.setTruncated(true);
            }
            rows.addAll(found);
        } catch (DataAccessException ex) {
            log.warn("Audit trail: cannot read {}: {}", source, ex.getMessage());
            response.getUnavailableSources().add(source);
        }
    }

    private List<AuditTrailEntry> loadDischarge(String where, MapSqlParameterSource params, String moduleFilter, String query) {
        StringBuilder sql = new StringBuilder()
                .append("SELECT a.id, a.module, a.ticket_no, a.encounter_id, a.admission_id, a.patient_mrn, ")
                .append("a.encounter_discharge_date_before, a.encounter_discharge_date_after, ")
                .append("a.enc_discharge_date_before, a.enc_discharge_date_after, ")
                .append("a.pre_discharge_date_before, a.pre_discharge_date_after, ")
                .append("a.pre_discharge_time_before, a.pre_discharge_time_after, ")
                .append("a.death_date_before, a.death_date_after, a.reason, ")
                .append("a.edited_by, a.edited_name, a.edited_role, ")
                .append("DATE_FORMAT(a.edited_at, '%Y-%m-%d %H:%i:%s') AS edited_at ")
                .append("FROM discharge_date_audit a WHERE ").append(where);
        if (DischargeDateService.MODE_DEATH.equals(moduleFilter)) {
            sql.append("AND a.module = 'DEATH' ");
        } else if (DischargeDateService.MODE_DISCHARGE.equals(moduleFilter)) {
            // rows saved before the module column existed are discharge updates
            sql.append("AND (a.module IS NULL OR a.module <> 'DEATH') ");
        }
        if (!isBlank(query)) {
            sql.append("AND (a.ticket_no LIKE :query OR a.patient_mrn LIKE :query OR a.encounter_id LIKE :query ")
                    .append("OR a.edited_by LIKE :query OR a.edited_name LIKE :query) ");
        }
        sql.append("ORDER BY a.edited_at DESC, a.id DESC LIMIT :limit");

        return namedParameterJdbcTemplate.query(sql.toString(), params, new RowMapper<AuditTrailEntry>() {
            @Override
            public AuditTrailEntry mapRow(ResultSet rs, int rowNum) throws SQLException {
                AuditTrailEntry entry = new AuditTrailEntry();
                boolean death = DischargeDateService.MODE_DEATH.equals(rs.getString("module"));
                entry.setId("D-" + rs.getLong("id"));
                entry.setModule(death ? DischargeDateService.MODE_DEATH : DischargeDateService.MODE_DISCHARGE);
                entry.setTicketNo(rs.getString("ticket_no"));
                entry.setEncounterId(rs.getString("encounter_id"));
                entry.setPatientMrn(rs.getString("patient_mrn"));
                entry.setTargetKey(isBlank(rs.getString("admission_id")) ? null : "admission " + rs.getString("admission_id"));
                entry.setReason(rs.getString("reason"));
                setEditor(entry, rs);
                addChange(entry, "encounterDischargeDate", rs.getString("encounter_discharge_date_before"), rs.getString("encounter_discharge_date_after"));
                addChange(entry, "encDischargeDate", rs.getString("enc_discharge_date_before"), rs.getString("enc_discharge_date_after"));
                addChange(entry, "preDischargeDate", rs.getString("pre_discharge_date_before"), rs.getString("pre_discharge_date_after"));
                addChange(entry, "preDischargeTime", rs.getString("pre_discharge_time_before"), rs.getString("pre_discharge_time_after"));
                addChange(entry, "deathDate", rs.getString("death_date_before"), rs.getString("death_date_after"));
                return entry;
            }
        });
    }

    private List<AuditTrailEntry> loadPd103(String where, MapSqlParameterSource params, String query) {
        StringBuilder sql = new StringBuilder()
                .append("SELECT a.id, a.ward_code, rl.location_name AS ward_name, ")
                .append("DATE_FORMAT(a.report_date, '%Y-%m-%d') AS report_date, ")
                .append("a.discipline_code, rg.discipline_name, a.metric_index, ")
                .append("a.previous_male, a.previous_female, a.new_male, a.new_female, a.ticket_no, ")
                .append("a.edited_by, a.edited_name, a.edited_role, ")
                .append("DATE_FORMAT(a.edited_at, '%Y-%m-%d %H:%i:%s') AS edited_at ")
                .append("FROM report_edit_audit a ")
                .append("LEFT JOIN ref_locations rl ON rl.location_code = a.ward_code ")
                .append("LEFT JOIN ref_generaldisciplines rg ON rg.discipline_code = a.discipline_code ")
                .append("WHERE ").append(where);
        if (!isBlank(query)) {
            sql.append("AND (a.ticket_no LIKE :query OR a.ward_code LIKE :query OR rl.location_name LIKE :query ")
                    .append("OR a.edited_by LIKE :query OR a.edited_name LIKE :query) ");
        }
        sql.append("ORDER BY a.edited_at DESC, a.id DESC LIMIT :limit");

        return namedParameterJdbcTemplate.query(sql.toString(), params, new RowMapper<AuditTrailEntry>() {
            @Override
            public AuditTrailEntry mapRow(ResultSet rs, int rowNum) throws SQLException {
                AuditTrailEntry entry = new AuditTrailEntry();
                entry.setId("P-" + rs.getLong("id"));
                entry.setModule(TicketReportService.MODULE_PD103);
                entry.setTicketNo(rs.getString("ticket_no"));
                entry.setWardCode(rs.getString("ward_code"));
                entry.setWardName(rs.getString("ward_name"));
                entry.setReportDate(rs.getString("report_date"));
                String discipline = rs.getString("discipline_name");
                entry.setDisciplineName(isBlank(discipline) ? rs.getString("discipline_code") : discipline);
                entry.setMetricLabel(inpatientReportService.metricLabel(rs.getInt("metric_index")));
                setEditor(entry, rs);
                entry.getChanges().add(new AuditTrailChange("male", rs.getString("previous_male"), rs.getString("new_male")));
                entry.getChanges().add(new AuditTrailChange("female", rs.getString("previous_female"), rs.getString("new_female")));
                return entry;
            }
        });
    }

    private List<AuditTrailEntry> loadHisFix(String where, MapSqlParameterSource params, String moduleFilter, String query) {
        StringBuilder sql = new StringBuilder()
                .append("SELECT a.id, a.module, a.ticket_no, a.patient_mrn, a.encounter_id, a.target_table, a.target_key, ")
                .append("a.before_json, a.after_json, a.reason, a.edited_by, a.edited_name, a.edited_role, ")
                .append("DATE_FORMAT(a.edited_at, '%Y-%m-%d %H:%i:%s') AS edited_at ")
                .append("FROM his_fix_audit a WHERE ").append(where);
        if (moduleFilter != null) {
            sql.append("AND a.module = :module ");
            params.addValue("module", moduleFilter);
        }
        if (!isBlank(query)) {
            sql.append("AND (a.ticket_no LIKE :query OR a.patient_mrn LIKE :query OR a.encounter_id LIKE :query ")
                    .append("OR a.target_key LIKE :query OR a.edited_by LIKE :query OR a.edited_name LIKE :query) ");
        }
        sql.append("ORDER BY a.edited_at DESC, a.id DESC LIMIT :limit");

        return namedParameterJdbcTemplate.query(sql.toString(), params, new RowMapper<AuditTrailEntry>() {
            @Override
            public AuditTrailEntry mapRow(ResultSet rs, int rowNum) throws SQLException {
                AuditTrailEntry entry = new AuditTrailEntry();
                entry.setId("F-" + rs.getLong("id"));
                entry.setModule(rs.getString("module"));
                entry.setTicketNo(rs.getString("ticket_no"));
                entry.setPatientMrn(rs.getString("patient_mrn"));
                entry.setEncounterId(rs.getString("encounter_id"));
                entry.setTargetTable(rs.getString("target_table"));
                entry.setTargetKey(rs.getString("target_key"));
                entry.setReason(rs.getString("reason"));
                setEditor(entry, rs);
                entry.setChanges(jsonChanges(rs.getString("before_json"), rs.getString("after_json")));
                return entry;
            }
        });
    }

    /** Field-by-field diff of two JSON snapshots; anything other than two objects is shown as one raw value. */
    private List<AuditTrailChange> jsonChanges(String beforeJson, String afterJson) {
        List<AuditTrailChange> changes = new ArrayList<AuditTrailChange>();
        JsonNode before = readJson(beforeJson);
        JsonNode after = readJson(afterJson);
        if (before != null && after != null && before.isObject() && after.isObject()) {
            Set<String> fields = new LinkedHashSet<String>();
            Iterator<String> names = before.fieldNames();
            while (names.hasNext()) {
                fields.add(names.next());
            }
            names = after.fieldNames();
            while (names.hasNext()) {
                fields.add(names.next());
            }
            for (String field : fields) {
                changes.add(new AuditTrailChange(field, nodeText(before.get(field)), nodeText(after.get(field))));
            }
        } else if (!isBlank(beforeJson) || !isBlank(afterJson)) {
            changes.add(new AuditTrailChange("", beforeJson, afterJson));
        }
        return changes;
    }

    private JsonNode readJson(String json) {
        if (isBlank(json)) {
            return null;
        }
        try {
            return objectMapper.readTree(json);
        } catch (IOException ex) {
            return null;
        }
    }

    private String nodeText(JsonNode node) {
        if (node == null || node.isNull()) {
            return null;
        }
        return node.isValueNode() ? node.asText() : node.toString();
    }

    private void addChange(AuditTrailEntry entry, String field, String before, String after) {
        if (before != null || after != null) {
            entry.getChanges().add(new AuditTrailChange(field, before, after));
        }
    }

    private void setEditor(AuditTrailEntry entry, ResultSet rs) throws SQLException {
        entry.setEditedBy(rs.getString("edited_by"));
        entry.setEditedName(rs.getString("edited_name"));
        entry.setEditedRole(rs.getString("edited_role"));
        entry.setEditedAt(rs.getString("edited_at"));
    }

    private boolean tableExists(String table) {
        Integer count = namedParameterJdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = :table",
                new MapSqlParameterSource("table", table), Integer.class);
        return count != null && count > 0;
    }

    private LocalDate parseDate(String value, String label) {
        if (isBlank(value)) {
            throw new IllegalArgumentException(label + " diperlukan.");
        }
        try {
            return LocalDate.parse(value.trim());
        } catch (DateTimeParseException ex) {
            throw new IllegalArgumentException(label + " mesti dalam format YYYY-MM-DD.");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
