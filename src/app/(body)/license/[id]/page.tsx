"use client"

import { useLicenseStore } from '@/store/useLicenseStore'
import { useParams, useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { format, differenceInDays, isBefore, startOfDay, isValid } from 'date-fns'
import {
    Calendar, User, FileText, Shield, MapPin, Phone,
    ArrowLeft, Download, ExternalLink, CalendarClock, CreditCard, AlertTriangle
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress" // Assuming you have a Progress component in Shadcn

const LicenseDetailPage = () => {
    const { license, fetchLicenseByID, isLoading } = useLicenseStore()
    const [totalDuration, setTotalDuration] = useState({ years: 0, months: 0, days: 0 });
    const [daysRemaining, setDaysRemaining] = useState<number | null>(null);
    
    const params = useParams()
    const router = useRouter()
    const id = Array.isArray(params.id) ? params.id[0] : params.id;

    useEffect(() => {
        if (id) fetchLicenseByID(id)
    }, [id, fetchLicenseByID])

    useEffect(() => {
        if (license?.issueDate && license?.validityDate) {
            // 1. Calculate Total Span (Issue to Expiry)
            setTotalDuration(calculateSpan(license.issueDate, license.validityDate));

            // 2. Calculate Remaining Days (Today to Expiry)
            const today = startOfDay(new Date());
            const expiry = startOfDay(new Date(license.validityDate));
            const diff = differenceInDays(expiry, today);
            setDaysRemaining(diff);
        }
    }, [license]);

    // Calculates the fixed total duration of the license
    const calculateSpan = (issueDateStr: string, validityDateStr: string) => {
        const start = new Date(issueDateStr);
        const end = new Date(validityDateStr);
        if (!isValid(start) || !isValid(end)) return { years: 0, months: 0, days: 0 };

        let years = end.getFullYear() - start.getFullYear();
        let months = end.getMonth() - start.getMonth();
        let days = end.getDate() - start.getDate();

        if (days < 0) {
            months -= 1;
            const previousMonth = new Date(end.getFullYear(), end.getMonth(), 0);
            days += previousMonth.getDate();
        }
        if (months < 0) {
            years -= 1;
            months += 12;
        }
        return { years, months, days };
    };

    if (isLoading) return <div className="p-20 text-center animate-pulse text-muted-foreground">Loading license details...</div>
    if (!license) return <div className="p-20 text-center">License record not found.</div>

    // Helper to determine status color
    const getStatusColor = () => {
        if (daysRemaining === null) return "bg-slate-500";
        if (daysRemaining <= 0) return "bg-red-500 hover:bg-red-600";
        if (daysRemaining <= 30) return "bg-amber-500 hover:bg-amber-600";
        return "bg-emerald-500 hover:bg-emerald-600";
    };

    const isExpired = daysRemaining !== null && daysRemaining <= 0;

    return (
        <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="-ml-2 h-8 cursor-pointer text-muted-foreground"
                        onClick={() => router.back()}
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                    </Button>
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-bold tracking-tight">{license.holderName}</h1>
                        <Badge className={getStatusColor()}>
                            {isExpired ? "EXPIRED" : daysRemaining !== null && daysRemaining <= 30 ? "EXPIRING SOON" : "ACTIVE"}
                        </Badge>
                    </div>
                    <p className="text-muted-foreground flex items-center gap-2">
                        <CreditCard className="h-4 w-4" /> License No: <span className="font-mono font-medium text-foreground">{license.licenseNumber}</span>
                    </p>
                </div>

                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => window.print()}>
                        <Download className="mr-2 h-4 w-4" /> Download Report
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    {/* Personal Information */}
                    <Card className="shadow-sm">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <User className="h-5 w-5 text-blue-500" /> Personal Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <DetailItem label="Father's Name" value={license.fatherName} />
                            <DetailItem label="Date of Birth" value={license.dob ? format(new Date(license.dob), 'PPP') : 'N/A'} icon={<Calendar className="h-3.5 w-3.5" />} />
                            <DetailItem label="Mobile Number" value={license.mobileNumber} icon={<Phone className="h-3.5 w-3.5" />} />
                            <DetailItem label="Permanent Address" value={license.address} icon={<MapPin className="h-3.5 w-3.5" />} />
                        </CardContent>
                    </Card>

                    {/* Weapon Details */}
                    <Card className="shadow-sm">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Shield className="h-5 w-5 text-orange-500" /> Weapon Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <DetailItem label="Weapon Type" value={license.weaponType} />
                            <DetailItem label="Serial Number" value={license.weaponSerialNo} className="font-mono bg-muted/50 p-1 px-2 rounded" />
                            <DetailItem label="Police Station" value={license.policeStationName} />
                            <DetailItem label="Verification Officer" value={license.verificationOfficer} />
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                    {/* Real-time Validity Timeline */}
                    <Card className={`${isExpired ? 'bg-red-50/50 border-red-200' : 'bg-slate-50/50'}`}>
                        <CardHeader className="pb-2">
                            <div className='flex items-center gap-2'>
                                <CalendarClock className={`h-5 w-5 ${isExpired ? 'text-red-500' : 'text-blue-500'}`} />
                                <CardTitle className="text-base">Validity Status</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className='text-2xl font-bold'>
                                    {daysRemaining !== null ? (
                                        daysRemaining > 0 
                                        ? `${daysRemaining} Days Left` 
                                        : "Expired"
                                    ) : "Calculating..."}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Expires on {license.validityDate ? format(new Date(license.validityDate), 'PPP') : 'N/A'}
                                </p>
                            </div>

                            {/* Visual Progress Bar */}
                            {daysRemaining !== null && daysRemaining > 0 && (
                                <div className="space-y-1.5">
                                    <div className="flex justify-between text-[10px] uppercase font-bold text-muted-foreground">
                                        <span>Issue Date</span>
                                        <span>Expiry</span>
                                    </div>
                                    <Progress 
                                        value={Math.max(0, Math.min(100, (1 - (daysRemaining / (365 * totalDuration.years))) * 100))} 
                                        className="h-2"
                                    />
                                </div>
                            )}

                            <div className="pt-2 border-t border-dashed">
                                <p className="text-[10px] font-bold text-muted-foreground uppercase">Total License Period</p>
                                <p className='text-sm font-medium'>
                                    {totalDuration.years}Y, {totalDuration.months}M, {totalDuration.days}D
                                </p>
                            </div>

                            {isExpired && (
                                <div className="flex items-center gap-2 p-2 bg-red-100 text-red-700 rounded text-xs font-bold">
                                    <AlertTriangle className="h-4 w-4" />
                                    Renewal Required Immediately
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Attached Documents */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <FileText className="h-4 w-4" /> Documents ({license.documents?.length || 0})
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {license.documents?.map((doc: any) => (
                                <a
                                    key={doc.id}
                                    href={doc.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between p-3 rounded-lg border bg-white hover:border-blue-400 hover:shadow-md transition-all group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-blue-50 rounded text-blue-600">
                                            <FileText className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold leading-none">{doc.documentType.replace(/_/g, ' ')}</p>
                                            <p className="text-[10px] text-muted-foreground mt-1">Uploaded {format(new Date(doc.uploadedAt), 'MMM dd')}</p>
                                        </div>
                                    </div>
                                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-blue-600" />
                                </a>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}

function DetailItem({ label, value, icon, className }: { label: string, value: string, icon?: React.ReactNode, className?: string }) {
    return (
        <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
            <div className={`flex items-center gap-2 text-sm font-semibold ${className}`}>
                {icon && <span className="text-muted-foreground">{icon}</span>}
                {value || "---"}
            </div>
        </div>
    )
}

export default LicenseDetailPage