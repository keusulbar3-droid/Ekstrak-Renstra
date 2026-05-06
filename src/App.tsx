/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, ChangeEvent } from "react";
import { 
  Upload, 
  FileText, 
  Loader2, 
  Table as TableIcon, 
  CheckCircle2, 
  AlertCircle,
  ArrowRight,
  ChevronRight,
  Plus,
  ClipboardPaste,
  Download
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { extractRenstraData, RenstraData } from "./services/geminiService";
import { exportToExcel, exportToPDF } from "./lib/exportUtils";

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<RenstraData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [view, setView] = useState<"dashboard" | "visualization">("dashboard");

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const toBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = (reader.result as string).split(",")[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleProcess = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);
    setData(null);

    try {
      const base64 = await toBase64(file);
      const extractedData = await extractRenstraData(base64, file.type);
      setData(extractedData);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to extract data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const currentYear = new Date().getFullYear();
  return (
    <div id="app-root" className="min-h-screen bg-editorial-bg text-editorial-ink font-sans p-6 md:p-10 flex flex-col">
      {/* Header Section */}
      <header id="header" className="border-b-2 border-black pb-8 mb-10 flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
          <h1 id="app-title" className="text-5xl md:text-7xl font-serif font-black uppercase leading-[0.85] tracking-tighter">
            Ekstraktor<br />Renstra
          </h1>
          <p id="app-subtitle" className="mt-4 text-xs font-black tracking-[0.2em] uppercase opacity-70">
            Alat Analisis Strategis PDF Otomatis
          </p>
        </div>
          <div className="text-right">
          <div className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-50">Dokumen Aktif</div>
          <div className="text-xl font-serif italic font-bold">
            {file ? file.name : "Belum ada dokumen"}
          </div>
        </div>
      </header>

      <main id="main-grid" className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 min-h-0">
        {/* Sidebar Controls */}
        <aside id="sidebar" className="md:col-span-3 border-b md:border-b-0 md:border-r border-black/10 pb-8 md:pb-0 md:pr-10 space-y-8">
          <label 
            id="drop-zone"
            className={`
              relative cursor-pointer block border-2 border-dashed aspect-square transition-all duration-300
              ${file ? 'border-black bg-white shadow-xl shadow-black/5 scale-[1.02]' : 'border-black/20 bg-white/50 hover:border-black/40 hover:bg-white'}
            `}
          >
            <input type="file" accept=".pdf" className="hidden" onChange={onFileChange} />
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              <div className={`
                w-12 h-12 border-2 border-black rounded-full flex items-center justify-center mb-4 transition-transform duration-300
                ${file ? 'bg-black text-white' : 'bg-transparent text-black'}
              `}>
                {file ? <CheckCircle2 className="w-6 h-6" /> : <Plus className="w-8 h-8" />}
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest">
                {file ? "Ganti PDF" : "Unggah PDF Renstra"}
              </p>
              {!file && <p className="text-[9px] opacity-40 mt-1 uppercase font-bold">Klik atau drag di sini</p>}
            </div>
          </label>

          <div className="space-y-4">
             <button
              id="view-dashboard-btn"
              onClick={() => setView("dashboard")}
              className={`
                w-full h-10 px-4 flex items-center justify-between text-[9px] font-black uppercase tracking-widest transition-all
                ${view === 'dashboard' ? 'bg-black text-white' : 'hover:bg-neutral-100 text-black border border-black/10'}
              `}
            >
              01/ Dashboard Data
              <TableIcon className="w-3 h-3" />
            </button>
            <button
              id="view-viz-btn"
              onClick={() => setView("visualization")}
              className={`
                w-full h-10 px-4 flex items-center justify-between text-[9px] font-black uppercase tracking-widest transition-all
                ${view === 'visualization' ? 'bg-black text-white' : 'hover:bg-neutral-100 text-black border border-black/10'}
              `}
            >
              02/ Visualisasi Koneksi
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-4">
            <button
              id="process-btn"
              onClick={handleProcess}
              disabled={!file || loading}
              className={`
                w-full h-16 bg-black text-white font-black uppercase text-[10px] tracking-[0.2em] transition-all
                ${!file || loading 
                  ? 'opacity-20 cursor-not-allowed' 
                  : 'hover:bg-neutral-800 hover:-translate-y-1 active:translate-y-0 shadow-lg shadow-black/10'}
              `}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Menganalisis...
                </div>
              ) : (
                "Mulai Ekstraksi"
              )}
            </button>
            
            {data && (
              <button 
                id="reset-btn"
                onClick={() => { setFile(null); setData(null); }}
                className="w-full h-12 border border-black/10 bg-white/50 text-[10px] font-black uppercase tracking-[0.2em] opacity-60 hover:opacity-100 transition-opacity"
              >
                Reset Sistem
              </button>
            )}

            {file && (
              <div className="p-5 bg-white border border-black/5 divide-y divide-black/5">
                <div className="pb-3 text-[9px] font-black uppercase tracking-widest text-neutral-400">Metadata Berkas</div>
                <div className="py-2 flex justify-between text-[11px] font-medium">
                  <span className="opacity-50 uppercase">Tipe:</span> 
                  <span className="uppercase">PDF</span>
                </div>
                <div className="py-2 flex justify-between text-[11px] font-medium">
                  <span className="opacity-50 uppercase">Ukuran:</span> 
                  <span>{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main Data Output */}
        <div id="content-area" className="md:col-span-9 flex flex-col min-h-0 overflow-y-auto pr-2">
          {error && (
            <motion.div 
              id="error-msg"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-black text-white p-6 mb-8 flex items-start gap-4"
            >
              <AlertCircle className="w-6 h-6 shrink-0 text-red-500" />
              <div>
                <h5 className="font-black text-xs uppercase tracking-widest mb-1">Gagal Sistem</h5>
                <p className="text-sm opacity-80">{error}</p>
              </div>
            </motion.div>
          )}

          {!data && !loading && (
            <div id="empty-state" className="h-full flex items-center justify-center py-20">
              <div className="text-center max-w-md">
                <FileText className="w-16 h-16 mx-auto mb-6 opacity-10" />
                <h3 className="text-2xl font-serif font-bold italic mb-3">Menunggu input dokumen</h3>
                <p className="text-sm text-slate-500 leading-relaxed uppercase tracking-tighter font-bold">
                  Sistem siap mengekstraksi Sasaran, Tujuan, IKU, Program, dan Kegiatan. Silakan unggah PDF untuk memulai analisis.
                </p>
              </div>
            </div>
          )}

          {loading && (
            <div className="h-full flex flex-col items-center justify-center py-20 space-y-6">
              <Loader2 className="w-12 h-12 animate-spin text-black" />
              <div className="text-center">
                <div className="text-[10px] font-black uppercase tracking-[0.3em] animate-pulse">Memproses Neural Engine</div>
                <div className="text-xs opacity-50 mt-1 uppercase font-bold">Memetakan struktur data dari OCR...</div>
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            {data && view === "dashboard" && (
              <motion.div 
                key="dashboard"
                id="results"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-12 pb-20"
              >
                <div className="flex items-center justify-between border-b border-black/10 pb-4">
                  <div className="flex items-center gap-3">
                    <TableIcon className="w-5 h-5" />
                    <h3 className="text-xs font-black uppercase tracking-[0.25em]">Hasil Ekstraksi Strategis & Operasional</h3>
                  </div>
                  <div className="text-[10px] font-bold opacity-40 uppercase tracking-widest">
                    Output Model v2.1
                  </div>
                </div>

                {/* 1. Tujuan Strategis */}
                <section id="section-tujuan-strategis">
                  <div className="bg-editorial-ink text-white px-4 py-2 mb-4">
                    <h4 className="text-[10px] font-black uppercase tracking-widest">01 / Tujuan Strategis</h4>
                  </div>
                  <div className="bg-white border border-black p-8 italic font-serif text-xl border-l-[12px] border-l-blue-600 shadow-lg">
                    "{data.tujuanStrategis}"
                  </div>
                </section>

                {/* 2. Sasaran Strategis */}
                <section id="section-sasaran-strategis">
                  <div className="bg-editorial-ink text-white px-4 py-2 flex items-center justify-between mb-4">
                    <h4 className="text-[10px] font-black uppercase tracking-widest">02 / Sasaran Strategis</h4>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-4">
                    {data.sasaranStrategis.map((item, idx) => (
                      <div key={idx} className="bg-white border border-black p-6 group transition-all hover:bg-neutral-50">
                        <div className="flex gap-6">
                          <span className="text-xs font-black font-mono pt-1 opacity-20 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            SS_{item.no.toString().padStart(2, '0')}
                          </span>
                          <p className="text-lg md:text-xl font-serif font-black italic">
                            {item.content}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* 3. IKU Sasaran OPD */}
                <section id="section-iku-sasaran">
                  <div className="bg-editorial-ink text-white px-4 py-2 flex items-center justify-between mb-4">
                    <h4 className="text-[10px] font-black uppercase tracking-widest">03 / IKU Sasaran OPD</h4>
                    <span className="text-[10px] font-bold opacity-50 uppercase tracking-widest">Target {currentYear}</span>
                  </div>
                  
                  <div className="bg-white border border-black divide-y divide-black/10">
                    <div className="grid grid-cols-12 gap-px bg-black text-[9px] font-black uppercase tracking-widest">
                      <div className="col-span-1 bg-neutral-100 p-3">No</div>
                      <div className="col-span-9 bg-neutral-100 p-3 border-l border-black/5">Indikator Kinerja Sasaran</div>
                      <div className="col-span-2 bg-neutral-100 p-3 text-right border-l border-black/5">Target</div>
                    </div>
                    {data.ikuSasaranOPD.map((item, idx) => (
                      <div key={idx} className="grid grid-cols-12 items-center hover:bg-neutral-50 transition-colors">
                        <div className="col-span-1 p-4 text-[10px] font-black opacity-30">{item.no}</div>
                        <div className="col-span-9 p-4 text-xs font-bold leading-relaxed">{item.indicator}</div>
                        <div className="col-span-2 p-4 text-right">
                          <span className="text-sm font-serif font-black italic">{item.targetYear}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* 4. Program Strategis */}
                <section id="section-program-strategis">
                  <div className="bg-editorial-ink text-white px-4 py-2 mb-4">
                    <h4 className="text-[10px] font-black uppercase tracking-widest">04 / Program Strategis</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {data.programStrategis.map((item, idx) => (
                      <div key={idx} className="bg-white border border-black p-5 relative overflow-hidden group hover:bg-neutral-50">
                        <div className="absolute top-0 right-0 p-3 opacity-5 text-[40px] font-serif font-black pointer-events-none group-hover:opacity-10 transition-opacity">
                          {item.no}
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-30 mb-2">Program {item.no}</p>
                        <p className="text-sm font-bold leading-relaxed">
                          {item.content}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* 5. IKU Program OPD */}
                <section id="section-iku-program">
                  <div className="bg-editorial-ink text-white px-4 py-2 flex items-center justify-between mb-4">
                    <h4 className="text-[10px] font-black uppercase tracking-widest">05 / IKU Program OPD</h4>
                  </div>
                  <div className="bg-white border border-black overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-black text-[9px] font-black uppercase tracking-[0.2em] bg-neutral-100">
                          <th className="p-4 border-r border-black/5 w-12">#</th>
                          <th className="p-4 border-r border-black/5">Indikator Kinerja Program</th>
                          <th className="p-4 text-right">Target {currentYear}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/5">
                        {data.ikuProgramOPD.map((item, idx) => (
                          <tr key={idx} className="hover:bg-neutral-50 transition-colors">
                            <td className="p-4 border-r border-black/5 text-[10px] font-black">{item.no}</td>
                            <td className="p-4 text-xs font-bold">{item.indicator}</td>
                            <td className="p-4 text-right text-sm font-serif font-black italic">{item.targetYear}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* 6. Tujuan Operasional */}
                <section id="section-tujuan-operasional">
                  <div className="bg-editorial-ink text-white px-4 py-2 mb-4">
                    <h4 className="text-[10px] font-black uppercase tracking-widest">06 / Tujuan Operasional</h4>
                  </div>
                  <div className="bg-white border border-black p-8 italic font-serif text-xl border-l-[12px] shadow-lg">
                    "{data.tujuanOperasional}"
                  </div>
                </section>

                {/* 7. Program Operasional */}
                <section id="section-program-operasional">
                  <div className="bg-editorial-ink text-white px-4 py-2 mb-4">
                    <h4 className="text-[10px] font-black uppercase tracking-widest">07 / Program Operasional</h4>
                  </div>
                  <div className="bg-white border border-black divide-y divide-black/10">
                    <div className="grid grid-cols-12 bg-neutral-100 text-[9px] font-black uppercase tracking-widest border-b border-black">
                      <div className="col-span-1 p-3">No</div>
                      <div className="col-span-11 p-3 border-l border-black/5">Nama Program</div>
                    </div>
                    {data.programOperasional.map((item, idx) => (
                      <div key={idx} className="grid grid-cols-12 items-center hover:bg-neutral-50 transition-colors">
                        <div className="col-span-1 p-4 text-[10px] font-black">{item.no}</div>
                        <div className="col-span-11 p-4 text-sm font-bold uppercase tracking-tight">{item.content}</div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button className="text-[9px] font-black uppercase tracking-widest px-4 py-2 bg-black text-white hover:bg-neutral-800 transition-colors flex items-center gap-2">
                      <Plus className="w-3 h-3" /> TAMBAH PROGRAM
                    </button>
                    <button className="text-[9px] font-black uppercase tracking-widest px-4 py-2 border-2 border-black hover:bg-neutral-100 transition-colors flex items-center gap-2">
                       <ClipboardPaste className="w-3 h-3" /> SALIN DARI EXCEL
                    </button>
                  </div>
                </section>

                {/* 8. Kegiatan Utama */}
                <section id="section-kegiatan-utama">
                  <div className="bg-editorial-ink text-white px-4 py-2 mb-4 flex justify-between items-center">
                    <h4 className="text-[10px] font-black uppercase tracking-widest">08 / Kegiatan Utama</h4>
                    <span className="bg-white/20 px-2 py-0.5 rounded text-[8px] font-black">{data.kegiatanUtama.length} TOTAL</span>
                  </div>
                  <div className="bg-white border border-black divide-y divide-black/5">
                    <div className="grid grid-cols-12 bg-neutral-100 text-[9px] font-black uppercase tracking-widest border-b border-black">
                      <div className="col-span-1 p-3">No</div>
                      <div className="col-span-11 p-3 border-l border-black/5">Nama Kegiatan</div>
                    </div>
                    {data.kegiatanUtama.map((item, idx) => (
                      <div key={idx} className="grid grid-cols-12 items-center hover:bg-neutral-50 transition-colors">
                        <div className="col-span-1 p-4 text-[10px] font-black">{item.no}</div>
                        <div className="col-span-11 p-4 text-sm font-medium">{item.content}</div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* 9. Sub Kegiatan Utama */}
                <section id="section-sub-kegiatan">
                  <div className="bg-editorial-ink text-white px-4 py-2 mb-4 flex justify-between items-center">
                    <h4 className="text-[10px] font-black uppercase tracking-widest">09 / Seluruh Sub Kegiatan</h4>
                    <span className="bg-white/20 px-2 py-0.5 rounded text-[8px] font-black">{data.subKegiatanUtama.length} TOTAL</span>
                  </div>
                  <div className="bg-white border border-black divide-y divide-black/5">
                    <div className="grid grid-cols-12 bg-neutral-100 text-[9px] font-black uppercase tracking-widest border-b border-black">
                      <div className="col-span-1 p-3">No</div>
                      <div className="col-span-7 p-3 border-l border-black/5">Nama Subkegiatan</div>
                      <div className="col-span-4 p-3 border-l border-black/5">Indikator & Target</div>
                    </div>
                    {data.subKegiatanUtama.map((item, idx) => {
                      const keluaran = data.keluaranSubKegiatan.find(k => k.no === item.no);
                      return (
                        <div key={idx} className="grid grid-cols-12 items-center hover:bg-neutral-50 transition-colors group">
                          <div className="col-span-1 p-4 text-[10px] font-black opacity-30 group-hover:opacity-100">{item.no}</div>
                          <div className="col-span-7 p-4 text-xs font-bold leading-tight">{item.content}</div>
                          <div className="col-span-4 p-4 border-l border-black/5">
                            {keluaran ? (
                              <div className="space-y-1">
                                <p className="text-[10px] opacity-70 italic">{keluaran.content}</p>
                                <p className="text-xs font-serif font-black">{keluaran.targetYear}</p>
                              </div>
                            ) : (
                              <span className="text-[8px] opacity-20 uppercase font-black">Data target tidak tersedia</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button className="text-[9px] font-black uppercase tracking-widest px-4 py-2 bg-black text-white hover:bg-neutral-800 transition-colors flex items-center gap-2">
                      <Plus className="w-3 h-3" /> TAMBAH SUBKEGIATAN
                    </button>
                    <button className="text-[9px] font-black uppercase tracking-widest px-4 py-2 border-2 border-black hover:bg-neutral-100 transition-colors flex items-center gap-2">
                       <ClipboardPaste className="w-3 h-3" /> SALIN DARI EXCEL
                    </button>
                  </div>
                </section>

                {/* 10. Keluaran/Hasil Sub Kegiatan */}
                <section id="section-keluaran-sub">
                   <div className="bg-editorial-ink text-white px-4 py-2 flex items-center justify-between mb-4">
                    <h4 className="text-[10px] font-black uppercase tracking-widest">10 / Keluaran/Hasil Sub Kegiatan</h4>
                    <div className="flex items-center gap-4">
                      <span className="bg-white/20 px-2 py-0.5 rounded text-[8px] font-black">{data.keluaranSubKegiatan.length} HASIL</span>
                      <span className="text-[10px] font-bold opacity-50 uppercase tracking-widest">{currentYear}</span>
                    </div>
                  </div>
                   <div className="bg-white border border-black overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-black text-[9px] font-black uppercase tracking-[0.2em] bg-neutral-100">
                          <th className="p-4 border-r border-black/5 w-12">No</th>
                          <th className="p-4 border-r border-black/5">Keluaran/Hasil Sub Kegiatan</th>
                          <th className="p-4 text-right">Target {currentYear}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/5">
                        {data.keluaranSubKegiatan.map((item, idx) => (
                          <tr key={idx} className="hover:bg-neutral-50 transition-colors">
                            <td className="p-4 border-r border-black/5 text-[10px] font-black">{item.no}</td>
                            <td className="p-4 text-xs font-medium">{item.content}</td>
                            <td className="p-4 text-right text-sm font-serif font-black italic">{item.targetYear}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <footer id="results-footer" className="mt-12 border-t-2 border-black pt-6 flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                  <div className="flex gap-6">
                    <button 
                      onClick={() => data && exportToExcel(data)}
                      className="underline hover:text-blue-600 transition-colors flex items-center gap-2"
                    >
                       <Download className="w-3 h-3" /> Ekspor Excel
                    </button>
                    <button 
                      onClick={() => data && exportToPDF(data)}
                      className="underline hover:text-blue-600 transition-colors flex items-center gap-2"
                    >
                       <Download className="w-3 h-3" /> Ekspor PDF
                    </button>
                    <button 
                      onClick={() => data && navigator.clipboard.writeText(JSON.stringify(data, null, 2))}
                      className="underline hover:text-blue-600 transition-colors"
                    >
                      Salin JSON
                    </button>
                  </div>
                  <div>Laporan Dibuat: {new Date().toLocaleDateString()}</div>
                </footer>
              </motion.div>
            )}

            {data && view === "visualization" && (
              <motion.div
                key="visualization"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-16 pb-20"
              >
                <div className="flex items-center justify-between border-b border-black/10 pb-4">
                  <div className="flex items-center gap-3">
                    <ArrowRight className="w-5 h-5" />
                    <h3 className="text-xs font-black uppercase tracking-[0.25em]">Peta Koneksi Strategis & Operasional</h3>
                  </div>
                </div>

                {/* Strategic Visualization */}
                <section>
                    <div className="bg-editorial-ink text-white px-4 py-2 mb-8">
                       <h4 className="text-[10px] font-black uppercase tracking-widest">Peta Strategis: Sasaran {"->"} IKU {"->"} Program</h4>
                    </div>
                  
                  <div className="space-y-12">
                    {data.strategicHierarchy.map((sasaran, sIdx) => (
                      <div key={sIdx} className="relative pl-8 border-l-2 border-black/10 space-y-6">
                        <div className="bg-white border-2 border-black p-4 inline-block max-w-xl relative">
                          <div className="absolute -left-[34px] top-4 w-8 h-0.5 bg-black"></div>
                          <span className="text-[9px] font-black uppercase opacity-40 block mb-1">Sasaran {sasaran.no}</span>
                          <p className="text-sm font-bold font-serif italic">{sasaran.content}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-4">
                          {/* Indicators */}
                          <div className="space-y-3">
                            <h5 className="text-[8px] font-black uppercase tracking-tighter opacity-40">IKU Sasaran</h5>
                            {sasaran.indicators?.map((ind, iIdx) => (
                              <div key={iIdx} className="bg-neutral-100 p-3 text-[10px] font-bold border-l-4 border-black">
                                {ind.indicator} <span className="float-right italic font-serif opacity-50">{ind.targetYear}</span>
                              </div>
                            ))}
                          </div>

                          {/* Programs */}
                          <div className="space-y-4">
                             <h5 className="text-[8px] font-black uppercase tracking-tighter opacity-40">Program Terkait</h5>
                             {sasaran.programs?.map((prog, pIdx) => (
                               <div key={pIdx} className="bg-white border border-black/20 p-3 space-y-2">
                                 <p className="text-[10px] font-black leading-tight uppercase tracking-tight">{prog.content}</p>
                                 <div className="space-y-1">
                                   {prog.indicators?.map((pi, piIdx) => (
                                     <div key={piIdx} className="text-[9px] opacity-60 flex justify-between gap-4 border-t border-black/5 pt-1">
                                       <span>{pi.indicator}</span>
                                       <span className="font-bold whitespace-nowrap">{pi.targetYear}</span>
                                     </div>
                                   ))}
                                 </div>
                               </div>
                             ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Operational Visualization */}
                <section>
                  <div className="bg-editorial-ink text-white px-4 py-2 mb-8">
                    <h4 className="text-[10px] font-black uppercase tracking-widest">Peta Operasional: Program {"->"} Kegiatan {"->"} Sub Kegiatan</h4>
                  </div>

                  <div className="space-y-16">
                    {data.operationalHierarchy.map((prog, pIdx) => (
                      <div key={pIdx} className="space-y-8">
                        <div className="bg-neutral-900 text-white p-6 inline-block w-full">
                          <span className="text-[8px] font-black tracking-widest opacity-40 block mb-1">PROGRAM OPERASIONAL {prog.programNo}</span>
                          <h5 className="text-lg font-bold uppercase leading-tight">{prog.programContent}</h5>
                        </div>

                        <div className="space-y-12 ml-6 border-l-2 border-dashed border-black/10 pl-10">
                          {prog.kegiatan?.map((keg, kIdx) => (
                            <div key={kIdx} className="relative">
                              <div className="absolute -left-[42px] top-6 w-10 h-px bg-black/20"></div>
                              <div className="bg-white border border-black p-4 mb-4 shadow-sm inline-block">
                                <span className="text-[8px] font-black opacity-30 block mb-1">KEGIATAN {keg.kegiatanNo}</span>
                                <p className="text-xs font-black uppercase tracking-tight">{keg.kegiatanContent}</p>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                                {keg.subKegiatan?.map((sub, sIdx) => (
                                  <div key={sIdx} className="bg-neutral-50 border border-black/5 p-4 flex flex-col justify-between group hover:border-black transition-colors">
                                    <div>
                                      <span className="text-[8px] font-black opacity-20 block mb-2">{sub.subNo}</span>
                                      <p className="text-[11px] font-medium leading-relaxed mb-4">{sub.subContent}</p>
                                    </div>
                                    <div className="space-y-2 border-t border-black/5 pt-3">
                                      {sub.outputs?.map((out, oIdx) => (
                                        <div key={oIdx} className="flex justify-between items-end gap-4">
                                          <span className="text-[9px] font-bold opacity-40 uppercase leading-none">Output</span>
                                          <span className="text-xs font-serif font-black italic">{out.targetYear}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <footer id="global-footer" className="mt-auto border-t border-black/5 py-8 flex flex-col md:flex-row justify-between items-center gap-4 text-[9px] font-black uppercase tracking-[0.3em] opacity-40">
        <div>Renstra Extractor AI Terminal v1.1.0</div>
        <div className="flex gap-6">
          <a href="#" className="hover:opacity-100 transition-opacity">Protokol</a>
          <a href="#" className="hover:opacity-100 transition-opacity">Keamanan</a>
          <a href="#" className="hover:opacity-100 transition-opacity">Endpoint</a>
        </div>
      </footer>
    </div>
  );

}
