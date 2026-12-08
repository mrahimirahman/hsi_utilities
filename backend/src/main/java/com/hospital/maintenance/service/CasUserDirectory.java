package com.hospital.maintenance.service;

import org.apache.tomcat.jdbc.pool.DataSource;
import org.apache.tomcat.jdbc.pool.PoolProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;

import javax.annotation.PreDestroy;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;

/**
 * Read-only lookup of HIS@KKM SSO accounts in the CAS database (hsi_casdb.users).
 * The pool is private to this class on purpose: exposing a second DataSource bean would switch off
 * Spring Boot 1.5's auto-configured primary DataSource used by JPA and the report services.
 */
@Service
public class CasUserDirectory {

    private static final Logger log = LoggerFactory.getLogger(CasUserDirectory.class);

    private final boolean enabled;
    private final String url;
    private final String username;
    private final String password;
    private final String passwordColumn;
    private final boolean requireCasAdmin;

    private DataSource dataSource;
    private NamedParameterJdbcTemplate jdbc;

    public CasUserDirectory(@Value("${sso.enabled:false}") boolean enabled,
                            @Value("${sso.datasource.url:}") String url,
                            @Value("${sso.datasource.username:}") String username,
                            @Value("${sso.datasource.password:}") String password,
                            @Value("${sso.password-column:enc_password}") String passwordColumn,
                            @Value("${sso.require-cas-admin:true}") boolean requireCasAdmin) {
        this.requireCasAdmin = requireCasAdmin;
        this.enabled = enabled && !url.trim().isEmpty();
        this.url = url.trim();
        this.username = username;
        this.password = password;
        // Column name goes into SQL text, so only the two known hash columns are accepted
        if (!"enc_password".equals(passwordColumn) && !"password".equals(passwordColumn)) {
            throw new IllegalArgumentException("sso.password-column must be enc_password or password");
        }
        this.passwordColumn = passwordColumn;
    }

    public boolean isEnabled() {
        return enabled;
    }

    /** Returns the active CAS account whose password matches, or null for unknown user / wrong password. */
    public CasUser authenticate(String userId, String plainPassword) {
        if (!enabled || userId == null || userId.trim().isEmpty()) {
            return null;
        }
        // Only CAS administrators (users.admin = 1) may use HSI Utilities (user decision 2026-12-08)
        String sql = "SELECT usrname, " + passwordColumn + " AS pw_hash, uid_staffname, uid_location "
                + "FROM users WHERE usrname = :usrname AND active = 1"
                + (requireCasAdmin ? " AND admin = 1" : "");
        List<CasUser> rows = jdbc().query(sql, new MapSqlParameterSource("usrname", userId.trim()),
                new RowMapper<CasUser>() {
                    @Override
                    public CasUser mapRow(ResultSet rs, int rowNum) throws SQLException {
                        CasUser user = new CasUser();
                        user.userId = trim(rs.getString("usrname"));
                        user.passwordHash = rs.getString("pw_hash");
                        user.staffName = trim(rs.getString("uid_staffname"));
                        user.location = trim(rs.getString("uid_location"));
                        return user;
                    }
                });
        if (rows.size() != 1 || !CasPasswordHasher.matches(plainPassword, rows.get(0).passwordHash)) {
            return null;
        }
        return rows.get(0);
    }

    private synchronized NamedParameterJdbcTemplate jdbc() {
        if (jdbc == null) {
            PoolProperties props = new PoolProperties();
            props.setUrl(url);
            props.setDriverClassName("com.mysql.jdbc.Driver");
            props.setUsername(username);
            props.setPassword(password);
            props.setDefaultReadOnly(true);
            props.setInitialSize(0);
            props.setMinIdle(0);
            props.setMaxActive(5);
            props.setMaxWait(5000);
            props.setTestOnBorrow(true);
            props.setValidationQuery("SELECT 1");
            // Fail a login quickly when the CAS DB is unreachable instead of hanging the request
            props.setConnectionProperties("connectTimeout=5000;socketTimeout=10000");
            dataSource = new DataSource(props);
            jdbc = new NamedParameterJdbcTemplate(dataSource);
            log.info("SSO login enabled against CAS database {} (column {})", url, passwordColumn);
        }
        return jdbc;
    }

    @PreDestroy
    public void close() {
        if (dataSource != null) {
            dataSource.close();
        }
    }

    private static String trim(String value) {
        return value == null ? null : value.trim();
    }

    public static class CasUser {
        private String userId;
        private String passwordHash;
        private String staffName;
        private String location;

        public String getUserId() {
            return userId;
        }

        public String getStaffName() {
            return staffName;
        }

        public String getLocation() {
            return location;
        }
    }
}
