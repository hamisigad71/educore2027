import React, { useState, useEffect, useRef } from "react";
import { PageHeader } from "@/components/layout";
import { getTeacherProfile, getTeacherStudents, bulkRecordExamResults, TeacherProfile, StudentItem } from "@/lib/api";
import { parsePdfMarks, ParsedMarksResult } from "@/lib/pdfMarksParser";
import { 
  downloadClassBroadsheetTemplate, 
  parseAcademicCsv, 
  BroadsheetStudentRow 
} from "@/lib/academicBroadsheet";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { 
  Upload, FileText, CheckCircle2, AlertTriangle, 
  Loader2, Download, Table as TableIcon, Sparkles, RefreshCw
} from "lucide-react";
import { cn } from "@/lib/utils";

type MatchStatus = "matched" | "unmatched";

interface MatchedStudent extends BroadsheetStudentRow {
  dbId?: string;
  status: MatchStatus;
}

export default function HSTeacherUploadMarks() {
  const [profile, setProfile] = useState<TeacherProfile | null>(null);
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [klass, setKlass] = useState<string>("");
  const [exam, setExam] = useState("Term 3 End of Term Exam");
  const [isLoaded, setIsLoaded] = useState(false);
  const { toast } = useToast();

  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const [activeHeaders, setActiveHeaders] = useState<string[]>([]);
  const [matchedStudents, setMatchedStudents] = useState<MatchedStudent[]>([]);
  const [fileName, setFileName] = useState<string>("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const p = await getTeacherProfile();
        if (p) {
          setProfile(p);
          if (p.classes.length > 0) {
            setKlass(p.classes[0]);
            const stds = await getTeacherStudents(p.classes);
            setStudents(stds);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoaded(true);
      }
    }
    loadData();
  }, []);

  const myStudents = students.filter((s) => s.className === klass);

  const matchParsedStudents = (parsedList: BroadsheetStudentRow[]): MatchedStudent[] => {
    return parsedList.map(parsed => {
      // 1. Try matching by Admission Number first
      const parsedAdm = parsed.admissionNumber.toLowerCase().replace(/[^a-z0-9]/g, "");
      let match = myStudents.find(s => 
        s.admission_number && s.admission_number.toLowerCase().replace(/[^a-z0-9]/g, "") === parsedAdm
      );

      // 2. Fall back to name matching
      if (!match) {
        const parsedName = parsed.studentName.toLowerCase().replace(/['"\.]/g, "");
        match = myStudents.find(s => s.name.toLowerCase().replace(/['"\.]/g, "") === parsedName);
      }

      // 3. Fall back to fuzzy name matching
      if (!match) {
        const parsedWords = parsed.studentName.toLowerCase().split(/\s+/).filter(Boolean);
        match = myStudents.find(s => {
          const dbName = s.name.toLowerCase();
          return parsedWords.every(w => dbName.includes(w));
        });
      }

      return {
        ...parsed,
        dbId: match?.id,
        status: match ? ("matched" as const) : ("unmatched" as const)
      };
    });
  };

  const processFile = async (file: File) => {
    setIsParsing(true);
    setFileName(file.name);
    try {
      const isCsv = file.name.endsWith(".csv") || file.type.includes("csv") || file.type.includes("excel");
      
      if (isCsv) {
        const text = await file.text();
        const parsed = await parseAcademicCsv(text, true);
        setActiveHeaders(parsed.headers);
        const matched = matchParsedStudents(parsed.students);
        setMatchedStudents(matched);
        toast({
          title: "Broadsheet Processed",
          description: `Extracted ${parsed.students.length} students across ${parsed.headers.length} subjects.`
        });
      } else if (file.type === "application/pdf") {
        const result: ParsedMarksResult = await parsePdfMarks(file);
        setActiveHeaders(result.headers);
        
        // Convert to Broadsheet format
        const converted: BroadsheetStudentRow[] = result.students.map((s, idx) => ({
          admissionNumber: `ADM-${idx + 1}`,
          studentName: s.studentName,
          className: klass,
          subjects: s.subjects
        }));

        const matched = matchParsedStudents(converted);
        setMatchedStudents(matched);
        
        if (result.warnings.length > 0) {
          toast({ title: "PDF Processed with Warnings", description: result.warnings[0] });
        } else {
          toast({ title: "PDF Parsed Successfully", description: `Found ${result.students.length} student records.` });
        }
      } else {
        toast({ title: "Unsupported File", description: "Please upload a CSV or PDF file.", variant: "destructive" });
      }
    } catch (err: any) {
      toast({ title: "Parsing Failed", description: err.message || "Could not read file.", variant: "destructive" });
    } finally {
      setIsParsing(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const clearUpload = () => {
    setMatchedStudents([]);
    setActiveHeaders([]);
    setFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDownloadTemplateClick = () => {
    const classRoster = myStudents.map(s => ({
      admission_number: s.admission_number,
      name: s.name
    }));
    // If teacher is NOT class teacher and has specific subjects, only include their subjects
    const specificSubjects = !profile?.isClassTeacher && profile?.subjects && profile.subjects.length > 0
      ? profile.subjects
      : undefined;

    downloadClassBroadsheetTemplate(klass || "Form 3 West", exam, classRoster, true, specificSubjects);
    toast({
      title: "Template Downloaded",
      description: specificSubjects 
        ? `Broadsheet for ${klass} with your subjects: ${specificSubjects.join(", ")}.`
        : `Broadsheet for ${klass} pre-filled with ${classRoster.length} students.`
    });
  };

  const handlePublishMarks = async () => {
    const validMatches = matchedStudents.filter(m => m.status === "matched" && m.dbId);
    if (validMatches.length === 0) {
      toast({
        title: "No Matched Students",
        description: "Cannot publish marks. Please ensure student names/admission numbers match the class roster.",
        variant: "destructive"
      });
      return;
    }

    setIsSaving(true);
    try {
      const payload = validMatches.map(m => {
        // Ensure numeric map
        const numericSubjects: Record<string, number> = {};
        Object.entries(m.subjects).forEach(([subj, score]) => {
          const num = typeof score === "number" ? score : parseFloat(String(score));
          if (!isNaN(num)) numericSubjects[subj] = num;
        });

        return {
          id: m.dbId!,
          name: m.studentName,
          subjects: numericSubjects
        };
      });

      const res = await bulkRecordExamResults(exam, payload);
      
      if (res.success) {
        toast({
          title: "🎉 Marks Published to Portals!",
          description: `Successfully published report card marks for ${validMatches.length} students in ${klass}.`
        });
        clearUpload();
      } else {
        toast({
          title: "Partial Publication",
          description: `Uploaded with ${res.errors.length} notices. Check browser console.`,
          variant: "destructive"
        });
        console.error(res.errors);
      }
    } catch (err: any) {
      toast({ title: "Publish Failed", description: err.message || "Server error saving marks.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  if (!isLoaded || !profile) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="animate-spin text-sky-500" size={32} />
      </div>
    );
  }

  const matchedCount = matchedStudents.filter(m => m.status === "matched").length;

  return (
    <>
      <PageHeader
        title="Upload Academic Marks"
        subtitle="High School Assessment & KCSE Broadsheet"
        badge={{ label: profile.subject || "Academic Department", variant: "warning" }}
      />

      {/* Class Selector & Exam Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card size="sm">
          <CardContent className="space-y-2">
            <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Select Class
            </Label>
            <div className="flex flex-wrap gap-2">
              {profile.classes.map(c => (
                <Button
                  key={c}
                  type="button"
                  size="sm"
                  variant={klass === c ? "default" : "outline"}
                  onClick={() => {
                    setKlass(c);
                    clearUpload();
                  }}
                  className="text-xs font-bold"
                >
                  {c}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card size="sm">
          <CardContent className="space-y-2">
            <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Exam / Term Evaluation
            </Label>
            <Input
              value={exam}
              onChange={(e) => setExam(e.target.value)}
              className="h-10 font-semibold text-sm"
            />
          </CardContent>
        </Card>

        <Card size="sm" className="bg-sky-50/70 border-sky-200 ring-sky-200/70">
          <CardContent className="flex flex-col justify-between h-full gap-2">
            <div>
              <p className="text-xs font-bold text-sky-900 uppercase tracking-wider">Class Broadsheet</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Download pre-filled Excel/CSV with your {myStudents.length} enrolled students.
              </p>
            </div>
            <Button
              onClick={handleDownloadTemplateClick}
              variant="outline"
              size="sm"
              className="bg-background text-sky-700 border-sky-200 hover:bg-sky-50 text-xs font-bold"
            >
              <Download size={14} /> Download {klass} Template
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Upload Zone or Data Table */}
      {matchedStudents.length === 0 ? (
        <label
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-3xl cursor-pointer transition-all min-h-[35vh] bg-white",
            isDragging ? "border-sky-500 bg-sky-50/50" : "border-slate-200 hover:border-sky-400 hover:bg-slate-50/50",
            isParsing && "opacity-50 pointer-events-none"
          )}
        >
          <input 
            type="file" 
            className="hidden" 
            accept=".csv,.pdf,text/csv,application/pdf" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
          />
          {isParsing ? (
            <>
              <Loader2 className="animate-spin text-sky-600 mb-4" size={44} />
              <p className="text-base font-bold text-slate-800">Processing Academic Broadsheet...</p>
              <p className="text-xs text-slate-500 mt-1">Analyzing columns, calculating KCSE points and verifying students</p>
            </>
          ) : (
            <>
              <div className="h-16 w-16 bg-sky-50 rounded-2xl flex items-center justify-center mb-4 shadow-sm border border-sky-100">
                <FileText size={28} className="text-sky-600" />
              </div>
              <p className="text-lg font-bold text-[#0A2540] mb-1">
                Upload Class Broadsheet (CSV or PDF)
              </p>
              <p className="text-xs text-slate-500 font-medium max-w-md text-center">
                Drag and drop your filled marks file, or click to browse. The system automatically matches student admission numbers, calculates KCSE points, and prepares results for publishing.
              </p>
              
              <div className="mt-6 flex items-center gap-2 text-xs font-bold text-sky-700 bg-sky-50 px-4 py-2 rounded-xl border border-sky-100 hover:bg-sky-100 transition-colors">
                <Upload size={14} /> Browse from Computer
              </div>
            </>
          )}
        </label>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
             <div>
               <div className="flex items-center gap-2">
                 <CheckCircle2 className="text-emerald-500" size={18} />
                 <h3 className="text-base font-bold text-slate-900">
                   Academic Broadsheet Preview ({fileName})
                 </h3>
               </div>
               <p className="text-xs text-slate-500 mt-0.5">
                 Matched <span className="font-bold text-emerald-600">{matchedCount}</span> of {matchedStudents.length} students to {klass} roster.
               </p>
             </div>
             
             <div className="flex items-center gap-2 w-full sm:w-auto">
               <Button 
                 variant="outline" 
                 size="sm"
                 onClick={clearUpload} 
                 disabled={isSaving}
                 className="text-xs font-semibold"
               >
                 <RefreshCw size={13} className="mr-1.5" /> Replace File
               </Button>
               
               <Button 
                 size="sm"
                 onClick={handlePublishMarks} 
                 disabled={isSaving || matchedCount === 0} 
                 className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm active:scale-[0.98]"
               >
                 {isSaving ? (
                   <>
                     <Loader2 className="animate-spin mr-1.5" size={14} /> Publishing...
                   </>
                 ) : (
                   <>
                     <Sparkles className="mr-1.5" size={14} /> Publish Marks to Portals ({matchedCount})
                   </>
                 )}
               </Button>
             </div>
          </div>

          <Card className="py-0">
            <div className="max-h-[55vh] overflow-y-auto">
              <Table className="text-xs">
                <TableHeader className="bg-muted/50 sticky top-0">
                  <TableRow>
                    <TableHead className="px-4 text-[10px] uppercase tracking-wider font-bold">Status</TableHead>
                    <TableHead className="px-4 text-[10px] uppercase tracking-wider font-bold">Adm No.</TableHead>
                    <TableHead className="px-4 text-[10px] uppercase tracking-wider font-bold">Student Name</TableHead>
                    {activeHeaders.map(h => (
                      <TableHead key={h} className="px-3 text-center text-[10px] uppercase tracking-wider font-bold">{h}</TableHead>
                    ))}
                    <TableHead className="px-4 text-center text-[10px] uppercase tracking-wider font-bold bg-muted/60">Mean</TableHead>
                    <TableHead className="px-4 text-center text-[10px] uppercase tracking-wider font-bold bg-muted/60">KCSE Grade</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {matchedStudents.map((m, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="px-4 py-2.5">
                        {m.status === "matched" ? (
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
                            <CheckCircle2 size={11} /> Matched
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-[10px]" title="No enrolled student found in this class">
                            <AlertTriangle size={11} /> Unlinked
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="px-4 py-2.5 font-mono text-muted-foreground font-semibold">
                        {m.admissionNumber}
                      </TableCell>
                      <TableCell className="px-4 py-2.5 font-semibold text-foreground">
                        {m.studentName}
                      </TableCell>
                      {activeHeaders.map(h => {
                        const val = m.subjects[h];
                        return (
                          <TableCell key={h} className="px-3 py-2.5 text-center font-medium text-muted-foreground">
                            {val !== undefined ? String(val) : "-"}
                          </TableCell>
                        );
                      })}
                      <TableCell className="px-4 py-2.5 text-center font-bold text-foreground bg-muted/30">
                        {m.meanScore !== undefined ? `${m.meanScore}%` : "-"}
                      </TableCell>
                      <TableCell className="px-4 py-2.5 text-center bg-muted/30">
                        {m.kcseGrade ? (
                          <Badge variant="outline" className={cn(
                            "font-bold text-[10px] px-2 py-0.5",
                            m.kcseGrade.startsWith("A") ? "bg-emerald-50 text-emerald-700 border-emerald-300" :
                            m.kcseGrade.startsWith("B") ? "bg-sky-50 text-sky-700 border-sky-300" :
                            m.kcseGrade.startsWith("C") ? "bg-amber-50 text-amber-700 border-amber-300" :
                            "bg-rose-50 text-rose-700 border-rose-300"
                          )}>
                            {m.kcseGrade} ({m.kcsePoints} pts)
                          </Badge>
                        ) : "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      )}
      
      <Toaster />
    </>
  );
}
