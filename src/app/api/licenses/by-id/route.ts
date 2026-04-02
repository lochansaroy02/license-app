import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    try {
        // 1. Extract the 'id' from the search parameters
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        // 2. Basic validation
        if (!id) {
            return NextResponse.json({ error: 'License ID is required' }, { status: 400 });
        }

        console.log("Fetching license with ID:", id);

        // 3. Query Prisma
        const license = await prisma.license.findUnique({
            where: { id: id },
            include: {
                documents: true, 
            },
        });

        if (!license) {
            return NextResponse.json({ error: 'License not found' }, { status: 404 });
        }

        return NextResponse.json(license);
    } catch (error) {
        console.error("API Error:", error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}