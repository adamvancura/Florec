import React from 'react';
import { Search, ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

function FiltrListu({ hledani, setHledani, razeni, zmenitRazeni, pocetHracu }) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 border-b-4 border-slate-200 pb-6 gap-6">
      
      {/* Nadpis a počítadlo */}
      <div className="flex items-center gap-4">
        <h2 className="text-5xl font-black text-slate-900 uppercase italic tracking-tighter">Soupiska</h2>
        <span className="bg-slate-200 text-slate-600 px-4 py-1 rounded-full font-bold">
          {pocetHracu} hráčů
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">

        {/* Vyhledávací pole */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Hledej hráče..." 
            value={hledani}
            onChange={(e) => setHledani(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none font-bold transition-all shadow-sm"
          />
        </div>

        {/* Tlačítka pro řazení */}
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200 w-full sm:w-auto">
          <span className="text-slate-400 font-bold uppercase text-[10px] px-2 hidden sm:block italic">Řadit:</span>
          
          <button 
            onClick={() => zmenitRazeni('goly')} 
            className={`px-4 py-2 rounded-lg font-bold text-sm transition-all flex items-center gap-2 flex-1 sm:flex-none justify-center ${
              razeni.klic === 'goly' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Góly {razeni.klic === 'goly' ? (razeni.smer === 'desc' ? <ArrowDown className="w-4 h-4 text-red-500"/> : <ArrowUp className="w-4 h-4 text-red-500"/>) : <ArrowUpDown className="w-4 h-4 opacity-40"/>}
          </button>

          <button 
            onClick={() => zmenitRazeni('vek')} 
            className={`px-4 py-2 rounded-lg font-bold text-sm transition-all flex items-center gap-2 flex-1 sm:flex-none justify-center ${
              razeni.klic === 'vek' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
            }`}

          >
            Věk {razeni.klic === 'vek' ? (razeni.smer === 'asc' ? <ArrowUp className="w-4 h-4 text-red-500"/> : <ArrowDown className="w-4 h-4 text-red-500"/>) : <ArrowUpDown className="w-4 h-4 opacity-40"/>}
          </button>
        </div>
      </div>
    </div>
  );
}

export default FiltrListu;