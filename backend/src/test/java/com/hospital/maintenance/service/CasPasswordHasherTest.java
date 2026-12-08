package com.hospital.maintenance.service;

import org.junit.Test;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

public class CasPasswordHasherTest {

    @Test
    public void hashIsBase64OfSha1() {
        // SHA-1("password") = 5baa61e4c9b93f3f0682250b6cf8331b7ee68fd8
        assertEquals("W6ph5Mm5Pz8GgiULbPgzG37mj9g=", CasPasswordHasher.hash("password"));
        assertEquals(28, CasPasswordHasher.hash("x").length());
    }

    @Test
    public void matchesStoredHashIgnoringCharPadding() {
        assertTrue(CasPasswordHasher.matches("password", "W6ph5Mm5Pz8GgiULbPgzG37mj9g="));
        assertTrue(CasPasswordHasher.matches("password", "W6ph5Mm5Pz8GgiULbPgzG37mj9g=  "));
    }

    @Test
    public void rejectsWrongEmptyOrMissing() {
        assertFalse(CasPasswordHasher.matches("Password", "W6ph5Mm5Pz8GgiULbPgzG37mj9g="));
        assertFalse(CasPasswordHasher.matches("", CasPasswordHasher.hash("")));
        assertFalse(CasPasswordHasher.matches(null, "W6ph5Mm5Pz8GgiULbPgzG37mj9g="));
        assertFalse(CasPasswordHasher.matches("password", null));
    }
}
