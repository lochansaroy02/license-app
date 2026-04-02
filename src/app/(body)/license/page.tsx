"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useLicenseStore } from "@/store/useLicenseStore";
import { uploadToImageKit } from "@/utils/imagekit";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { CalendarIcon, FileText, Loader2, Plus, ShieldCheck, Trash2, User, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/store/authStore";
interface StagedDocument {
    file: File;
    documentType: string;
    preview: string;
}
export default function CreateLicensePage() {
    const router = useRouter();
    const { createLicense, isLoading } = useLicenseStore();
    const { user } = useAuthStore()
    // State for multiple documents
    const [stagedDocs, setStagedDocs] = useState<StagedDocument[]>([]);
    const [currentDocType, setCurrentDocType] = useState<string>("");
    const [isUploading, setIsUploading] = useState(false);

    const documentRef = useRef<HTMLInputElement | null>(null);

    const form = useForm({
        defaultValues: {
            holderName: "",
            fatherName: "",
            dob: undefined,
            mobileNumber: "",
            address: "",
            licenseNumber: "",
            licenseType: "",
            weaponType: "",
            weaponSerialNo: "",
            issueDate: undefined,
            validityDate: undefined,
            policeStationName: "",
            beatArea: "",
            verificationOfficer: "",

        },
    });

    // 1. Add document to the local list (Pre-upload)
    const addDocumentToList = () => {
        const file = documentRef.current?.files?.[0];

        if (!file) return toast.error("Please select a file first");
        if (!currentDocType) return toast.error("Please select a document type");

        const newDoc: StagedDocument = {
            file,
            documentType: currentDocType,
            preview: URL.createObjectURL(file),
        };

        setStagedDocs((prev) => [...prev, newDoc]);

        // Reset local selection fields
        if (documentRef.current) documentRef.current.value = "";
        setCurrentDocType("");
    };

    // 2. Remove document from the local list
    const removeDoc = (index: number) => {
        setStagedDocs((prev) => {
            const updated = [...prev];
            URL.revokeObjectURL(updated[index].preview); // Clean up memory
            updated.splice(index, 1);
            return updated;
        });
    };

    // 3. Handle Final Submission
    async function onSubmit(values: any) {
        if (stagedDocs.length === 0) {
            return toast.error("Please add at least one document (ID proof, etc.)");
        }

        try {
            setIsUploading(true);

            // Upload all files to ImageKit in parallel
            const uploadedDocuments = await Promise.all(
                stagedDocs.map(async (doc) => {
                    const url = await uploadToImageKit(doc.file, "license-docs");
                    if (!url) throw new Error(`Failed to upload ${doc.documentType}`);
                    return {
                        fileUrl: url,
                        documentType: doc.documentType, // Ensure this matches your Prisma Enum
                    };
                })
            );

            // Send to your API via the store
            const res = await createLicense({
                ...values,
                stationId: user?.id,
                documents: uploadedDocuments,
            });

            if (res) {
                toast.success("License created successfully!");
                form.reset();
                setStagedDocs([]);
                router.push("/dashboard"); // or wherever you want
            }
        } catch (error: any) {
            toast.error(error.message || "Something went wrong");
        } finally {
            setIsUploading(false);
        }
    }

    return (
        <div className="max-w-5xl ">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">New License Entry</h1>
                    <p className="text-muted-foreground">Register a new weapon license into the digital malkhana system.</p>
                </div>
                <ShieldCheck className="h-12 w-12 text-primary opacity-20" />
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                        {/* Section 1: Personal Details */}
                        <Card className="shadow-sm">
                            <CardHeader className="bg-slate-50/50 border-b">
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <User className="h-5 w-5 text-blue-500" />
                                    Personal Information
                                </CardTitle>
                                <CardDescription>Details of the license holder.</CardDescription>
                            </CardHeader>
                            <CardContent className="mt-6 space-y-4">
                                <FormField
                                    control={form.control}
                                    name="holderName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Full Name</FormLabel>
                                            <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="fatherName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Father's Name</FormLabel>
                                            <FormControl><Input placeholder="Richard Doe" {...field} /></FormControl>
                                        </FormItem>
                                    )}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="dob"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-col">
                                                <FormLabel>Date of Birth</FormLabel>
                                                <Popover>
                                                    <PopoverTrigger asChild>
                                                        <FormControl>
                                                            <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                            </Button>
                                                        </FormControl>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-auto p-0" align="start">
                                                        <Calendar  captionLayout="dropdown" mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date > new Date()} initialFocus />
                                                    </PopoverContent>
                                                </Popover>
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="mobileNumber"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Mobile Number</FormLabel>
                                                <FormControl><Input placeholder="+91..." {...field} /></FormControl>
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <FormField
                                    control={form.control}
                                    name="address"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Permanent Address</FormLabel>
                                            <FormControl><Input placeholder="House No, Street, City..." {...field} /></FormControl>
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>

                        {/* Section 2: License Details */}
                        <Card className="shadow-sm">
                            <CardHeader className="bg-slate-50/50 border-b">
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <FileText className="h-5 w-5 text-emerald-500" />
                                    License & Weapon Details
                                </CardTitle>
                                <CardDescription>Technical and validity details.</CardDescription>
                            </CardHeader>
                            <CardContent className="mt-6 space-y-4">
                                <FormField
                                    control={form.control}
                                    name="licenseNumber"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>License Number</FormLabel>
                                            <FormControl><Input className="font-mono uppercase" placeholder="LIC-XXXX-XXXX" {...field} /></FormControl>
                                        </FormItem>
                                    )}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="weaponType"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Weapon Type</FormLabel>
                                                <FormControl><Input placeholder="e.g. Pistol" {...field} /></FormControl>
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="weaponSerialNo"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Weapon Serial No.</FormLabel>
                                                <FormControl><Input className="font-mono" placeholder="WPN-123" {...field} /></FormControl>
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="issueDate"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-col">
                                                <FormLabel>Issue Date</FormLabel>
                                                <Popover>
                                                    <PopoverTrigger asChild>
                                                        <FormControl>
                                                            <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                            </Button>
                                                        </FormControl>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-auto p-0" align="start">
                                                        <Calendar captionLayout="dropdown" mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date > new Date()}  />
                                                    </PopoverContent>
                                                </Popover>
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="validityDate"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-col">
                                                <FormLabel>Validity Date</FormLabel>
                                                <Popover>
                                                    <PopoverTrigger asChild>
                                                        <FormControl>
                                                            <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                            </Button>
                                                        </FormControl>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-auto p-0" align="start">
                                                        <Calendar captionLayout="dropdown" mode="single" selected={field.value} onSelect={field.onChange}   />
                                                    </PopoverContent>
                                                </Popover>
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <div className="">
                                    <div className="grid grid-cols-2 gap-4">

                                        <FormField
                                            control={form.control}
                                            name="policeStationName"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Police Station Name</FormLabel>
                                                    <FormControl><Input placeholder="e.g. Police Station Name" {...field} /></FormControl>
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="beatArea"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Beat Area</FormLabel>
                                                    <FormControl><Input placeholder="e.g. Beat Area" {...field} /></FormControl>
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="verificationOfficer"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Verification Officer</FormLabel>
                                                    <FormControl><Input placeholder="e.g. Verification Officer" {...field} /></FormControl>
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="md:col-span-2">
                            <CardHeader className="bg-slate-50/50 border-b">
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <FileText className="h-5 w-5 text-orange-500" />
                                    Required Documents
                                </CardTitle>
                                <CardDescription>Upload ID proof, address proof, and license copies.</CardDescription>
                            </CardHeader>

                            <CardContent className="mt-6 space-y-6">
                                <div className="flex flex-col md:flex-row gap-4 items-end bg-slate-50 p-4 rounded-lg border border-dashed">
                                    <div className="flex-1 space-y-2">
                                        <Label>Document Type</Label>
                                        <Select value={currentDocType} onValueChange={setCurrentDocType}>
                                            <SelectTrigger className="bg-white">
                                                <SelectValue placeholder="Select type" />
                                            </SelectTrigger>
                                            <SelectContent>






                                                {/* Ensure these values match your Prisma DocumentType Enum */}
                                                <SelectItem value="ID_PROOF">Id proof</SelectItem>
                                                <SelectItem value="LICENSE_COPY">License Copy</SelectItem>
                                                <SelectItem value="WEAPON_PHOTO">Wepon Photo</SelectItem>
                                                <SelectItem value="PERSON_PHOTO">Person Photo</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="flex-1 space-y-2">
                                        <Label>File</Label>
                                        <Input
                                            ref={documentRef}
                                            type="file"
                                            accept="image/*,application/pdf"
                                            className="bg-white"
                                        />
                                    </div>

                                    <Button type="button" variant="outline" onClick={addDocumentToList}>
                                        <Plus className="mr-2 h-4 w-4" /> Add to List
                                    </Button>
                                </div>

                                {/* List of Staged Documents */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                                    {stagedDocs.map((doc, index) => (
                                        <div key={index} className="relative group border rounded-md p-2 flex items-center gap-3 bg-white">
                                            <div className="h-12 w-12 bg-slate-100 rounded flex items-center justify-center overflow-hidden">
                                                {doc.file.type === 'application/pdf' ? (
                                                    <FileText className="text-red-500" />
                                                ) : (
                                                    <img src={doc.preview} alt="Preview" className="object-cover h-full w-full" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-bold truncate">{doc.documentType}</p>
                                                <p className="text-[10px] text-muted-foreground truncate">{doc.file.name}</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeDoc(index)}
                                                className="text-muted-foreground hover:text-red-500 transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="flex items-center justify-end gap-4 border-t pt-6">
                        <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
                        <Button type="submit" className="px-8" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save License Entry
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    );
}