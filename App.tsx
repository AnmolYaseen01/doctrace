
import React, { useState } from 'react';
import { parseDocxMetadata } from './utils/docxParser';
import { analyzeDocumentForensics, compareDocuments } from './services/geminiService';
import { DocAnalysisResult, ForensicLogEntry, ActivityPoint, ComparisonResult } from './types';
import ForensicDashboard from './components/ForensicDashboard';
import ComparisonView from './components/ComparisonView';
import { FileSearch, Shield, History, Activity, Info, UploadCloud, Loader2, Fingerprint, Copy, FilePlus, ArrowRightLeft } from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<'single' | 'compare'>('single');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<DocAnalysisResult | null>(null);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.docx')) {
      setError('Oops! We can only read standard Word documents (.docx files).');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const metadata = await parseDocxMetadata(file);
      const textSnippet = metadata.textSnippet || "";
      const { insights, lifecycle } = await analyzeDocumentForensics(metadata, textSnippet);
      
      const logs: ForensicLogEntry[] = [
        { timestamp: new Date().toISOString(), event: 'Opening the file', source: 'System', type: 'verified' },
        { timestamp: new Date().toISOString(), event: 'Looking at hidden details', source: 'Core Details', type: 'verified' },
        { timestamp: metadata.created || 'N/A', event: 'File first created', source: 'Creation Date', type: 'verified' },
        { timestamp: metadata.modified || 'N/A', event: 'File last saved', source: 'Modified Date', type: 'verified' },
      ];

      const timeline: ActivityPoint[] = generateTimeline(metadata);

      setResult({ metadata, insights, timeline, lifecycle, logs });
    } catch (err) {
      setError('Something went wrong. The file might be locked or protected.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateTimeline = (metadata: any) => {
    const timeline: ActivityPoint[] = [];
    const revs = parseInt(metadata.revision || '1');
    const start = metadata.created ? new Date(metadata.created) : new Date();
    for (let i = 0; i < Math.min(revs, 100); i++) {
      const d = new Date(start);
      d.setHours(start.getHours() + (i * 2));
      timeline.push({
        date: d.toISOString().split('T')[0],
        intensity: Math.min(100, (i * (100 / revs)) + Math.random() * 20)
      });
    }
    return timeline;
  };

  const runComparison = async () => {
    if (!fileA || !fileB) {
      setError('Please select two files to compare.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const metaA = await parseDocxMetadata(fileA);
      const metaB = await parseDocxMetadata(fileB);

      const [resA, resB] = await Promise.all([
        analyzeDocumentForensics(metaA, metaA.textSnippet || ""),
        analyzeDocumentForensics(metaB, metaB.textSnippet || "")
      ]);

      const comp = await compareDocuments(metaA, metaB);

      setComparisonResult({
        docA: { metadata: metaA, ...resA, timeline: generateTimeline(metaA), logs: [] },
        docB: { metadata: metaB, ...resB, timeline: generateTimeline(metaB), logs: [] },
        changeSummary: comp.changeSummary,
        diffInsights: comp.diffInsights
      });
    } catch (err) {
      setError('Comparison failed. One of the files might be invalid.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setResult(null);
    setComparisonResult(null);
    setFileA(null);
    setFileB(null);
    setError(null);
  };

  return (
    <div className="min-h-screen forensic-grid flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <FileSearch className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">DocTrace</h1>
              <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-[0.2em]">The Document Detective</p>
            </div>
          </div>
          
          <div className="flex bg-slate-800/50 p-1 rounded-xl border border-slate-700">
            <button 
              onClick={() => { reset(); setMode('single'); }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${mode === 'single' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              Analyze One
            </button>
            <button 
              onClick={() => { reset(); setMode('compare'); }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${mode === 'compare' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              Compare Two
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8">
        {!result && !comparisonResult && !isAnalyzing ? (
          <div className="h-[70vh] flex flex-col items-center justify-center">
            <div className="max-w-2xl w-full text-center space-y-8">
              <div className="space-y-4">
                <h2 className="text-5xl font-black text-white leading-none tracking-tight">
                  {mode === 'single' ? (
                    <>Discover the <span className="text-indigo-500">True Story</span> Behind Your File.</>
                  ) : (
                    <>Find out <span className="text-indigo-500">What Changed</span> Between Versions.</>
                  )}
                </h2>
                <p className="text-slate-400 text-lg">
                  {mode === 'single' 
                    ? "Upload a Word document to see when it was really made and if any parts were copied."
                    : "Upload two versions of the same file to see exactly how they evolved over time."}
                </p>
              </div>

              {mode === 'single' ? (
                <div className="relative group">
                  <input type="file" onChange={handleFileUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" accept=".docx" />
                  <div className="border-2 border-dashed border-slate-800 group-hover:border-indigo-500/50 bg-slate-900/50 rounded-3xl p-16 transition-all flex flex-col items-center gap-4 border-indigo-500/10 shadow-2xl shadow-indigo-500/5">
                    <div className="w-20 h-20 rounded-2xl bg-slate-800 flex items-center justify-center group-hover:bg-indigo-600/20 transition-colors">
                      <UploadCloud className="text-indigo-500" size={40} />
                    </div>
                    <div className="space-y-1">
                      <p className="text-white font-bold text-xl">Pick a File</p>
                      <p className="text-slate-500 text-sm">Drag and drop any .docx file here</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <FileUploadBox 
                    label="Original Version" 
                    file={fileA} 
                    onFileChange={(f) => setFileA(f)} 
                    icon={<Copy className="text-slate-400" />} 
                  />
                  <FileUploadBox 
                    label="Newer Version" 
                    file={fileB} 
                    onFileChange={(f) => setFileB(f)} 
                    icon={<FilePlus className="text-indigo-500" />} 
                  />
                  <div className="md:col-span-2 pt-4">
                    <button 
                      onClick={runComparison}
                      disabled={!fileA || !fileB}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-2 text-lg shadow-xl shadow-indigo-500/10"
                    >
                      <ArrowRightLeft size={20} /> Compare These Files
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-sm flex items-center justify-center gap-2">
                  <Info size={16} /> {error}
                </div>
              )}
            </div>
          </div>
        ) : isAnalyzing ? (
          <div className="h-[70vh] flex flex-col items-center justify-center space-y-8">
            <div className="relative scale-125">
              <div className="w-24 h-24 border-2 border-indigo-500/20 rounded-full animate-[ping_2s_linear_infinite]"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 border-t-2 border-indigo-500 rounded-full animate-spin"></div>
              </div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-black text-white">{mode === 'single' ? "Searching for Clues..." : "Matching the Files..."}</h3>
              <p className="text-indigo-400 font-mono text-xs animate-pulse">
                {mode === 'single' ? "LOOKING_DEEP_INSIDE_THE_FILE..." : "SCANNING_DIFFERENCES_IN_METADATA..."}
              </p>
            </div>
          </div>
        ) : result ? (
          <div className="animate-in fade-in zoom-in-95 duration-500">
            <div className="flex items-end justify-between mb-8 border-l-4 border-indigo-600 pl-6">
              <div>
                <button onClick={reset} className="text-indigo-400 hover:text-white text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-1">
                  ← CHECK ANOTHER FILE
                </button>
                <h2 className="text-4xl font-black text-white uppercase tracking-tighter">Report for this Document</h2>
              </div>
            </div>
            <ForensicDashboard data={result} />
          </div>
        ) : comparisonResult ? (
          <div className="animate-in fade-in zoom-in-95 duration-500">
            <div className="flex items-end justify-between mb-8 border-l-4 border-indigo-600 pl-6">
              <div>
                <button onClick={reset} className="text-indigo-400 hover:text-white text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-1">
                  ← START NEW COMPARISON
                </button>
                <h2 className="text-4xl font-black text-white uppercase tracking-tighter">Comparison Report</h2>
              </div>
            </div>
            <ComparisonView result={comparisonResult} />
          </div>
        ) : null}
      </main>
    </div>
  );
};

const FileUploadBox = ({ label, file, onFileChange, icon }: { label: string, file: File | null, onFileChange: (f: File) => void, icon: React.ReactNode }) => (
  <div className="relative group">
    <input 
      type="file" 
      onChange={(e) => e.target.files?.[0] && onFileChange(e.target.files[0])} 
      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
      accept=".docx" 
    />
    <div className={`border-2 border-dashed ${file ? 'border-green-500/50 bg-green-500/5' : 'border-slate-800 bg-slate-900/50 group-hover:border-indigo-500/50'} rounded-3xl p-10 transition-all flex flex-col items-center gap-3`}>
      <div className={`w-14 h-14 rounded-2xl ${file ? 'bg-green-600/10' : 'bg-slate-800'} flex items-center justify-center`}>
        {file ? <Shield size={24} className="text-green-500" /> : icon}
      </div>
      <div className="space-y-1">
        <p className="text-white font-bold">{label}</p>
        <p className="text-slate-500 text-xs truncate max-w-[180px]">
          {file ? file.name : "Choose a .docx file"}
        </p>
      </div>
    </div>
  </div>
);

export default App;
