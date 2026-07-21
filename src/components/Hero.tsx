import { Search, Sparkles, CheckCircle2 } from 'lucide-react';

interface HeroProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export default function Hero({ searchQuery, onSearchChange }: HeroProps) {
  return (
    <section className="relative overflow-hidden py-12 md:py-20 lg:py-28 bg-gradient-to-b from-[#f5f5f7] via-[#fbfbfd] to-white">
      {/* Decorative subtle ambient glows */}
      <div className="absolute top-0 right-1/4 w-[300px] h-[300px] bg-emerald-300/10 rounded-full filter blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-1/4 w-[400px] h-[400px] bg-orange-200/10 rounded-full filter blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Text Editorial Content */}
          <div className="lg:col-span-7 flex flex-col items-start text-left space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-800 font-mono text-[10px] uppercase tracking-widest font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-spin" />
              <span>Butik Buah Premium Terpilih</span>
            </div>

            <h2 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-gray-900 tracking-tight leading-none">
              Kelezatan Alami,<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">
                Kemewahan Sejati.
              </span>
            </h2>

            <p className="font-sans text-gray-500 text-base sm:text-lg max-w-xl leading-relaxed">
              Dipetik langsung dari perkebunan organik pilihan, dikurasi dengan standar mutu tertinggi untuk menghadirkan rasa murni yang eksklusif langsung ke pintu rumah Anda.
            </p>

            {/* Smart Search box in Hero */}
            <div className="w-full max-w-md relative mt-4 group">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-emerald-600 transition-colors">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                placeholder="Cari buah premium favoritmu..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-2xl pl-12 pr-4 py-4 text-base shadow-sm focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-sans"
                id="hero-search-input"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600 cursor-pointer px-2 py-1 rounded-md hover:bg-gray-50"
                >
                  Batal
                </button>
              )}
            </div>

            {/* Core Selling Points */}
            <div className="flex flex-wrap gap-x-6 gap-y-3 pt-4 text-xs font-medium text-gray-600">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                100% Organik & Segar
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Tanpa Pengawet Buatan
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Garansi Puas atau Ganti Baru
              </span>
            </div>
          </div>

          {/* Premium High-Resolution Graphics Container (Apple-like hero layout) */}
          <div className="lg:col-span-5 relative w-full h-[300px] sm:h-[400px] flex items-center justify-center">
            {/* Soft geometric circle backdrop */}
            <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center" />
            <div className="absolute w-56 h-56 sm:w-72 sm:h-72 rounded-full bg-orange-500/5 border border-orange-500/10 flex items-center justify-center" />

            {/* Main Visual Image Card with glassmorphism tag overlay */}
            <div className="relative z-10 w-full max-w-[360px] rounded-3xl overflow-hidden shadow-2xl border border-white/40 group hover:scale-[1.02] transition-all duration-500">
              <img
                src="https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?auto=format&fit=crop&q=80&w=600"
                alt="Premium Fruits Assortment"
                className="w-full h-[280px] sm:h-[350px] object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              
              {/* Floating Glassmorphism Badges */}
              <div className="absolute bottom-4 left-4 right-4 glass rounded-2xl p-4 border border-white/20 shadow-lg flex items-center justify-between">
                <div className="text-left">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-emerald-600 font-bold block">
                    Penawaran Spesial
                  </span>
                  <span className="font-display font-bold text-gray-900 text-sm block">
                    Muscat Muscatel
                  </span>
                </div>
                <div className="bg-emerald-600 text-white font-mono text-xs font-bold px-3 py-1.5 rounded-xl">
                  Diskon 20%
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
