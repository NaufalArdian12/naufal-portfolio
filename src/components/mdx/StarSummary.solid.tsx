import { createSignal } from 'solid-js';

export default function StarSummary(props: { situation: string, task: string, action: string, result: string }) {
  const [activeTab, setActiveTab] = createSignal('situation');
  
  const tabs = [
    { id: 'situation', label: 'Situation', icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z', content: props.situation, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
    { id: 'task', label: 'Task', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01', content: props.task, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
    { id: 'action', label: 'Action', icon: 'M13 10V3L4 14h7v7l9-11h-7z', content: props.action, color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-200' },
    { id: 'result', label: 'Result', icon: 'M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z', content: props.result, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' }
  ];

  return (
    <div className="not-prose my-12 bg-white rounded-[2rem] border border-black/5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
      <div className="flex flex-col md:flex-row">
        {/* Navigation Sidebar */}
        <div className="md:w-1/3 bg-gray-50/50 p-4 md:p-6 flex flex-row md:flex-col gap-2 overflow-x-auto border-b md:border-b-0 md:border-r border-black/5 hide-scrollbar">
          {tabs.map((tab) => (
            <button
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-4 py-4 md:py-5 rounded-2xl transition-all duration-300 text-left min-w-[150px] md:min-w-0 outline-none ${
                activeTab() === tab.id 
                  ? `${tab.bg} shadow-sm border ${tab.border} scale-100` 
                  : 'hover:bg-gray-100 text-gray-500 scale-95 opacity-70 hover:opacity-100 border border-transparent'
              }`}
            >
              <div className={`p-2.5 rounded-xl bg-white shadow-sm transition-colors duration-300 ${activeTab() === tab.id ? tab.color : 'text-gray-400'}`}>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={tab.icon} />
                </svg>
              </div>
              <span className={`font-bold font-sans tracking-wider text-xs uppercase transition-colors duration-300 ${activeTab() === tab.id ? tab.color : ''}`}>
                {tab.label}
              </span>
            </button>
          ))}
        </div>
        
        {/* Content Area */}
        <div className="md:w-2/3 p-8 md:p-14 min-h-[300px] flex items-center relative bg-white">
          {tabs.map((tab) => (
            <div 
              style={{ 
                display: activeTab() === tab.id ? 'block' : 'none',
                animation: activeTab() === tab.id ? 'starFadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards' : 'none'
              }}
              className="w-full"
            >
              <div className="flex items-center gap-3 mb-6">
                <span className={`flex items-center justify-center w-8 h-8 rounded-full ${tab.bg} ${tab.color} text-sm font-bold font-sans`}>
                  {tabs.findIndex(t => t.id === tab.id) + 1}
                </span>
                <h4 className={`text-sm font-bold uppercase tracking-widest font-sans ${tab.color}`}>
                  The {tab.label}
                </h4>
              </div>
              <p className="text-xl md:text-2xl text-gray-800 leading-relaxed font-sans font-medium">
                {tab.content}
              </p>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        @keyframes starFadeIn {
          from { opacity: 0; transform: translateY(15px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
