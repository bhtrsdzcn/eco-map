import { Search, CalendarDays } from 'lucide-react';
import { EcosystemMap } from './EcosystemMap';
import { ImpactCards } from './ImpactCards';

export function MainDashboard() {
  const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <main className="w-full lg:w-[50%] h-full flex flex-col p-6 lg:px-10 lg:py-8 overflow-y-auto bg-[#F9F6F0]">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Good morning, Boyner Procurement Team</h2>
          <div className="flex items-center gap-2 mt-1.5 text-slate-500 text-sm font-medium">
            <CalendarDays className="w-4 h-4" />
            <span>{currentDate}</span>
          </div>
        </div>
        
        <div className="relative w-full md:w-64 flex-shrink-0">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input 
            type="text" 
            placeholder="Search suppliers..." 
            className="w-full pl-10 pr-4 py-3 bg-white border-none rounded-[20px] shadow-[0_2px_10px_rgb(0,0,0,0.02)] focus:ring-2 focus:ring-[#E2ECE9] outline-none text-sm font-medium transition-shadow hover:shadow-[0_4px_15px_rgb(0,0,0,0.04)]"
          />
        </div>
      </header>

      <section className="mb-8 flex-1 min-h-[350px]">
        <h3 className="text-lg font-extrabold mb-4 text-slate-800">Ecosystem Node Map</h3>
        <div className="w-full h-[calc(100%-2rem)] bg-white rounded-[24px] shadow-[0_4px_20px_rgb(0,0,0,0.03)] p-6 relative overflow-hidden flex items-center justify-center">
          <EcosystemMap />
        </div>
      </section>

      <section>
        <h3 className="text-lg font-extrabold mb-4 text-slate-800">Real-time Impact</h3>
        <ImpactCards />
      </section>
    </main>
  );
}
