package com.hospital.maintenance.service;

import com.hospital.maintenance.domain.SystemUser;
import com.hospital.maintenance.dto.LoginRequest;
import com.hospital.maintenance.dto.LoginResponse;
import com.hospital.maintenance.repository.SystemUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Service;

import javax.servlet.http.HttpSession;

@Service
public class AuthService {

    public static final String SESSION_USER_KEY = "AUTH_USER";

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final SystemUserRepository systemUserRepository;
    private final CasUserDirectory casUserDirectory;
    private final String ssoDefaultRole;
    private final boolean localAccountsEnabled;

    public AuthService(SystemUserRepository systemUserRepository,
                       CasUserDirectory casUserDirectory,
                       @Value("${sso.default-role:USER}") String ssoDefaultRole,
                       @Value("${auth.local-accounts.enabled:true}") boolean localAccountsEnabled) {
        this.systemUserRepository = systemUserRepository;
        this.casUserDirectory = casUserDirectory;
        this.ssoDefaultRole = ssoDefaultRole.trim().toUpperCase();
        this.localAccountsEnabled = localAccountsEnabled;
        if (!localAccountsEnabled && !casUserDirectory.isEnabled()) {
            log.warn("Both local accounts and SSO are disabled: nobody can log in");
        }
    }

    public LoginResponse login(LoginRequest request, HttpSession session) {
        LoginResponse response = new LoginResponse();

        // Local accounts (system_users, e.g. the seeded admin) first, unless switched off with
        // auth.local-accounts.enabled=false; then HIS@KKM SSO users from the CAS database
        SystemUser user = localAccountsEnabled ? systemUserRepository.findByUsername(request.getUsername()) : null;
        if (user == null || !user.getPassword().equals(request.getPassword())) {
            user = null;
            if (casUserDirectory.isEnabled()) {
                try {
                    user = toSessionUser(casUserDirectory.authenticate(request.getUsername(), request.getPassword()));
                } catch (DataAccessException ex) {
                    log.warn("SSO login: CAS database unavailable: {}", ex.getMessage());
                    response.setAuthenticated(false);
                    response.setMessage("Cannot reach the HIS@KKM SSO (CAS) database. Try again later.");
                    return response;
                }
            }
        }

        if (user == null) {
            response.setAuthenticated(false);
            response.setMessage("Invalid username or password.");
            return response;
        }

        session.setAttribute(SESSION_USER_KEY, user);
        response.setAuthenticated(true);
        response.setMessage("Login successful.");
        response.setUsername(user.getUsername());
        response.setFullName(user.getFullName());
        response.setRole(user.getRole());
        response.setDepartment(user.getDepartment());
        return response;
    }

    public LoginResponse getCurrentSession(HttpSession session) {
        SystemUser user = (SystemUser) session.getAttribute(SESSION_USER_KEY);
        LoginResponse response = new LoginResponse();

        if (user == null) {
            response.setAuthenticated(false);
            response.setMessage("No active session.");
            return response;
        }

        response.setAuthenticated(true);
        response.setMessage("Active session found.");
        response.setUsername(user.getUsername());
        response.setFullName(user.getFullName());
        response.setRole(user.getRole());
        response.setDepartment(user.getDepartment());
        return response;
    }

    public void logout(HttpSession session) {
        session.invalidate();
    }

    /** SSO users live only in the session (never saved to system_users); the password is not kept. */
    private SystemUser toSessionUser(CasUserDirectory.CasUser casUser) {
        if (casUser == null) {
            return null;
        }
        SystemUser user = new SystemUser();
        user.setUsername(casUser.getUserId());
        user.setPassword("");
        user.setFullName(casUser.getStaffName() == null || casUser.getStaffName().isEmpty()
                ? casUser.getUserId() : casUser.getStaffName());
        user.setRole(ssoDefaultRole);
        user.setDepartment(casUser.getLocation());
        return user;
    }
}
