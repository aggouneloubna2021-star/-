export interface StoredSessionUser {
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  specialty?: string;
}

export type BeneficiaryType = "adult" | "child";

export interface BeneficiaryAccountInfo {
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
}

export interface ChildProfile {
  id: string;
  name: string;
  age: string;
  guardianEmail?: string;
  guardianName?: string;
  createdAt: string;
  updatedAt: string;
}

const CHILD_PROFILES_KEY = "takafol_child_profiles";

/**
 * Returns the currently logged-in beneficiary account details from localStorage,
 * or null if no beneficiary session is active.
 */
export function getLoggedInBeneficiaryAccount(): BeneficiaryAccountInfo | null {
  if (typeof window === "undefined") return null;
  try {
    const rawUser = localStorage.getItem("currentUser");
    if (rawUser) {
      const parsed = JSON.parse(rawUser) as StoredSessionUser | null;
      if (parsed && (!parsed.role || parsed.role === "beneficiary")) {
        const firstName = (parsed.firstName || "").trim();
        const lastName = (parsed.lastName || "").trim();
        const email = (parsed.email || "").trim();
        const fullName = `${firstName} ${lastName}`.trim() || email;
        if (fullName || email) {
          return {
            email,
            firstName,
            lastName,
            fullName,
          };
        }
      }
      if (parsed?.role && parsed.role !== "beneficiary") {
        return null;
      }
    }

    const fallbackPatientName = localStorage.getItem("patientName");
    if (fallbackPatientName && fallbackPatientName.trim()) {
      const fullName = fallbackPatientName.trim();
      return {
        email: "",
        firstName: fullName,
        lastName: "",
        fullName,
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

/**
 * Returns the full name (firstName + lastName) of the currently logged-in
 * beneficiary account from localStorage, or an empty string if no beneficiary
 * session is active. Never returns a hardcoded fallback name.
 */
export function getLoggedInBeneficiaryName(): string {
  return getLoggedInBeneficiaryAccount()?.fullName || "";
}

/**
 * Reads saved child profiles linked to the given guardian account (or un-scoped if no email).
 */
export function getChildProfilesForGuardian(guardianEmail?: string): ChildProfile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CHILD_PROFILES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const normalizedEmail = (guardianEmail || "").trim().toLowerCase();
    return (parsed as ChildProfile[]).filter((p) => {
      if (!p || typeof p.name !== "string") return false;
      if (!normalizedEmail) {
        return !p.guardianEmail;
      }
      return (p.guardianEmail || "").trim().toLowerCase() === normalizedEmail;
    });
  } catch {
    return [];
  }
}

/**
 * Creates or updates a child profile under the guardian's account and returns it.
 */
export function upsertChildProfile(input: {
  name: string;
  age: string;
  guardianEmail?: string;
  guardianName?: string;
}): ChildProfile {
  const trimmedName = input.name.trim();
  const trimmedAge = input.age.trim();
  const normalizedEmail = (input.guardianEmail || "").trim().toLowerCase();
  const now = new Date().toISOString();

  let allProfiles: ChildProfile[] = [];
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(CHILD_PROFILES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          allProfiles = parsed as ChildProfile[];
        }
      }
    } catch {
      allProfiles = [];
    }
  }

  const existingIdx = allProfiles.findIndex((p) => {
    const sameGuardian = normalizedEmail
      ? (p.guardianEmail || "").trim().toLowerCase() === normalizedEmail
      : !p.guardianEmail;
    return sameGuardian && p.name.trim().toLowerCase() === trimmedName.toLowerCase();
  });

  if (existingIdx >= 0) {
    const updated: ChildProfile = {
      ...allProfiles[existingIdx],
      name: trimmedName,
      age: trimmedAge,
      guardianEmail: input.guardianEmail?.trim() || allProfiles[existingIdx].guardianEmail,
      guardianName: input.guardianName?.trim() || allProfiles[existingIdx].guardianName,
      updatedAt: now,
    };
    allProfiles[existingIdx] = updated;
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(CHILD_PROFILES_KEY, JSON.stringify(allProfiles));
      } catch {
        // ignore storage errors
      }
    }
    return updated;
  }

  const created: ChildProfile = {
    id: `child-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: trimmedName,
    age: trimmedAge,
    guardianEmail: input.guardianEmail?.trim() || undefined,
    guardianName: input.guardianName?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  };

  allProfiles.unshift(created);
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(CHILD_PROFILES_KEY, JSON.stringify(allProfiles));
    } catch {
      // ignore storage errors
    }
  }
  return created;
}

/**
 * Validates that a minor child's age is non-empty and under 18 if numeric.
 */
export function validateMinorChildAge(ageRaw: string): string | null {
  const trimmed = ageRaw.trim();
  if (!trimmed) {
    return "يرجى إدخال عمر الطفل.";
  }
  const match = trimmed.match(/\d+/);
  if (match) {
    const numericAge = Number.parseInt(match[0], 10);
    if (Number.isNaN(numericAge) || numericAge < 0) {
      return "يرجى إدخال عمر صحيح للطفل.";
    }
    if (numericAge >= 18) {
      return "عمر الطفل (قاصر) يجب أن يكون أقل من 18 سنة.";
    }
  }
  return null;
}

export interface ScopedRequestLike {
  patientName?: string;
  beneficiaryType?: BeneficiaryType;
  patientAge?: string;
  childName?: string;
  childAge?: string;
  childProfileId?: string;
  accountEmail?: string;
  guardianEmail?: string;
}

export function filterRequestsForPatientSpace<T extends ScopedRequestLike>(params: {
  requests: T[];
  isSplitByAgeMode: boolean;
  isAdult: boolean;
  accountEmail?: string;
  selectedChildFilterKey?: string | null;
}): {
  filtered: T[];
  legacyUncategorizedCount: number;
} {
  const currentEmail = (params.accountEmail || "").trim().toLowerCase();

  const accountScoped = params.requests.filter((req) => {
    if (!currentEmail) return true;
    const reqOwner = (req.guardianEmail || req.accountEmail || "").trim().toLowerCase();
    if (reqOwner && reqOwner !== currentEmail) return false;
    return true;
  });

  const legacyUncategorizedCount = params.isSplitByAgeMode
    ? accountScoped.filter((req) => !req.beneficiaryType).length
    : 0;

  const filtered = accountScoped.filter((req) => {
    if (!params.isSplitByAgeMode) return true;
    if (params.isAdult) {
      return req.beneficiaryType === "adult";
    }
    if (req.beneficiaryType !== "child") return false;
    if (params.selectedChildFilterKey) {
      const cName = (req.childName || req.patientName || "").trim().toLowerCase();
      const cAge = (req.childAge || req.patientAge || "").trim();
      const reqKey = req.childProfileId || `${cName}__${cAge}`;
      return reqKey === params.selectedChildFilterKey;
    }
    return true;
  });

  return { filtered, legacyUncategorizedCount };
}
