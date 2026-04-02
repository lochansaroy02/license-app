"use client";

import { format } from "date-fns";
import {
    AlertCircle,
    ExternalLink,
    Loader2,
    Plus,
    Search,
    ShieldCheck,
    Users
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useLicenseStore } from "@/store/useLicenseStore";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

export default function LicenseDashboard() {
    const { licenses, fetchLicenses, isLoading } = useLicenseStore();
    const { user } = useAuthStore()
    useEffect(() => {
        fetchLicenses();
    }, [fetchLicenses]);

    useEffect(() => {
        console.log(user)
    }, [])

    // Calculate Stats
    const stats = useMemo(() => {
        const total = licenses.length;
        const active = licenses.filter((l) => l.status === "ACTIVE").length;
        const expired = licenses.filter((l) => l.status === "EXPIRED").length;

        return { total, active, expired };
    }, [licenses]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case "ACTIVE": return "bg-emerald-500/10 text-emerald-600 border-emerald-200";
            case "EXPIRED": return "bg-red-500/10 text-red-600 border-red-200";
            default: return "bg-slate-500/10 text-slate-600 border-slate-200";
        }
    };

    const router = useRouter()

    return (
        <div className="container py-8 space-y-8">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">License Management</h1>
                    <p className="text-muted-foreground">Manage and track all weapon licenses in the system.</p>
                </div>

                <Button onClick={() => {
                    router.push('/license')
                }} className="gap-2">
                    <Plus className="h-4 w-4" /> New License Entry
                </Button>

            </div>

            {/* Stats Overview */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card className="shadow-sm ">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">Total Licenses</CardTitle>
                        <Users className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.total}</div>
                        <p className="text-xs text-muted-foreground mt-1">Total registered entries</p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">Active Licenses</CardTitle>
                        <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-emerald-600">{stats.active}</div>
                        <p className="text-xs text-muted-foreground mt-1">Currently valid weapons</p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm glass-effect border border-neutral-900">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">Expired/Cancelled</CardTitle>
                        <AlertCircle className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-amber-600">{stats.expired}</div>
                        <p className="text-xs text-muted-foreground mt-1">Requires immediate renewal</p>
                    </CardContent>
                </Card>
            </div>

            {/* Main Table Section */}
            <Card className="shadow-sm">
                <CardHeader className="border-b bg-slate-50/50">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-lg">License Records</CardTitle>
                            {/* <CardDescription>A complete list of weapon holders and their status.</CardDescription> */}
                        </div>
                        <div className="relative w-64">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search license or name..." className="pl-8" />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader className="bg-slate-50/50">
                            <TableRow>
                                <TableHead className="w-[200px]">Holder Name</TableHead>
                                <TableHead>License No.</TableHead>
                                <TableHead>Weapon Type</TableHead>
                                <TableHead>Validity Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                                    </TableCell>
                                </TableRow>
                            ) : licenses.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                        No licenses found. Create your first entry.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                licenses.map((license) => (
                                    <TableRow key={license.id} className="group">
                                        <TableCell className="font-medium">
                                            <div className="flex flex-col">
                                                <span>{license.holderName}</span>
                                                <span className="text-xs text-muted-foreground font-normal">{license.mobileNumber}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-mono text-xs uppercase">{license.licenseNumber}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="font-normal capitalize">
                                                {license.weaponType || "N/A"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {license.validityDate ? format(new Date(license.validityDate), "dd MMM yyyy") : "N/A"}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className={cn("font-semibold", getStatusColor(license.status))}>
                                                {license.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm" asChild>
                                                <Link href={`/license/${license.id}`}>
                                                    <ExternalLink className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}