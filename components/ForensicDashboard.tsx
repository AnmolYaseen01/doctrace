
import React from 'react';
import { DocAnalysisResult, AnalysisInsight, ForensicLogEntry } from '../types';
import { 
  Calendar, User, Clock, Hash, Terminal, AlertTriangle, 
  CheckCircle2, Info, TrendingUp, FileText, MousePointer2, 
  Database, Activity, ShieldCheck, Briefcase, Layout, 
  Search, ShieldAlert
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, Tooltip, XAxis } from 'recharts';

interface Props {
  data: DocAnalysisResult;
}

const ForensicDashboard: React.FC<Props> = ({ data }) => {
  const { metadata, insights, timeline, lifecycle, logs } = data;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* LEFT: File Basics */}
      <div className="lg:col-span-4 space-y-6">
        <section className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 opacity-[0.03] rotate-12">
            <Search size={200} />
          </div>
          <h3 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
            <Database size={14} /> Basic File Details
          </h3>
          <div className="space-y-5 relative z-10">
            <MetaRow icon={<User />} label="Original Creator" value={metadata.creator} trust="Found" />
            <MetaRow icon={<Briefcase />} label="Company Info" value={metadata.company} trust="Found" />
            <MetaRow icon={<Layout />} iconColor="text-cyan-400" label="Started From" value={metadata.template ? `Template: ${metadata.template}` : 'Blank Page'} trust="System" />
            <MetaRow icon={<Hash />} label="Saves/Revisions" value={metadata.revision} trust="Count" />
            <MetaRow icon={<FileText />} label="Program Used" value={metadata.application} trust="System" />
            <div className="pt-4 border-t border-slate-800 mt-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-500 uppercase">File's Unique ID</span>
                <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded uppercase tracking-wider">{metadata.fingerprint}</span>
              </div>
            </div>
          </div>
        </section>

        {/* What we found */}
        <section className="space-y-4">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">
            Important Discoveries
          </h3>
          {insights.length > 0 ? insights.map((insight, i) => (
            <div key={i} className={`p-4 rounded-2xl border ${getInsightStyles(insight.status)}`}>
              <div className="flex items-start gap-3">
                <div className="mt-1">{getStatusIcon(insight.status)}</div>
                <div>
                  <h4 className="text-sm font-bold text-white mb-1">{insight.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{insight.description}</p>
                </div>
              </div>
            </div>
          )) : (
            <div className="p-4 rounded-2xl border border-slate-800 text-center">
              <p className="text-xs text-slate-500 italic">No unusual activity found.</p>
            </div>
          )}
        </section>
      </div>

      {/* RIGHT: Detailed Breakdown */}
      <div className="lg:col-span-8 space-y-8">
        {/* Simple Story */}
        <section className="bg-indigo-600/10 border border-indigo-500/20 rounded-3xl p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-20">
            <ShieldCheck size={48} className="text-indigo-500" />
          </div>
          <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-4">
            The Story of this Document
          </h3>
          <p className="text-xl font-medium text-white leading-relaxed max-w-3xl italic">
            "{lifecycle}"
          </p>
        </section>

        {/* Easy Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard label="Total Pages" value={metadata.pages || 0} icon={<FileText size={16} />} />
          <StatCard label="Total Words" value={metadata.words || 0} icon={<TrendingUp size={16} />} />
          <StatCard label="Work Effort" value={`${metadata.revision || 1} saved edits`} icon={<Activity size={16} />} />
        </div>

        {/* Activity Chart */}
        <section className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
              When was the work done?
            </h3>
            <span className="text-[9px] text-slate-500 italic flex items-center gap-1">
              <Info size={10} /> Peaks show the busiest editing times.
            </span>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline}>
                <defs>
                  <linearGradient id="colorInt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" hide />
                <Tooltip 
                  labelFormatter={() => "Time period"}
                  contentStyle={{ background: '#0f172a', borderRadius: '12px', border: '1px solid #1e293b' }} 
                />
                <Area type="step" dataKey="intensity" name="Activity Level" stroke="#6366f1" fill="url(#colorInt)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Simple Step-by-Step Log */}
        <section className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
          <div className="bg-slate-800/50 px-6 py-4 border-b border-slate-800 flex justify-between items-center">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Step-by-Step Scan History</h3>
            <span className="text-[9px] text-indigo-400 font-bold uppercase">Safe to view</span>
          </div>
          <div className="divide-y divide-slate-800 font-mono text-[11px]">
            {logs.map((log, i) => (
              <div key={i} className="px-6 py-3 flex items-center justify-between hover:bg-slate-800/20 transition-colors">
                <div className="flex items-center gap-4">
                  <span className="text-slate-600 w-32">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  <span className="text-indigo-400 font-bold">{log.event}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-500 uppercase text-[9px]">{log.source}</span>
                  <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold ${log.type === 'verified' ? 'bg-green-500/10 text-green-500' : 'bg-amber-500/10 text-amber-500'}`}>
                    {log.type === 'verified' ? 'Confirmed' : 'AI Analysis'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

const MetaRow = ({ icon, label, value, trust, iconColor = "text-indigo-500" }: any) => (
  <div className="flex items-start justify-between group">
    <div className="flex gap-3">
      <div className={`mt-0.5 ${iconColor}`}>{React.cloneElement(icon, { size: 16 })}</div>
      <div>
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">{label}</p>
        <p className="text-sm font-semibold text-white truncate max-w-[150px]">{value || 'Not provided'}</p>
      </div>
    </div>
    <div className="text-right flex flex-col items-end">
      <span className="text-[9px] font-black text-slate-600 uppercase block">{trust}</span>
      <div className="flex gap-0.5 mt-0.5">
        <div className={`w-1 h-1 rounded-full ${trust !== 'Count' ? 'bg-indigo-500' : 'bg-slate-700'}`}></div>
        <div className={`w-1 h-1 rounded-full ${trust !== 'Count' ? 'bg-indigo-500' : 'bg-slate-700'}`}></div>
      </div>
    </div>
  </div>
);

const StatCard = ({ label, value, icon }: any) => (
  <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center gap-4 shadow-sm">
    <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
      {icon}
    </div>
    <div>
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">{label}</p>
      <p className="text-xl font-black text-white">{value}</p>
    </div>
  </div>
);

const getStatusIcon = (status: string) => {
  switch(status) {
    case 'critical': return <ShieldAlert className="text-red-500" size={20} />;
    case 'warning': return <AlertTriangle className="text-amber-500" size={20} />;
    case 'success': return <ShieldCheck className="text-green-500" size={20} />;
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

export default ForensicDashboard;
