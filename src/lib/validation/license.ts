import { z } from "zod";
import { LicenseStatusEnum, LicenseTypeEnum, WeaponTypeEnum } from "./enums";
export const createLicenseSchema = z.object({
    // Personal Details
    holderName: z.string().min(2),
    fatherName: z.string().min(2),
    dob: z.string().datetime(), // ISO format
    mobileNumber: z.string().regex(/^[6-9]\d{9}$/, "Invalid Indian mobile number"),
    address: z.string().min(5),

    // License Details
    licenseNumber: z.string().min(3),
    licenseType: LicenseTypeEnum,
    weaponType: WeaponTypeEnum,
    weaponSerialNo: z.string().min(3),
    issueDate: z.string().datetime(),
    validityDate: z.string().datetime(),

    // Police Verification
    policeStation: z.string().min(2),
    beatArea: z.string().min(2),
    verificationOfficer: z.string().min(2),

    // Status
    status: LicenseStatusEnum.optional(),
});