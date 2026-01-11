
import React from 'react';
import { ComparisonResult } from '../types';
import { 
  ArrowRight, CheckCircle2, AlertTriangle, Info, ShieldAlert,
  FileText, Calendar, User, Clock, Hash, MousePointer2
} from 'lucide-react';

interface Props {
  result: ComparisonResult;
}

const ComparisonView: React.FC<Props> = ({ result }) => {
  const { docA, docB, changeSummary, diffInsights } = result;

  return (
    <div className="space-y-8">
      {/* Top Summary */}
      <section className="bg-indigo-600/10 border border-indigo-500/20 rounded-3xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-20">
          <ArrowRight size={48} className="text-indigo-500" />
        </div>
        <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-4">
          Changes Summary
        </h3>
        <p className="text-xl font-medium text-white leading-relaxed italic">
          "{changeSummary}"
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Version A vs Version B Side-by-Side Metadata */}
        <div className="space-y-6">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Original Version Details</h3>
          <DocMiniCard doc={docA} color="slate" />
        </div>
        <div className="space-y-6">
          <h3 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] px-1">Newer Version Details</h3>
          <DocMiniCard doc={docB} color="indigo" />
        </div>
      </div>

      {/* Evolution Insights */}
      <section className="space-y-4">
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">
          Evolution Clues
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {diffInsights.map((insight, i) => (
            <div key={i} className={`p-5 rounded-3xl border ${getInsightStyles(insight.status)}`}>
              <div className="flex items-start gap-4">
                <div className="mt-1">{getStatusIcon(insight.status)}</div>
                <div>
                  <h4 className="text-sm font-bold text-white mb-1">{insight.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{insight.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Difference Breakdown Table */}
      <section className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
        <div className="bg-slate-800/50 px-6 py-4 border-b border-slate-800">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Metadata Comparison</h3>
        </div>
        <div className="divide-y divide-slate-800 text-sm">
          <CompareRow label="Words" valA={docA.metadata.words} valB={docB.metadata.words} />
          <CompareRow label="Pages" valA={docA.metadata.pages} valB={docB.metadata.pages} />
          <CompareRow label="Revisions" valA={docA.metadata.revision} valB={docB.metadata.revision} />
          <CompareRow label="Last Saved By" valA={docA.metadata.lastModifiedBy} valB={docB.metadata.lastModifiedBy} />
          <CompareRow label="Created On" valA={new Date(docA.metadata.created || '').toLocaleDateString()} valB={new Date(docB.metadata.created || '').toLocaleDateString()} />
          <CompareRow label="Saved On" valA={new Date(docA.metadata.modified || '').toLocaleDateString()} valB={new Date(docB.metadata.modified || '').toLocaleDateString()} />
        </div>
      </section>
    </div>
  );
};

const CompareRow = ({ label, valA, valB }: any) => {
  const isDiff = valA !== valB;
  return (
    <div className={`px-6 py-4 grid grid-cols-3 gap-4 items-center ${isDiff ? 'bg-indigo-500/5' : ''}`}>
      <span className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">{label}</span>
      <span className="text-slate-400 mono text-xs">{valA || 'N/A'}</span>
      <div className="flex items-center gap-3">
        <span className={`${isDiff ? 'text-indigo-400 font-bold' : 'text-slate-400'} mono text-xs`}>{valB || 'N/A'}</span>
        {isDiff && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></div>}
      </div>
    </div>
  );
};

const DocMiniCard = ({ doc, color }: { doc: any, color: 'slate' | 'indigo' }) => (
  <div className={`bg-slate-900/50 border ${color === 'indigo' ? 'border-indigo-500/20 shadow-indigo-500/5 shadow-xl' : 'border-slate-800'} rounded-3xl p-6 space-y-4`}>
    <div className="flex items-center gap-4 border-b border-slate-800 pb-4">
      <div className={`w-12 h-12 rounded-2xl ${color === 'indigo' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-slate-800 text-slate-400'} flex items-center justify-center`}>
        <FileText size={24} />
      </div>
      <div>
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Digital Fingerprint</p>
        <p className="text-xs font-mono text-white opacity-80 truncate max-w-[200px]">{doc.metadata.fingerprint}</p>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-1">
        <p className="text-[9px] font-black text-slate-600 uppercase">Author</p>
        <p className="text-xs text-white font-bold">{doc.metadata.creator || 'Unknown'}</p>
      </div>
      <div className="space-y-1">
        <p className="text-[9px] font-black text-slate-600 uppercase">Last Editor</p>
        <p className="text-xs text-white font-bold">{doc.metadata.lastModifiedBy || 'Unknown'}</p>
      </div>
      <div className="space-y-1">
        <p className="text-[9px] font-black text-slate-600 uppercase">Created</p>
        <p className="text-xs text-white font-bold truncate">{new Date(doc.metadata.created || '').toLocaleDateString()}</p>
      </div>
      <div className="space-y-1">
        <p className="text-[9px] font-black text-slate-600 uppercase">Modified</p>
        <p className="text-xs text-white font-bold truncate">{new Date(doc.metadata.modified || '').toLocaleDateString()}</p>
      </div>
    </div>
  </div>
);

const getStatusIcon = (status: string) => {
  switch(status) {
    case 'critical': return <ShieldAlert className="text-red-500" size={20} />;
    case 'warning': return <AlertTriangle className="text-amber-500" size={20} />;
    case 'success': return <CheckCircle2 className="text-green-500" size={20} />;
    default: return <Info className="text-indigo-400" size={20} />;
  }
};

const getInsightStyles = (status: string) => {
  switch(status) {
    case 'critical': return 'bg-red-500/5 border-red-500/20';
    case 'warning': return 'bg-amber-500/5 border-amber-500/20';
    case 'success': return 'bg-green-500/5 border-green-500/20';
    default: return 'bg-slate-800/50 border-slate-800';
  }
};

export default ComparisonView;
