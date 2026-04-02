// types/license.ts
export enum LicenseStatus {
    ACTIVE = 'ACTIVE',
    EXPIRED = 'EXPIRED',
    CANCELLED = 'CANCELLED'
}

export enum DocumentType {
    ID_PROOF = 'ID_PROOF',
    ADDRESS_PROOF = 'ADDRESS_PROOF',
    LICENSE_COPY = 'LICENSE_COPY',
    WEAPON_PHOTO = 'WEAPON_PHOTO',
    PERSON_PHOTO = 'PERSON_PHOTO'
}

export interface Document {
    id?: string;
    documentType: DocumentType;
    fileUrl: string;
}

export interface License {
    id: string;
    holderName: string;
    fatherName: string;
    dob: string | Date;
    mobileNumber: string;
    address: string;
    licenseNumber: string;
    licenseType?: string;
    weaponType?: string;
    weaponSerialNo: string;
    issueDate: string | Date;
    validityDate: string | Date;
    status: LicenseStatus;
    documents?: Document[];
    createdAt?: string;
    updatedAt?: string;
    policeStationName?: string;
    beatArea?: string;
    verificationOfficer?: string;
}

// Input type for creating a new license
export type CreateLicenseInput = Omit<License, 'id' | 'status' | 'createdAt' | 'updatedAt'>;