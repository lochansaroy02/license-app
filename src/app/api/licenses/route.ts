import { prisma } from '@/lib/prisma'; // Adjust path based on your setup
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const {
            holderName,
            fatherName,
            dob,
            
            mobileNumber,
            address,
            licenseNumber,
            licenseType,
            weaponType,
            weaponSerialNo,
            issueDate,
            stationId,
            validityDate,

            policeStationName,
            beatArea,
            verificationOfficer,
            documents, // This should be an array of { fileUrl: string, documentType: DocumentType }
        } = body;

        // 1. Basic Validation
        if (!holderName || !licenseNumber || !weaponSerialNo) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // 2. Create the License with nested Documents
        const newLicense = await prisma.license.create({
            data: {
                holderName,
                fatherName,
                dob: new Date(dob),
                mobileNumber,
                address,
                licenseNumber,
                licenseType,
                weaponType,
                weaponSerialNo,
                policeStationId: stationId,
                issueDate: new Date(issueDate),
                validityDate: new Date(validityDate),
                status: 'ACTIVE',
                // Nested create for documents
                documents: {
                    create: documents?.map((doc: any) => ({
                        fileUrl: doc.fileUrl,
                        documentType: doc.documentType,
                    })),
                },
                policeStationName,
                beatArea,
                verificationOfficer,
            },
            include: {
                documents: true, // Returns the created documents in the response
            },
        });

        return NextResponse.json(newLicense, { status: 201 });
    } catch (error: any) {
        console.error('Error creating license:', error);

        // Handle unique constraint violation (e.g., license number already exists)
        if (error.code === 'P2002') {
            return NextResponse.json(
                { error: 'A license with this number already exists.' },
                { status: 409 }
            );
        }

        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        );
    }
}

export const GET = async () => {
    try {

        const data = await prisma.license.findMany({
            include: {
                documents: true,
            },
            orderBy: {
                createdAt: 'desc' // Optional: show newest first
            }
        });

        // Correct syntax: pass the object directly, status 200 for successful fetch
        return NextResponse.json(data, { status: 200 });

    } catch (error) {
        console.error("Failed to fetch licenses:", error);

        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
};