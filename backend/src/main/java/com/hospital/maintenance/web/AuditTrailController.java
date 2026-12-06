package com.hospital.maintenance.web;

import com.hospital.maintenance.domain.SystemUser;
import com.hospital.maintenance.service.AuditTrailService;
import com.hospital.maintenance.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpSession;
import java.util.Collections;

@RestController
@RequestMapping("/api/audit-trail")
public class AuditTrailController {

    private final AuditTrailService auditTrailService;

    public AuditTrailController(AuditTrailService auditTrailService) {
        this.auditTrailService = auditTrailService;
    }

    @GetMapping
    public ResponseEntity<?> getAuditTrail(@RequestParam("fromDate") String fromDate,
                                           @RequestParam("toDate") String toDate,
                                           @RequestParam(value = "module", required = false) String module,
                                           @RequestParam(value = "q", required = false) String query,
                                           HttpSession session) {
        SystemUser user = (SystemUser) session.getAttribute(AuthService.SESSION_USER_KEY);
        if (user == null) {
            return new ResponseEntity<Object>(HttpStatus.UNAUTHORIZED);
        }
        if (!"ADMIN".equalsIgnoreCase(user.getRole())) {
            return new ResponseEntity<Object>(HttpStatus.FORBIDDEN);
        }
        try {
            return ResponseEntity.ok(auditTrailService.load(fromDate, toDate, module, query));
        } catch (IllegalArgumentException ex) {
            return new ResponseEntity<Object>(Collections.singletonMap("message", ex.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }
}
