package com.hospital.maintenance.service;

import javax.xml.bind.DatatypeConverter;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

/**
 * Password format used by the HIS@KKM CAS database (hsi_casdb.users): Base64(SHA-1(plain password)),
 * unsalted, 28 characters. Confirmed 2026-12-08 against the production CAS DB by match counts only.
 */
public final class CasPasswordHasher {

    private CasPasswordHasher() {
    }

    public static String hash(String plainPassword) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-1");
            byte[] bytes = digest.digest(plainPassword.getBytes(StandardCharsets.UTF_8));
            return DatatypeConverter.printBase64Binary(bytes);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-1 not available", ex);
        }
    }

    public static boolean matches(String plainPassword, String storedHash) {
        if (plainPassword == null || plainPassword.isEmpty() || storedHash == null) {
            return false;
        }
        byte[] expected = storedHash.trim().getBytes(StandardCharsets.US_ASCII);
        byte[] actual = hash(plainPassword).getBytes(StandardCharsets.US_ASCII);
        return MessageDigest.isEqual(expected, actual);
    }
}
