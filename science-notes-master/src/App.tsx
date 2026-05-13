import { useState, useEffect, useRef } from "react";
import { 
  FileUp, 
  Search, 
  Download, 
  FileText, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  ArrowRight,
  Eye
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn, formatDate, formatFileSize } from "./lib/utils";

import { Logo } from "./components/Logo";

interface Note {
  id: string;
  name: string;
  subject: string;
  grade: string;
  noteType: string;
  size: number;
  uploadedAt: string;
  url: string;
}

const SUBJECTS = [
  { id: 'physics', label: 'Physics', icon: '🧲', color: 'bg-[#FF4081] text-white border-black' },
  { id: 'chemistry', label: 'Chemistry', icon: '🧪', color: 'bg-[#76FF03] text-black border-black' },
  { id: 'math', label: 'Math', icon: '⚛️', color: 'bg-[#00CBD6] text-white border-black' }
];

const GRADES = [
  { id: '11th', label: 'Class 11th' },
  { id: '12th', label: 'Class 12th' }
];

const NOTE_TYPES = [
  { id: 'notes', label: 'Notes', icon: '📝' },
  { id: 'pyq', label: 'PYQ', icon: '📜' },
  { id: 'mindmaps', label: 'Mindmaps', icon: '🧠' },
  { id: 'shortnotes', label: 'Short Notes', icon: '⚡' }
];

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<string>('11th');
  const [selectedNoteType, setSelectedNoteType] = useState<string>('notes');
  const [activeTab, setActiveTab] = useState<string>("all");
  const [activeGradeTab, setActiveGradeTab] = useState<string>("11th");
  const [activeTypeTab, setActiveTypeTab] = useState<string>("all");
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminKey, setAdminKey] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchNotes();
    // Check if admin is saved in session
    if (sessionStorage.getItem("is_sci_admin") === "true") {
      setIsAdmin(true);
    }
  }, []);

  const handleAdminAuth = () => {
    const secret = (import.meta as any).env.VITE_ADMIN_SECRET || "akshat88s";
    if (adminKey === secret) {
      setIsAdmin(true);
      setShowAdminLogin(false);
      sessionStorage.setItem("is_sci_admin", "true");
      setAdminKey("");
    } else {
      alert("Invalid Clearance Code! 🚨");
    }
  };

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/notes");
      const data = await res.json();
      if (Array.isArray(data)) {
        setNotes(data);
      }
    } catch (error) {
      console.error("Failed to fetch notes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (file: File) => {
    if (!file) return;
    if (!selectedSubject) {
      setUploadStatus({ type: 'error', message: "Whoops! Pick a subject first! 🧪" });
      return;
    }
    if (file.type !== "application/pdf") {
      setUploadStatus({ type: 'error', message: "Only PDFs please! 📄" });
      return;
    }

    setUploading(true);
    setUploadStatus(null);

    const formData = new FormData();
    formData.append("note", file);
    formData.append("subject", selectedSubject);
    formData.append("grade", selectedGrade);
    formData.append("noteType", selectedNoteType);

    const secret = (import.meta as any).env.VITE_ADMIN_SECRET || "akshat88s";

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        headers: {
          'x-admin-secret': secret
        }
      });

      if (res.ok) {
        setUploadStatus({ type: 'success', message: "ZAP! File archived! ✨" });
        fetchNotes();
      } else {
        const err = await res.json();
        setUploadStatus({ type: 'error', message: err.error || "Mission failed! 🚀" });
      }
    } catch (error) {
      setUploadStatus({ type: 'error', message: "Computer says no. Try again! 💾" });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setTimeout(() => setUploadStatus(null), 5000);
    }
  };

  const handleDelete = async (filename: string) => {
    if (deletingId !== filename) {
      setDeletingId(filename);
      setTimeout(() => setDeletingId(null), 3000); // Reset after 3 seconds
      return;
    }

    const secret = (import.meta as any).env.VITE_ADMIN_SECRET || "akshat88s";

    try {
      const res = await fetch(`/api/notes/${encodeURIComponent(filename)}`, {
        method: "DELETE",
        headers: {
          'x-admin-secret': secret
        }
      });

      if (res.ok) {
        setUploadStatus({ type: 'success', message: "Data terminated! 🔋" });
        fetchNotes();
      } else {
        const err = await res.json();
        setUploadStatus({ type: 'error', message: err.error || "Decontamination failed!" });
      }
    } catch (error) {
      setUploadStatus({ type: 'error', message: "Quantum error. Try again!" });
    }
    setTimeout(() => setUploadStatus(null), 3000);
  };

  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.name.toLowerCase().includes(search.toLowerCase());
    const matchesSubjectTab = activeTab === "all" || note.subject === activeTab;
    const matchesGradeTab = note.grade === activeGradeTab;
    const matchesTypeTab = activeTypeTab === "all" || note.noteType === activeTypeTab;
    return matchesSearch && matchesSubjectTab && matchesGradeTab && matchesTypeTab;
  });

  return (
    <div className="min-h-screen flex flex-col font-sans overflow-x-hidden">
      {/* Doodle Decorations */}
      <div className="fixed inset-0 pointer-events-none opacity-10 flex flex-wrap gap-20 p-20 justify-around invert overflow-hidden">
        <Logo className="w-32 rotate-12" />
        <FileText size={100} className="rotate-12" />
        <FileUp size={80} className="-rotate-12" />
        <Search size={120} className="rotate-45" />
        <Download size={90} className="-rotate-[15deg]" />
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-50 bg-[#3D2B56]/80 backdrop-blur-xl border-b-4 border-black py-4 px-6 min-h-[80px] flex items-center">
        <div className="max-w-[1200px] mx-auto w-full flex flex-col lg:flex-row items-center justify-between gap-6 py-2">
          <div className="flex items-center gap-3 shrink-0">
            <Logo className="w-12 h-12" />
            <h1 className="text-3xl font-bold tracking-tight text-white font-doodle drop-shadow-[2px_2px_0px_#000]">Science Notes</h1>
          </div>
          
          {/* Top Search Button & Bar */}
          <div className="flex w-full max-w-md gap-2">
            <div className="relative group flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-primary group-focus-within:text-accent-pink transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Search the lab..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-white text-dark border-4 border-black rounded-2xl focus:outline-none transition-all text-sm font-bold shadow-[4px_4px_0px_rgba(0,0,0,0.2)]"
              />
            </div>
            <button className="bg-primary px-4 border-4 border-black rounded-2xl shadow-[4px_4px_0px_#000] text-white hover:scale-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center">
              <Search size={20} strokeWidth={3} />
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-6 text-sm font-doodle text-white/80 shrink-0">
            <a href="#" className="hover:text-primary transition-all hover:scale-110">EXPLORE</a>
            <a href="#" className="hover:text-accent-pink transition-all hover:scale-110">LABS</a>
            {isAdmin && (
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="bg-accent-pink text-white border-2 border-black px-6 py-2 rounded-2xl text-xs font-bold hover:scale-105 transition-all shadow-[4px_4px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                DROP NOTES!
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1100px] mx-auto w-full p-6 md:p-12 z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-12 items-start">
          
          {/* Sidebar Area */}
          <div className="space-y-10 lg:sticky lg:top-[120px]">
            <section className="space-y-6">
              <div className="space-y-2 text-center lg:text-left">
                <span className="text-xs font-doodle uppercase tracking-[0.2em] text-accent-green drop-shadow-[1px_1px_0px_#000]">Research Archives</span>
                <h2 className="text-4xl font-doodle font-bold leading-tight text-white drop-shadow-[3px_3px_0px_#000]">The Super Lab! 🧪</h2>
              </div>
              
              {isAdmin ? (
                <div className="bg-white p-8 rounded-[3rem] border-4 border-black shadow-[10px_10px_0px_rgba(0,0,0,0.3)] space-y-6">
                  {/* Grade Selection for Upload */}
                  <div className="space-y-3">
                    <label className="text-xs font-doodle font-bold uppercase tracking-widest text-dark/40">Select Class Level</label>
                    <div className="grid grid-cols-2 gap-3">
                      {GRADES.map(grade => (
                        <button
                          key={grade.id}
                          onClick={() => setSelectedGrade(grade.id)}
                          className={cn(
                            "py-3 rounded-2xl border-2 font-doodle font-bold text-sm transition-all",
                            selectedGrade === grade.id 
                              ? "bg-accent-pink text-white border-black shadow-[4px_4px_0px_#000] scale-[1.05]" 
                              : "bg-slate-100 border-slate-200 text-slate-400 hover:border-black hover:text-black"
                          )}
                        >
                          {grade.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Subject Selection for Upload */}
                  <div className="space-y-3">
                    <label className="text-xs font-doodle font-bold uppercase tracking-widest text-dark/40">Pick a Topic!</label>
                    <div className="grid grid-cols-3 gap-3">
                      {SUBJECTS.map(sub => (
                        <button
                          key={sub.id}
                          onClick={() => setSelectedSubject(sub.id)}
                          className={cn(
                            "flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border-2 transition-all group",
                            selectedSubject === sub.id 
                              ? `${sub.color} shadow-[4px_4px_0px_#000] scale-[1.05]` 
                              : "bg-slate-100 border-slate-200 text-slate-400 hover:border-black hover:text-black"
                          )}
                        >
                          <span className="text-2xl group-hover:scale-125 transition-transform">{sub.icon}</span>
                          <span className="text-[9px] font-bold uppercase">{sub.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Note Type Selection for Upload */}
                  <div className="space-y-3">
                    <label className="text-xs font-doodle font-bold uppercase tracking-widest text-dark/40">Manuscript Type</label>
                    <div className="grid grid-cols-2 gap-2">
                      {NOTE_TYPES.map(type => (
                        <button
                          key={type.id}
                          onClick={() => setSelectedNoteType(type.id)}
                          className={cn(
                            "flex items-center gap-2 p-2.5 rounded-xl border-2 font-doodle font-bold text-[10px] transition-all",
                            selectedNoteType === type.id 
                              ? "bg-accent-green text-black border-black shadow-[3px_3px_0px_#000] scale-[1.02]" 
                              : "bg-slate-100 border-slate-200 text-slate-400 hover:border-black hover:text-black"
                          )}
                        >
                          <span>{type.icon}</span>
                          {type.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div 
                    onClick={() => selectedSubject && fileInputRef.current?.click()}
                    className={cn(
                      "border-4 border-dashed rounded-[2rem] p-8 text-center transition-all group relative overflow-hidden",
                      selectedSubject 
                        ? "border-primary bg-primary/5 cursor-pointer hover:bg-primary/10" 
                        : "border-slate-200 bg-slate-50 cursor-not-allowed opacity-40"
                    )}
                  >
                    <div className="text-5xl mb-3 grayscale group-hover:grayscale-0 transition-all opacity-40 group-hover:opacity-100 group-hover:rotate-12">📁</div>
                    <p className="font-doodle text-lg text-dark">
                      {selectedSubject ? `Zap ${selectedGrade} ${selectedNoteType} here!` : 'Pick subject first!'}
                    </p>
                  </div>
                  
                  <button 
                    disabled={!selectedSubject}
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                      "w-full py-4 rounded-2xl font-doodle font-bold text-lg transition-all border-2 border-black",
                      selectedSubject 
                        ? `${SUBJECTS.find(s=>s.id===selectedSubject)?.color} shadow-[5px_5px_0px_#000] hover:scale-[1.02] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none` 
                        : "bg-slate-300 text-white cursor-not-allowed"
                    )}
                  >
                    ARCHIVE IT!
                  </button>
                </div>
              ) : (
                <div className="bg-[#3D2B56]/40 p-10 rounded-[4rem] border-4 border-black border-dashed shadow-2xl space-y-8 text-center backdrop-blur-xl">
                  <div className="w-24 h-24 bg-primary/20 mx-auto rounded-full flex items-center justify-center border-4 border-black animate-pulse">
                    <CheckCircle2 size={48} className="text-accent-green" />
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-3xl font-doodle text-white">Lab is Active! ⚛️</h3>
                    <p className="text-white/60 font-doodle text-sm leading-relaxed px-4">
                      Explore our digital archives of science notes, mindmaps, and PYQs. Fresh data is archived daily by laboratory leads!
                    </p>
                  </div>
                  <div className="pt-4 border-t-2 border-white/5 flex flex-col gap-2">
                    <div className="flex justify-between items-center text-[10px] font-doodle text-accent-cyan px-2">
                      <span>STABILITY</span>
                      <span className="text-accent-green">99.9%</span>
                    </div>
                    <div className="w-full bg-black/40 h-2 rounded-full overflow-hidden border border-white/10">
                      <div className="bg-accent-green h-full w-[99.9%]" />
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Main Area */}
          <div className="space-y-10">
            {/* Class Grade Tabs at Top of Content */}
            <div className="flex justify-center gap-4">
              {GRADES.map(grade => (
                <button 
                  key={grade.id}
                  onClick={() => setActiveGradeTab(grade.id)}
                  className={cn(
                    "px-8 py-3 rounded-2xl font-doodle font-bold text-lg transition-all border-4 border-black shadow-[6px_6px_0px_rgba(0,0,0,0.3)]",
                    activeGradeTab === grade.id 
                      ? "bg-accent-pink text-white -translate-y-1" 
                      : "bg-white text-dark opacity-60 hover:opacity-100"
                  )}
                >
                  {grade.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b-4 border-black pb-6">
              <h2 className="text-4xl font-doodle font-bold tracking-tight text-white drop-shadow-[3px_3px_0px_#000]">Experimental Data 📊</h2>
              
              <div className="flex flex-col gap-4">
                {/* Subject Tabs */}
                <div className="flex bg-black/20 p-2 rounded-[2rem] border-2 border-black backdrop-blur-md">
                  <button 
                    onClick={() => setActiveTab("all")}
                    className={cn(
                      "px-6 py-2 rounded-full text-[11px] font-bold uppercase transition-all",
                      activeTab === "all" ? "bg-white text-dark shadow-[3px_3px_0px_#000]" : "text-white hover:text-primary"
                    )}
                  >
                    ALL TOPICS
                  </button>
                  {SUBJECTS.map(sub => (
                    <button 
                      key={sub.id}
                      onClick={() => setActiveTab(sub.id)}
                      className={cn(
                        "px-6 py-2 rounded-full text-[11px] font-bold uppercase transition-all flex items-center gap-2",
                        activeTab === sub.id ? "bg-white text-dark shadow-[3px_3px_0px_#000]" : "text-white hover:text-white/80"
                      )}
                    >
                      <span>{sub.icon}</span>
                      <span className="hidden sm:inline">{sub.label}</span>
                    </button>
                  ))}
                </div>

                {/* Note Type Tabs */}
                <div className="flex flex-wrap justify-end gap-2 px-2">
                  <button 
                    onClick={() => setActiveTypeTab("all")}
                    className={cn(
                      "px-4 py-1.5 rounded-xl text-[9px] font-bold uppercase transition-all border-2",
                      activeTypeTab === "all" ? "bg-accent-green border-black text-black shadow-[2px_2px_0px_#000]" : "bg-white/10 border-white/20 text-white"
                    )}
                  >
                    All Types
                  </button>
                  {NOTE_TYPES.map(type => (
                    <button 
                      key={type.id}
                      onClick={() => setActiveTypeTab(type.id)}
                      className={cn(
                        "px-4 py-1.5 rounded-xl text-[9px] font-bold uppercase transition-all border-2 flex items-center gap-1.5",
                        activeTypeTab === type.id ? "bg-accent-green border-black text-black shadow-[2px_2px_0px_#000]" : "bg-white/10 border-white/20 text-white"
                      )}
                    >
                      <span>{type.icon}</span>
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <AnimatePresence>
              {uploadStatus && (
                <motion.div 
                  initial={{ rotate: -5, scale: 0.5, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  className={cn(
                    "p-6 rounded-[2rem] flex items-center gap-4 overflow-hidden text-lg border-4 border-black font-doodle shadow-[8px_8px_0px_#000]",
                    uploadStatus.type === 'success' ? "bg-accent-green text-black" : "bg-accent-pink text-white"
                  )}
                >
                  {uploadStatus.type === 'success' ? <CheckCircle2 size={32} /> : <AlertCircle size={32} />}
                  <span className="font-bold">{uploadStatus.message}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <section className="space-y-6">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-24 gap-6">
                  <div className="w-20 h-20 border-8 border-white border-t-primary rounded-full animate-spin shadow-2xl" />
                  <p className="text-2xl font-doodle italic animate-pulse">Scanning the multiverse...</p>
                </div>
              ) : filteredNotes.length > 0 ? (
                <div className="grid grid-cols-1 gap-6">
                  {filteredNotes.map((note, index) => {
                    const subjectConfig = SUBJECTS.find(s => s.id === note.subject);
                    return (
                      <motion.div 
                        key={note.id}
                        initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        whileHover={{ scale: 1.02, rotate: index % 2 === 0 ? 1 : -1 }}
                        className="group bg-white border-4 border-black p-6 rounded-[2.5rem] shadow-[10px_10px_0px_rgba(0,0,0,0.3)] flex items-center justify-between relative overflow-hidden"
                      >
                        <div className="flex items-center gap-6 z-10">
                          <div className={cn(
                            "w-16 h-16 flex flex-col items-center justify-center rounded-[1.5rem] border-2 border-black shadow-[4px_4px_0px_#000] rotate-3 group-hover:rotate-0 transition-transform",
                            subjectConfig?.color || "bg-slate-200"
                          )}>
                            <span className="text-3xl">{subjectConfig?.icon || '📄'}</span>
                          </div>
                          <div className="space-y-1">
                            <h3 className="font-doodle font-bold text-2xl text-dark leading-tight group-hover:text-primary transition-colors cursor-pointer capitalize">
                              {note.name.toLowerCase().replace(/_/g, ' ')}
                            </h3>
                            <div className="flex items-center gap-4 text-xs text-dark/50 font-bold uppercase tracking-widest">
                              <span className="bg-primary/20 text-primary-dark px-2 rounded-lg">{note.grade}</span>
                              <span className="bg-slate-100 px-2 rounded-lg">{formatFileSize(note.size)}</span>
                              <span className="bg-slate-100 px-2 rounded-lg">{formatDate(note.uploadedAt)}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3 z-10">
                          {isAdmin && (
                            <button 
                              onClick={() => handleDelete(note.id)}
                              className={cn(
                                "w-14 h-14 border-4 border-black rounded-2xl flex items-center justify-center text-white transition-all shadow-[4px_4px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px]",
                                deletingId === note.id ? "bg-red-600 animate-pulse scale-110" : "bg-accent-pink hover:bg-black"
                              )}
                              title={deletingId === note.id ? "Click again to Confirm" : "Terminate Data"}
                            >
                              {deletingId === note.id ? <AlertCircle size={24} strokeWidth={3} /> : <Trash2 size={24} strokeWidth={3} />}
                            </button>
                          )}
                          
                          <a 
                            href={note.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-14 h-14 border-4 border-black rounded-2xl flex items-center justify-center text-white bg-accent-cyan hover:bg-black transition-all shadow-[4px_4px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px]"
                            title="View Note"
                          >
                            <Eye size={24} strokeWidth={3} />
                          </a>

                          <a 
                            href={note.url} 
                            download
                            rel="noopener noreferrer"
                            className="w-14 h-14 border-4 border-black rounded-2xl flex items-center justify-center text-white bg-primary hover:bg-black transition-all shadow-[4px_4px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px]"
                            title="Download Discovery"
                          >
                            <Download size={24} strokeWidth={3} />
                          </a>
                        </div>

                        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-slate-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700" />
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-24 bg-white/5 border-8 border-black border-dashed rounded-[5rem] space-y-8 backdrop-blur-sm">
                  <div className="w-32 h-32 bg-white/10 mx-auto flex items-center justify-center rounded-[3rem] border-4 border-black animate-bounce">
                    <Search size={64} className="text-white opacity-20" />
                  </div>
                  <div className="space-y-3 px-12">
                    <p className="text-4xl font-doodle text-white drop-shadow-[2px_2px_0px_#000]">Archive sector empty!</p>
                    <p className="text-white/60 text-lg max-w-sm mx-auto font-doodle">
                      The laboratory lead is synthesizing fresh data for {activeGradeTab} {activeTab === "all" ? 'science' : activeTab}. Stay tuned for new breakthroughs!
                    </p>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-black/40 border-t-8 border-black py-16 text-white text-center mt-20 backdrop-blur-md">
        <div className="max-w-[1100px] mx-auto px-10 flex flex-col items-center gap-8 font-doodle">
          <div className="flex flex-col items-center gap-2">
            <h2 className="text-3xl font-bold tracking-[0.1em] text-primary">SCIENCE NOTES LABS</h2>
            <p className="text-xs font-bold opacity-40 tracking-[0.4em]">POWERED BY QUANTUM BRAINPOWER</p>
          </div>
          <div className="flex flex-wrap justify-center gap-10 text-sm">
            <button 
              onClick={() => setShowAdminLogin(true)}
              className="hover:text-accent-pink hover:scale-110 transition-all"
            >
              TERMINAL
            </button>
            <a href="#" className="hover:text-accent-green hover:scale-110 transition-all">CITATIONS</a>
            <a href="#" className="hover:text-primary hover:scale-110 transition-all">REPORT BUG 🪲</a>
          </div>
          <p className="text-[10px] opacity-20 mt-8">© 2026 ARCHIVING THE MULTIVERSE • ALL RIGHTS RESERVED</p>
        </div>
      </footer>

      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef}
        onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
        accept=".pdf"
        className="hidden"
      />

      {/* Upload Progress Overlay */}
      <AnimatePresence>
        {uploading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-brand/40 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white p-8 rounded-3xl shadow-2xl max-w-md w-full text-center space-y-6"
            >
              <div className="relative w-20 h-20 mx-auto">
                <div className="absolute inset-0 border-4 border-surface rounded-full" />
                <motion.div 
                  className="absolute inset-0 border-4 border-brand rounded-full border-t-transparent animate-spin"
                  style={{ animationDuration: '0.8s' }}
                />
                <div className="absolute inset-0 flex items-center justify-center text-brand">
                  <FileUp size={32} />
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold tracking-tight">Uploading Note</h2>
                <p className="text-brand/50 text-sm">Please keep this window open while we process your study material...</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin Login Overlay */}
      <AnimatePresence>
        {showAdminLogin && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-md flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-white border-8 border-black p-10 rounded-[4rem] shadow-[20px_20px_0px_rgba(0,0,0,0.5)] max-w-md w-full text-center space-y-8 font-doodle"
            >
              <div className="space-y-2">
                <div className="w-20 h-20 bg-primary/10 rounded-3xl border-4 border-black flex items-center justify-center mx-auto text-4xl shadow-[6px_6px_0px_#000]">🔑</div>
                <h2 className="text-3xl font-bold text-dark">Clearance Required</h2>
                <p className="text-dark/40 text-sm uppercase tracking-widest font-bold">Authorized Personnel Only</p>
              </div>
              
              <div className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Enter Lab Secret..."
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAdminAuth()}
                  className="w-full px-6 py-4 bg-slate-100 border-4 border-black rounded-2xl focus:outline-none focus:bg-white transition-all text-center text-xl font-bold text-dark"
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setShowAdminLogin(false)}
                    className="py-4 border-4 border-black rounded-2xl font-bold hover:bg-slate-100 transition-all"
                  >
                    ABORT
                  </button>
                  <button 
                    onClick={handleAdminAuth}
                    className="py-4 bg-primary text-white border-4 border-black rounded-2xl font-bold shadow-[6px_6px_0px_#000] hover:scale-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
                  >
                    ACCESS
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
