import { useState, useEffect } from 'react';
import HracDetail from './HracDetail';
import FiltrListu from './FiltrListu';
import AdminSekce from './AdminSekce';
import { Home, MapPin, ChevronRight } from 'lucide-react';

// tvoje vybrané obrázky pro pozadí úvodní strany
const pozadiObrazky = [
  "https://ctfs.ceskatelevize.cz/img/juuBIgABAwvnlg3u4HoNwUOIum-9IsEhHm4O18oXKsk/rs:fit:960:540/plain/s3/porady-s3/66f9d8828f48885cd40f8ba2/card/livesport-superliga.e637d.jpg",
  "https://livesport-ott-images.ssl.cdn.cra.cz/r900xfq60/9637beeb-57ba-431f-bc02-16e56b6ccfca.jpeg",
  "https://cdn.alza.cz/Foto/ImgGalery/Image/hra-florbal.jpg",
  "https://ba4d27bb9d.clvaw-cdnwnd.com/939f935764bc6a356c08d13d3113378f/200001256-7497674978/55208117638_66b8b8357b_k.jpeg?ph=ba4d27bb9d",
  "https://florbalmb.eoscms.cz/webimages/clanky/1595_20201203_143326.jpg?resize=1440x1440"
];

function App() {
  //Stavy aplikace
  const [tymy, setTymy] = useState([]);
  const [vybranyTym, setVybranyTym] = useState(null);
  const [hraci, setHraci] = useState([]);
  const [vybranyHrac, setVybranyHrac] = useState(null);
  const [razeni, setRazeni] = useState({ klic: null, smer: 'asc' });
  const [hledani, setHledani] = useState("");
  const [nacitaSe, setNacitaSe] = useState(true);
  const [indexPozadi, setIndexPozadi] = useState(0);

  // funkce pro stažení hráčů z backendu
  const nacistHrace = () => {
    if (vybranyTym) {
      fetch(`http://localhost:5000/api/hraci/${vybranyTym.id}`)
        .then(res => res.json())
        .then(data => setHraci(data))
        .catch(err => console.error("chyba při stahování hráčů:", err));
    }
  };

  // efekt pro ovládání tlačítek zpět/vpřed v prohlížeči
  useEffect(() => {
    const handlePopState = (event) => {
      if (event.state && event.state.tym) {
        setVybranyTym(event.state.tym);
      } else {
        setVybranyTym(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Načtení týmů hned po spuštění aplikace
  useEffect(() => {
    fetch('http://localhost:5000/api/tymy')
      .then(res => res.json())
      .then(data => { 
        setTymy(data); 
        setNacitaSe(false); 
      })
      .catch(err => { 
        console.error("chyba:", err); 
        setNacitaSe(false); 
      });
  }, []);

  // Aktualizace soupisky při každé změně týmu
  useEffect(() => {
    nacistHrace();
  }, [vybranyTym]);

  // Střídání obrázků na pozadí, pokud jsme v hlavním menu
  useEffect(() => {
    if (vybranyTym) return;
    const interval = setInterval(() => {
      setIndexPozadi((prev) => (prev + 1) % pozadiObrazky.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [vybranyTym]);

  // Pomocná funkce pro změnu týmu se zápisem do historie prohlížeče
  const vybratTymAUpdateHistorie = (tym) => {
    setVybranyTym(tym);
    if (tym) {
      window.history.pushState({ tym: tym }, "", `/${tym.nazev.toLowerCase().replace(/\s+/g, '-')}`);
    } else {
      window.history.pushState(null, "", "/");
    }
  };

  // Filtrace a řazení hráčů v paměti frontendu
  const filtrovaniASerazeniHraci = [...hraci]
    .filter(h => h.jmeno.toLowerCase().includes(hledani.toLowerCase()))
    .sort((a, b) => {
      if (!razeni.klic) return 0;
      if (razeni.klic === 'goly') return razeni.smer === 'desc' ? b.goly - a.goly : a.goly - b.goly;
      if (razeni.klic === 'vek') return razeni.smer === 'asc' ? a.vek - b.vek : b.vek - a.vek;
      return 0;
    });

  const zmenitRazeni = (klic) => {
    if (razeni.klic === klic) {
      setRazeni({ klic, smer: razeni.smer === 'asc' ? 'desc' : 'asc' });
    } else {
      setRazeni({ klic, smer: klic === 'goly' ? 'desc' : 'asc' });
    }
  };

  if (nacitaSe) return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900 text-white font-bold animate-pulse text-xl">
      připojování k databázi...
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      
      {/* Horní navigace */}
      <nav className="bg-slate-900 text-white p-4 sticky top-0 z-40 shadow-xl border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex justify-between items-center relative">
          <div 
            onClick={() => vybratTymAUpdateHistorie(null)} 
            className="group flex items-center gap-2 cursor-pointer transition-all active:scale-95"
          >
            <span className="font-black text-2xl tracking-tighter italic text-red-500 uppercase group-hover:text-red-400">
              Florbal<span className="text-white font-light">Portál</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Livesport Superliga</span>
          </div>
        </div>
      </nav>

      {!vybranyTym ? (
        /* Úvodní stránka s výběrem týmů a administrací  */
        <div className="flex-1 flex flex-col w-full">

          {/* Velký banner s pozadím */}
          <section 
            className="text-white py-32 px-6 text-center relative overflow-hidden border-b-[12px] border-red-600 shadow-2xl bg-cover bg-center" 
            style={{ backgroundImage: `url(${pozadiObrazky[indexPozadi]})` }}
          >
            <div className="absolute inset-0 bg-slate-900/40 z-0 transition-opacity duration-1000"></div>
            <div className="max-w-4xl mx-auto relative z-10">
              <span className="bg-red-600 text-white px-4 py-1.5 rounded-full font-black text-xs uppercase tracking-widest mb-6 inline-block shadow-lg">oficiální statistiky</span>
              <h1 className="text-6xl md:text-8xl font-black mb-6 uppercase italic tracking-tighter drop-shadow-2xl">vstupte do světa <span className="text-red-500">florbalu</span></h1>
              <p className="text-xl md:text-2xl text-slate-200 font-medium leading-relaxed max-w-3xl mx-auto drop-shadow-md opacity-95">kompletní data, detailní soupisky a informace o předních českých klubech.</p>
            </div>
          </section>

          {/* Sekce s kartami týmů */}
          <section className="max-w-7xl mx-auto w-full p-6 py-20 bg-slate-50">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 uppercase italic tracking-tighter">zvolte tým k zobrazení</h2>
              <div className="w-24 h-2 bg-red-500 mx-auto mt-6 rounded-full"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {tymy.map(t => (
                <div 
                  key={t.id} 
                  onClick={() => vybratTymAUpdateHistorie(t)} 
                  className="bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden group border border-slate-200 transform hover:-translate-y-2 flex flex-col h-full"
                >
                  <div className="h-6 w-full" style={{ backgroundColor: t.barva_hlavni }}></div>
                  <div className="p-8 flex-1 flex flex-col text-slate-800">
                    <h3 className="text-3xl font-black mb-2 group-hover:text-red-600 transition-colors uppercase italic tracking-tight">{t.nazev}</h3>
                    <p className="text-slate-500 font-bold text-sm uppercase tracking-widest mb-6 text-slate-400">trenér: {t.trener}</p>
                    <div className="mt-auto pt-6 border-t border-slate-100 flex items-center justify-between text-sm font-bold text-slate-500">
                      <span className="flex items-center gap-2 truncate pr-4 text-slate-600"><MapPin className="w-4 h-4 text-red-500 shrink-0" /> {t.hala}</span>
                      <span className="bg-slate-100 text-slate-700 px-4 py-2 rounded-xl group-hover:bg-red-50 group-hover:text-red-600 transition-colors whitespace-nowrap flex items-center gap-1">zobrazit <ChevronRight className="w-4 h-4" /></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Oddělená sekce pro administraci (přidávání hráčů) */}
          <section className="w-full bg-slate-200/50 border-t border-slate-200 pt-16">
            <div className="max-w-7xl mx-auto px-6">
              <div className="text-center mb-6">
                <h2 className="text-3xl font-black text-slate-400 uppercase tracking-widest opacity-50 italic italic tracking-tighter">Administrace hráčů</h2>
              </div>
              <AdminSekce tymy={tymy} onHracPridan={nacistHrace} />
            </div>
          </section>
        </div>

      ) : (
        /* detail vybraného týmu */
        <>
          <header 
            style={{ backgroundColor: vybranyTym.barva_hlavni, color: vybranyTym.barva_textu }} 
            className="py-24 px-4 text-center transition-all duration-700 shadow-inner relative overflow-hidden"
          >
            <div className="relative z-10">
              <h1 className="text-7xl font-black mb-6 uppercase italic drop-shadow-2xl tracking-tight leading-none">{vybranyTym.plny_nazev}</h1>
              <p className="max-w-3xl mx-auto text-xl opacity-95 font-medium leading-relaxed bg-black/10 p-6 rounded-2xl backdrop-blur-sm">{vybranyTym.historie}</p>
            </div>
          </header>

          <main className="max-w-7xl mx-auto w-full p-6 -mt-12 relative z-20 flex-1">
            <div className="grid md:grid-cols-2 gap-8 mb-16">
                <div className="bg-white p-8 rounded-3xl shadow-xl border-b-8 transition-transform hover:-translate-y-1" style={{borderColor: vybranyTym.barva_hlavni}}>
                    <h3 className="text-slate-400 uppercase text-xs font-black mb-2 tracking-widest">hlavní trenér</h3>
                    <p className="text-3xl font-black text-slate-800">{vybranyTym.trener}</p>
                </div>
                <div className="bg-white p-8 rounded-3xl shadow-xl border-b-8 transition-transform hover:-translate-y-1" style={{borderColor: vybranyTym.barva_hlavni}}>
                    <h3 className="text-slate-400 uppercase text-xs font-black mb-2 tracking-widest">domácí hala</h3>
                    <p className="text-3xl font-black text-slate-800 flex items-center gap-2"><MapPin className="w-7 h-7 text-red-500" />{vybranyTym.hala}</p>
                </div>
            </div>

            <FiltrListu 
              hledani={hledani} 
              setHledani={setHledani} 
              razeni={razeni} 
              zmenitRazeni={zmenitRazeni} 
              pocetHracu={filtrovaniASerazeniHraci.length} 
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mb-20">
              {filtrovaniASerazeniHraci.map(h => (
                <div 
                  key={h.id} 
                  onClick={() => setVybranyHrac(h)} 
                  className="bg-white p-6 rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 flex items-center gap-5 group border border-slate-100 cursor-pointer transform hover:scale-105 active:scale-95"
                >
                  <div className="relative shrink-0">
                    <img src={h.fotka_url || `https://ui-avatars.com/api/?background=cbd5e1&color=64748b&bold=true&name=${h.jmeno.replace(' ', '+')}`} className="w-20 h-20 rounded-full border-4 border-slate-50 shadow-md object-cover bg-slate-100" alt={h.jmeno} />
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: vybranyTym.barva_hlavni }}></div>
                  </div>

                  <div className="flex-1 overflow-hidden">
                    <h4 className="font-black text-xl text-slate-900 leading-tight group-hover:text-red-600 transition-colors truncate">{h.jmeno}</h4>
                    <p className="text-slate-400 text-sm font-bold uppercase tracking-wide mt-1">{h.pozice}</p>
                    <div className="mt-3 flex items-center">
                      <span className="text-sm font-black px-3 py-1 rounded-lg" style={{ backgroundColor: `${vybranyTym.barva_hlavni}20`, color: vybranyTym.barva_hlavni }}>GÓLY: {h.goly}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </main>
        </>
      )}

      {/* Modal detailu hráče s podporou pro smazání i úpravu */}
      {vybranyHrac && (
        <HracDetail 
          hrac={vybranyHrac} 
          tym={vybranyTym} 
          zavrit={() => setVybranyHrac(null)} 
          onHracSmazan={nacistHrace}
          onHracUpraven={nacistHrace}
        />
      )}

      {/* Patička webu */}
      <footer className="bg-slate-900 text-slate-500 py-12 text-center mt-auto border-t border-slate-800 relative z-10">
        <p className="font-bold uppercase tracking-widest text-xs">© 2026 Florbalové Česko</p>
      </footer>
    </div>
  );
}

export default App;