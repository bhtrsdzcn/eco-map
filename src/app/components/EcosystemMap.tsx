export function EcosystemMap() {
  return (
    <div className="relative w-full h-full min-h-[350px] flex items-center bg-[#fdfdfc] rounded-[24px]">
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1000 600" preserveAspectRatio="none">
        <defs>
          <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E2ECE9" />
            <stop offset="100%" stopColor="#a3c4b8" />
          </linearGradient>
        </defs>
        
        {/* Dynamic supply chain lines */}
        <path d="M 200,150 C 400,150 600,300 800,300" fill="none" stroke="url(#lineGrad)" strokeWidth="4" strokeLinecap="round" strokeDasharray="10 10" className="animate-[dash_30s_linear_infinite]" />
        <path d="M 200,300 C 400,300 600,300 800,300" fill="none" stroke="url(#lineGrad)" strokeWidth="4" strokeLinecap="round" strokeDasharray="10 10" className="animate-[dash_30s_linear_infinite]" />
        <path d="M 200,450 C 400,450 600,300 800,300" fill="none" stroke="url(#lineGrad)" strokeWidth="4" strokeLinecap="round" strokeDasharray="10 10" className="animate-[dash_30s_linear_infinite]" />
      </svg>
      
      {/* Nodes Left */}
      <div className="absolute left-[5%] md:left-[10%] top-[15%] -translate-y-1/2 z-10">
        <NodeCard title="Hatay Hazır Giyim Kadın Kooperatifi" subtitle="Finished Product Delivery" color="#E07A5F" capacity="68% Load" />
      </div>
      <div className="absolute left-[5%] md:left-[10%] top-[50%] -translate-y-1/2 z-10">
        <NodeCard title="Defne Kadın Emeği Kooperatifi" subtitle="Finished Product Delivery" color="#e8a87c" capacity="45% Load" />
      </div>
      <div className="absolute left-[5%] md:left-[10%] top-[85%] -translate-y-1/2 z-10">
        <NodeCard title="Samandağ Tomruksuyu Kadın Kooperatifi" subtitle="Finished Product Delivery" color="#c38d9e" capacity="80% Load" />
      </div>

      {/* Node Right */}
      <div className="absolute right-[5%] md:right-[10%] top-[50%] -translate-y-1/2 z-10">
         <div className="w-48 md:w-56 p-5 md:p-6 bg-white rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-[#E2ECE9]/50 flex flex-col items-center text-center transform transition-transform hover:scale-105">
            <div className="w-16 h-16 bg-[#E2ECE9] rounded-[16px] flex items-center justify-center mb-4 relative">
              <div className="absolute inset-0 bg-[#E2ECE9] rounded-[16px] animate-ping opacity-20"></div>
              <div className="w-8 h-8 bg-[#4a7261] rounded-full flex items-center justify-center z-10">
                <span className="text-white text-xs font-bold">BYN</span>
              </div>
            </div>
            <h4 className="font-extrabold text-slate-800 text-base md:text-lg">Boyner Central Hub</h4>
            <p className="text-xs md:text-sm text-slate-500 font-medium mt-1">Istanbul Distribution</p>
          </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes dash {
          to { stroke-dashoffset: -1000; }
        }
      `}} />
    </div>
  );
}

function NodeCard({ title, subtitle, color, capacity }: { title: string, subtitle: string, color: string, capacity?: string }) {
  return (
    <div className="relative">
      <div className="w-48 md:w-56 p-2.5 md:p-3 bg-white rounded-[16px] shadow-[0_4px_15px_rgb(0,0,0,0.04)] flex items-center gap-3 transform transition-transform hover:-translate-y-1 hover:shadow-[0_8px_20px_rgb(0,0,0,0.06)] cursor-pointer">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-[12px] flex-shrink-0" style={{ backgroundColor: `${color}20` }}>
          <div className="w-full h-full flex items-center justify-center">
             <div className="w-3 h-3 md:w-4 md:h-4 rounded-full" style={{ backgroundColor: color }} />
          </div>
        </div>
        <div className="flex-1">
          <p className="text-[10px] md:text-[11px] font-bold text-slate-800 leading-tight">{title}</p>
          <p className="text-[9px] md:text-[10px] text-slate-500 mt-0.5 font-medium">{subtitle}</p>
        </div>
      </div>
      {capacity && (
        <div className="absolute -top-2 -right-2 bg-[#4a7261] text-white text-[9px] md:text-[10px] font-extrabold px-2 py-1 rounded-[10px] shadow-md whitespace-nowrap">
          {capacity}
        </div>
      )}
    </div>
  )
}
