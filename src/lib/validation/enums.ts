import { z } from "zod";

export const RoleEnum = z.enum(["ADMIN", "SHO", "DATA_ENTRY"]);

export const LicenseTypeEnum = z.enum(["INDIVIDUAL", "DEALER"]);

export const WeaponTypeEnum = z.enum([
    "PISTOL",
    "RIFLE",
    "DBBL",
    "SBBL",
    "REVOLVER",
    "OTHER",
]);

export const LicenseStatusEnum = z.enum([
    "ACTIVE",
    "EXPIRED",
    "CANCELLED",
]);

export const DocumentTypeEnum = z.enum([
    "ID_PROOF",
    "ADDRESS_PROOF",
    "LICENSE_COPY",
    "WEAPON_PHOTO",
    "PERSON_PHOTO",
]);