import java.nio.file.*;
import java.sql.*;
import java.util.*;

/**
 * Index coverage audit: lists row counts + indexes of every table the app touches, then EXPLAINs every
 * query from the SQL reference with sample values. Read-only (EXPLAIN never executes the statement).
 */
public class IndexAudit {
    static final String[] TABLES = {
        "patients", "persons", "encounters", "enc_admissions", "enc_discharges", "enc_transfers", "enc_diagnosis",
        "document_detail", "document_detail_access", "document_template", "ref_status", "ref_locations",
        "ref_generaldisciplines", "ref_entitlement_class", "ref_discharge_type", "pd104",
        "app_schedules", "app_resources", "app_reservations",
        "system_users", "report_edit_audit", "discharge_date_audit", "his_fix_audit"
    };
    static final String MRNS = "('HSI1113731','1113731')";
    static final String DR = "a.edited_at >= STR_TO_DATE('2026-11-01','%Y-%m-%d') AND a.edited_at < DATE_ADD(STR_TO_DATE('2026-12-08','%Y-%m-%d'), INTERVAL 1 DAY) ";

    static final String[][] QUERIES = {
        {"Login | system_users by username", "SELECT id FROM system_users WHERE username = 'admin'"},
        {"PD103 | ward list", "SELECT location_code, location_name FROM ref_locations WHERE location_name LIKE 'Wa%' ORDER BY location_name"},
        {"PD103 | report grid", "SELECT a.ward_code, a.pd104_date, a.discipline_code, b.discipline_name, a.pd104_male1, a.pd104_female1 FROM pd104 a LEFT JOIN ref_generaldisciplines b ON b.discipline_code = a.discipline_code WHERE a.ward_code = 'WD3A' AND DATE(a.pd104_date) = STR_TO_DATE('2026-12-01', '%Y-%m-%d') ORDER BY CAST(a.discipline_code AS UNSIGNED), a.discipline_code"},
        {"PD103 | cell read before save", "SELECT pd104_male1 AS male_value, pd104_female1 AS female_value FROM pd104 WHERE ward_code = 'WD3A' AND DATE(pd104_date) = STR_TO_DATE('2026-12-01', '%Y-%m-%d') AND discipline_code = '1'"},
        {"PD103 | cell UPDATE", "UPDATE pd104 SET pd104_male1 = pd104_male1 WHERE ward_code = 'WD3A' AND DATE(pd104_date) = STR_TO_DATE('2026-12-01', '%Y-%m-%d') AND discipline_code = '1'"},
        {"PD103 | audit lookup", "SELECT a.id FROM report_edit_audit a LEFT JOIN ref_locations rl ON rl.location_code = a.ward_code LEFT JOIN ref_generaldisciplines rg ON rg.discipline_code = a.discipline_code WHERE a.report_code = 'PD103' AND a.ward_code = 'WD3A' ORDER BY a.edited_at DESC, a.id DESC LIMIT 200"},
        {"DAMA | report", "SELECT a.patient_mrn, b.person_name, n.diagnosis_clinical, f.discharge_type_name FROM encounters e INNER JOIN enc_discharges d ON d.encounter_id = e.encounter_id INNER JOIN patients a ON a.patient_id = e.patient_id INNER JOIN persons b ON a.person_id = b.person_id INNER JOIN enc_admissions m ON m.admission_id = d.admission_id INNER JOIN enc_diagnosis n ON n.encounter_id = e.encounter_id INNER JOIN ref_discharge_type f ON f.discharge_type_code = d.discharge_type_code WHERE d.discharge_date >= STR_TO_DATE('2026-11-01', '%Y-%m-%d') AND d.discharge_date < DATE_ADD(STR_TO_DATE('2026-11-30', '%Y-%m-%d'), INTERVAL 1 DAY) AND TRIM(d.discharge_type_code) = '4' AND e.domain_code IN ('IN', 'DC') AND e.discharge_date IS NOT NULL AND n.diagnosis_inactive = 0 ORDER BY e.encounter_id"},
        {"Discharge | search by MRN", "SELECT e.encounter_id, m.admission_id, a.patient_mrn, b.person_name FROM persons b INNER JOIN patients a ON a.person_id = b.person_id INNER JOIN encounters e ON e.patient_id = a.patient_id INNER JOIN enc_admissions m ON m.admission_id = (SELECT MAX(m2.admission_id) FROM enc_admissions m2 WHERE m2.encounter_id = e.encounter_id) LEFT JOIN enc_discharges d ON d.discharge_id = (SELECT MAX(d2.discharge_id) FROM enc_discharges d2 WHERE d2.encounter_id = e.encounter_id) LEFT JOIN ref_locations rl ON rl.location_code = e.discharge_ward WHERE a.patient_mrn IN " + MRNS + " AND e.domain_code = 'IN' ORDER BY e.encounter_timestamp"},
        {"Discharge | lock + snapshot by encounter", "SELECT e.encounter_id, m.admission_id FROM encounters e INNER JOIN patients a ON a.patient_id = e.patient_id INNER JOIN enc_admissions m ON m.admission_id = (SELECT MAX(m2.admission_id) FROM enc_admissions m2 WHERE m2.encounter_id = e.encounter_id) LEFT JOIN enc_discharges d ON d.discharge_id = (SELECT MAX(d2.discharge_id) FROM enc_discharges d2 WHERE d2.encounter_id = e.encounter_id) LEFT JOIN ref_locations rl ON rl.location_code = e.discharge_ward WHERE e.encounter_id = '30205769' AND e.domain_code = 'IN'"},
        {"Discharge | UPDATE encounters", "UPDATE encounters SET discharge_date = discharge_date WHERE encounter_id = '30205769'"},
        {"Discharge | UPDATE enc_discharges", "UPDATE enc_discharges SET discharge_date = discharge_date WHERE encounter_id = '30205769'"},
        {"Discharge | UPDATE enc_admissions", "UPDATE enc_admissions SET pre_discharge_time = pre_discharge_time WHERE admission_id = '1270'"},
        {"Discharge | audit by encounter", "SELECT id FROM discharge_date_audit WHERE 1 = 1 AND encounter_id = '30205769' ORDER BY edited_at DESC, id DESC LIMIT 200"},
        {"Discharge | audit by MRN", "SELECT id FROM discharge_date_audit WHERE 1 = 1 AND patient_mrn IN " + MRNS + " ORDER BY edited_at DESC, id DESC LIMIT 200"},
        {"Ticket/Audit Log | discharge_date_audit by date range", "SELECT a.id FROM discharge_date_audit a WHERE " + DR + "ORDER BY a.edited_at DESC, a.id DESC LIMIT 1001"},
        {"Ticket/Audit Log | report_edit_audit by date range", "SELECT a.id FROM report_edit_audit a LEFT JOIN ref_locations rl ON rl.location_code = a.ward_code LEFT JOIN ref_generaldisciplines rg ON rg.discipline_code = a.discipline_code WHERE " + DR + "ORDER BY a.edited_at DESC, a.id DESC LIMIT 1001"},
        {"Ticket/Audit Log | his_fix_audit by date range", "SELECT a.id FROM his_fix_audit a WHERE " + DR + "ORDER BY a.edited_at DESC, a.id DESC LIMIT 1001"},
        {"Audit Log | his_fix_audit by date range + module", "SELECT a.id FROM his_fix_audit a WHERE " + DR + "AND a.module = 'BED_CLASS' ORDER BY a.edited_at DESC, a.id DESC LIMIT 1001"},
        {"Fix: Complete Transfer | search", "SELECT t.transfer_id FROM enc_transfers t INNER JOIN encounters e ON e.encounter_id = t.encounter_id INNER JOIN patients a ON a.patient_id = e.patient_id LEFT JOIN persons b ON b.person_id = a.person_id LEFT JOIN enc_admissions m ON m.admission_id = t.admission_destination LEFT JOIN ref_locations ws ON ws.location_code = t.ward_source LEFT JOIN ref_locations wd ON wd.location_code = t.ward_destination WHERE a.patient_mrn IN " + MRNS + " AND t.transfer_confirmed = 0 ORDER BY t.transfer_timestamp, t.transfer_id LIMIT 200"},
        {"Fix: Complete Transfer | lock by PK", "SELECT transfer_id FROM enc_transfers WHERE transfer_id = 1"},
        {"Fix: Complete Transfer | UPDATE", "UPDATE enc_transfers SET transfer_confirmed = transfer_confirmed WHERE transfer_id = 1 AND transfer_confirmed = 0"},
        {"Fix: Unlock Document | search", "SELECT x.doc_detail_access_id FROM encounters e INNER JOIN patients a ON a.patient_id = e.patient_id INNER JOIN document_detail d ON d.encounter_id = e.encounter_id INNER JOIN document_detail_access x ON x.doc_detail_id = d.doc_detail_id LEFT JOIN document_template t ON t.template_id = d.template_id LEFT JOIN persons b ON b.person_id = a.person_id WHERE a.patient_mrn IN " + MRNS + " AND x.access_flag = 1 AND e.encounter_timestamp >= DATE_SUB(NOW(), INTERVAL 90 DAY) ORDER BY x.datetime_open, x.doc_detail_access_id LIMIT 200"},
        {"Fix: Unlock Document | lock by PK list", "SELECT doc_detail_access_id FROM document_detail_access WHERE doc_detail_access_id IN (1, 2)"},
        {"Fix: Unlock Document | UPDATE", "UPDATE document_detail_access SET access_flag = access_flag WHERE doc_detail_access_id IN (1, 2) AND access_flag = 1"},
        {"Fix: Birth Time | search", "SELECT a.patient_id, p.person_id FROM patients a INNER JOIN persons p ON p.person_id = a.person_id WHERE a.patient_mrn IN " + MRNS + " ORDER BY a.patient_id LIMIT 200"},
        {"Fix: Birth Time | re-read person+patient", "SELECT a.patient_id FROM patients a INNER JOIN persons p ON p.person_id = a.person_id WHERE p.person_id = 1 AND a.patient_id = 1"},
        {"Fix: Birth Time | UPDATE", "UPDATE persons SET person_birthtime = person_birthtime WHERE person_id = 1 AND TRIM(COALESCE(person_birthtime,'')) = ''"},
        {"Fix: Document Status | search", "SELECT d.doc_detail_id FROM encounters e INNER JOIN patients a ON a.patient_id = e.patient_id INNER JOIN document_detail d ON d.encounter_id = e.encounter_id LEFT JOIN ref_status s ON s.status_code = d.status_code LEFT JOIN document_template t ON t.template_id = d.template_id LEFT JOIN persons b ON b.person_id = a.person_id WHERE a.patient_mrn IN " + MRNS + " AND TRIM(d.status_code) IN ('01','107') AND e.encounter_timestamp >= DATE_SUB(NOW(), INTERVAL 90 DAY) ORDER BY d.created_date DESC, d.doc_detail_id DESC LIMIT 200"},
        {"Fix: Document Status | UPDATE", "UPDATE document_detail SET status_code = status_code WHERE doc_detail_id = 1 AND TRIM(status_code) = '01'"},
        {"Fix: Encounter Active | search", "SELECT e.encounter_id FROM encounters e INNER JOIN patients a ON a.patient_id = e.patient_id LEFT JOIN persons p ON p.person_id = a.person_id LEFT JOIN ref_locations l ON l.location_code = e.location_code WHERE a.patient_mrn IN " + MRNS + " ORDER BY e.encounter_timestamp DESC, e.encounter_id DESC LIMIT 20"},
        {"Fix: Encounter Active | UPDATE", "UPDATE encounters SET encounter_active = encounter_active WHERE encounter_id = 30205769 AND COALESCE(encounter_active, 0) = 1"},
        {"Fix: Bed Class | classes", "SELECT entitlement_class, entitlement_class_desc FROM ref_entitlement_class WHERE active_status = 1 ORDER BY class_sequence"},
        {"Fix: Bed Class | patients by MRN", "SELECT patient_id FROM patients WHERE patient_mrn IN " + MRNS + " ORDER BY patient_id"},
        {"Fix: Bed Class | latest IN encounter of patient", "SELECT encounter_id FROM encounters WHERE patient_id = 1 AND domain_code = 'IN' ORDER BY encounter_timestamp DESC, encounter_id DESC LIMIT 1"},
        {"Fix: Bed Class | admissions of encounter", "SELECT ad.admission_id FROM enc_admissions ad INNER JOIN encounters e ON e.encounter_id = ad.encounter_id INNER JOIN patients a ON a.patient_id = e.patient_id LEFT JOIN ref_locations l ON l.location_code = ad.ward_code LEFT JOIN ref_entitlement_class c ON c.entitlement_class = ad.class_code WHERE ad.encounter_id = '30205769' AND a.patient_id = 1 ORDER BY ad.admission_id"},
        {"Fix: Bed Class | UPDATE", "UPDATE enc_admissions SET class_code = class_code WHERE admission_id = 1270 AND COALESCE(class_code, '') = '3'"},
        {"Fix: Renumber Slots | schedules", "SELECT schedule_code, schedule_name, schedule_is_hidden FROM app_schedules ORDER BY schedule_name, schedule_code"},
        {"Fix: Renumber Slots | resources of schedule", "SELECT resource_code, resource_name, resource_is_hidden FROM app_resources WHERE schedule_code = 'schedule80' ORDER BY resource_name, resource_code"},
        {"Fix: Renumber Slots | reservations of resource/date", "SELECT r.reserve_id, r.reserve_index, r.reserve_cancelled, p.person_name, (SELECT MIN(a.patient_mrn) FROM patients a WHERE a.person_id = r.person_id) AS patient_mrn FROM app_reservations r LEFT JOIN persons p ON p.person_id = r.person_id WHERE r.resource_code = 'x' AND r.reserve_date = '2026-12-08' AND r.schedule_code = 'schedule80' ORDER BY r.reserve_index IS NULL, r.reserve_index, r.reserve_id"},
        {"Fix: Renumber Slots | lock by PK list", "SELECT reserve_id, reserve_index FROM app_reservations WHERE reserve_id IN (1, 2) AND resource_code = 'x' AND reserve_date = '2026-12-08' AND schedule_code = 'schedule80'"},
        {"Fix: Renumber Slots | UPDATE", "UPDATE app_reservations SET reserve_index = reserve_index WHERE reserve_id = 1 AND reserve_index <=> 1"},
        {"Fix: Show/Hide | patients by MRN", "SELECT patient_mrn, person_id FROM patients WHERE patient_mrn IN " + MRNS},
        {"Fix: Show/Hide | reservations of persons (30 days)", "SELECT schedule_code, reserve_date FROM app_reservations WHERE person_id IN (1, 2) AND reserve_date >= CURDATE() - INTERVAL 30 DAY AND schedule_code IS NOT NULL ORDER BY reserve_date, reserve_id"},
        {"Fix: Show/Hide | schedules by code", "SELECT schedule_code, schedule_name, schedule_is_hidden FROM app_schedules WHERE schedule_code IN ('schedule80') ORDER BY schedule_name, schedule_code"},
        {"Fix: Show/Hide | schedules by name", "SELECT schedule_code, schedule_name, schedule_is_hidden FROM app_schedules WHERE schedule_name LIKE '%KLINIK%' ORDER BY schedule_name, schedule_code LIMIT 100"},
        {"Fix: Show/Hide | opened today (his_fix_audit)", "SELECT target_key, edited_by FROM his_fix_audit WHERE module = 'SCHEDULE_VISIBILITY' AND edited_at >= CURDATE() AND after_json = '{\"schedule_is_hidden\":0}' ORDER BY id DESC"},
        {"Fix: Show/Hide | UPDATE", "UPDATE app_schedules SET schedule_is_hidden = schedule_is_hidden WHERE schedule_code = 'schedule80' AND COALESCE(schedule_is_hidden, 0) = 1"},
        {"Fix: Multi Ward | owner check", "SELECT a.patient_id, a.patient_mrn FROM encounters e INNER JOIN patients a ON a.patient_id = e.patient_id WHERE e.encounter_id = 30205769 AND e.domain_code = 'IN' AND a.patient_mrn IN " + MRNS},
        {"Fix: Multi Ward | admissions of encounter", "SELECT ad.admission_id FROM enc_admissions ad LEFT JOIN ref_locations l ON l.location_code = ad.ward_code WHERE ad.encounter_id = 30205769 ORDER BY ad.admission_id"},
        {"Fix: Multi Ward | transfers of encounter", "SELECT t.transfer_id FROM enc_transfers t LEFT JOIN ref_locations ws ON ws.location_code = t.ward_source LEFT JOIN ref_locations wd ON wd.location_code = t.ward_destination WHERE t.encounter_id = 30205769 ORDER BY t.transfer_timestamp, t.transfer_id"},
        {"Fix: Multi Ward | recent IN encounters of patient", "SELECT encounter_id FROM encounters WHERE patient_id = 1 AND domain_code = 'IN' ORDER BY encounter_timestamp DESC, encounter_id DESC LIMIT 10"},
        {"Fix: Multi Ward | lock admissions", "SELECT admission_id FROM enc_admissions WHERE admission_id IN (1, 2) AND encounter_id = 30205769"},
        {"Fix: Multi Ward | UPDATE admission", "UPDATE enc_admissions SET admission_active = admission_active WHERE admission_id = 1 AND encounter_id = 30205769 AND COALESCE(admission_active, 0) = 1"},
        {"Fix audit | his_fix_audit by module + MRN", "SELECT id FROM his_fix_audit WHERE 1 = 1 AND module = 'BED_CLASS' AND patient_mrn IN " + MRNS + " ORDER BY edited_at DESC, id DESC LIMIT 100"},
        {"Fix audit | his_fix_audit by module + target_key prefix", "SELECT id FROM his_fix_audit WHERE 1 = 1 AND module = 'RENUMBER_SLOTS' AND target_key LIKE 'resource=x;%' ORDER BY edited_at DESC, id DESC LIMIT 100"}
    };

    public static void main(String[] args) throws Exception {
        Map<String, String> env = new HashMap<>();
        for (String line : Files.readAllLines(Paths.get(args[0]))) {
            int i = line.indexOf('=');
            if (line.startsWith("#") || i < 0) continue;
            env.put(line.substring(0, i).trim(), line.substring(i + 1).trim());
        }
        Class.forName("com.mysql.jdbc.Driver");
        try (Connection c = DriverManager.getConnection(env.get("SPRING_DATASOURCE_URL"), env.get("SPRING_DATASOURCE_USERNAME"), env.get("SPRING_DATASOURCE_PASSWORD"))) {
            System.out.println("##### TABLES (rows ~ information_schema estimate)");
            for (String t : TABLES) {
                try (PreparedStatement ps = c.prepareStatement("SELECT table_rows, engine FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ?")) {
                    ps.setString(1, t);
                    try (ResultSet rs = ps.executeQuery()) {
                        if (!rs.next()) { System.out.println("\n== " + t + "  (MISSING)"); continue; }
                        System.out.println("\n== " + t + "  rows~" + rs.getLong(1) + "  " + rs.getString(2));
                    }
                }
                try (Statement s = c.createStatement(); ResultSet rs = s.executeQuery("SHOW INDEX FROM `" + t + "`")) {
                    Map<String, List<String>> idx = new LinkedHashMap<>();
                    Map<String, Boolean> uniq = new HashMap<>();
                    while (rs.next()) {
                        idx.computeIfAbsent(rs.getString("Key_name"), k -> new ArrayList<>()).add(rs.getString("Column_name"));
                        uniq.put(rs.getString("Key_name"), rs.getInt("Non_unique") == 0);
                    }
                    for (Map.Entry<String, List<String>> e : idx.entrySet()) {
                        System.out.println("   " + (uniq.get(e.getKey()) ? "UNIQUE " : "       ") + e.getKey() + " (" + String.join(", ", e.getValue()) + ")");
                    }
                } catch (SQLException ex) {
                    System.out.println("   SHOW INDEX error: " + ex.getMessage());
                }
            }
            System.out.println("\n##### EXPLAIN");
            for (String[] q : QUERIES) {
                System.out.println("\n== " + q[0]);
                try (Statement s = c.createStatement(); ResultSet rs = s.executeQuery("EXPLAIN " + q[1])) {
                    while (rs.next()) {
                        System.out.println(String.format("   %-28s type=%-7s key=%-40s rows=%-8s possible=%s | %s",
                                rs.getString("table"), rs.getString("type"), nz(rs.getString("key")), rs.getString("rows"),
                                nz(rs.getString("possible_keys")), nz(rs.getString("Extra"))));
                    }
                } catch (SQLException ex) {
                    System.out.println("   EXPLAIN error: " + ex.getMessage());
                }
            }
        }
    }

    static String nz(String s) { return s == null ? "-" : s; }
}
