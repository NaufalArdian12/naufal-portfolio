import { createSignal } from 'solid-js';

interface TabItem {
  id: string;
  title: string;
  content: string;
}

export default function InteractiveTabs(props: { tabs: TabItem[] }) {
  const [activeTab, setActiveTab] = createSignal(props.tabs[0]?.id);

  return (
    <div className="not-prose my-12 border border-black/10 rounded-2xl overflow-hidden bg-white shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-transform duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:-translate-y-1">
      <div className="flex border-b border-black/10 bg-gray-50/50 overflow-x-auto hide-scrollbar">
        {props.tabs.map((tab) => (
          <button
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 min-w-[140px] px-6 py-4 text-sm font-semibold transition-all duration-300 border-b-2 font-sans outline-none ${
              activeTab() === tab.id
                ? 'border-[#0048BF] text-[#0048BF] bg-white shadow-[inset_0_-1px_0_#0048BF]'
                : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-100/50'
            }`}
          >
            {tab.title}
          </button>
        ))}
      </div>
      <div className="p-6 md:p-8 min-h-[160px]">
        {props.tabs.map((tab) => (
          <div
            style={{ 
              display: activeTab() === tab.id ? 'block' : 'none',
              animation: activeTab() === tab.id ? 'fadeInUp 0.4s ease-out forwards' : 'none'
            }}
          >
            <p className="text-gray-700 leading-relaxed font-sans text-base md:text-lg">{tab.content}</p>
          </div>
        ))}
      </div>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
