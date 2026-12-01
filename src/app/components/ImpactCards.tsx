import { Heart, Leaf, Wind } from 'lucide-react';

export function ImpactCards() {
  return (
    <div className="flex flex-col sm:flex-row gap-4 w-full">
      <CardA />
      <CardB />
    </div>
  );
}

function CardA() {
  return (
    <div className="flex-1 bg-white p-5 rounded-[24px] shadow-[0_4px_15px_rgb(0,0,0,0.03)] flex flex-col justify-between hover:shadow-[0_8px_25px_rgb(0,0,0,0.05)] transition-shadow">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-[14px] bg-[#E07A5F]/10 flex items-center justify-center">
          <Heart className="w-5 h-5 text-[#E07A5F]" />
        </div>
        <div>
          <h4 className="font-extrabold text-slate-800">Yaratılan Kadın İstihdamı</h4>
          <p className="text-xs text-slate-500 font-medium">Sosyal Etki</p>
        </div>
      </div>
      
      <div className="mb-4">
        <span className="text-3xl md:text-4xl font-black text-slate-800">240</span>
        <span className="text-sm font-bold text-slate-500 ml-2">Zanaatkar</span>
      </div>

      <div>
        <div className="flex justify-between text-[11px] mb-2 font-bold">
          <span className="text-slate-600">Deprem Bölgesinde %65</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2">
          <div className="bg-[#E07A5F] h-2 rounded-full" style={{ width: '65%' }}></div>
        </div>
      </div>
    </div>
  );
}

function CardB() {
  return (
    <div className="flex-1 bg-white p-5 rounded-[24px] shadow-[0_4px_15px_rgb(0,0,0,0.03)] flex flex-col justify-between hover:shadow-[0_8px_25px_rgb(0,0,0,0.05)] transition-shadow">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-[14px] bg-[#E2ECE9] flex items-center justify-center relative">
          <Wind className="w-5 h-5 text-[#4a7261]" />
          <Leaf className="w-3 h-3 text-[#4a7261] absolute -bottom-1 -right-1" />
        </div>
        <div>
          <h4 className="font-extrabold text-slate-800 leading-tight">Tedarik Zinciri Emisyon Tasarrufu</h4>
          <p className="text-xs text-slate-500 font-medium">Scope 3 Karbon Tasarrufu</p>
        </div>
      </div>

      <div className="mb-4">
        <span className="text-3xl md:text-4xl font-black text-slate-800">43.200</span>
        <span className="text-sm font-bold text-slate-500 ml-2">kg CO₂</span>
      </div>

      <div className="bg-[#E2ECE9]/30 p-2.5 rounded-[12px] flex items-start gap-2">
        <Leaf className="w-4 h-4 text-[#4a7261] flex-shrink-0 mt-0.5" />
        <span className="text-xs font-bold text-[#4a7261] leading-snug">Lokal kooperatif ağı ve döngüsel lojistik sayesinde engellenen Scope 3 karbon ayak izi.</span>
      </div>
    </div>
  );
}
