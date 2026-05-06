import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { RenstraData } from "../services/geminiService";

export function exportToExcel(data: RenstraData, fileName: string = "ekstraksi_renstra.xlsx") {
  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data.sasaranStrategis), "Sasaran Strategis");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data.ikuSasaranOPD), "IKU Sasaran");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data.programStrategis), "Program Strategis");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data.ikuProgramOPD), "IKU Program");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([{ tujuan: data.tujuanStrategis }]), "Tujuan Strategis");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([{ tujuan: data.tujuanOperasional }]), "Tujuan Operasional");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data.programOperasional), "Program Operasional");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data.kegiatanUtama), "Kegiatan Utama");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data.subKegiatanUtama), "Sub Kegiatan Utama");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data.keluaranSubKegiatan), "Keluaran Sub Kegiatan");

  XLSX.writeFile(wb, fileName);
}

export function exportToPDF(data: RenstraData, fileName: string = "ekstraksi_renstra.pdf") {
  const doc = new jsPDF();
  const title = "Hasil Ekstraksi Data Renstra";
  
  doc.setFontSize(18);
  doc.text(title, 14, 20);
  doc.setFontSize(10);
  doc.text(`Dibuat pada: ${new Date().toLocaleString()}`, 14, 28);

  let currentY = 40;

  const currentYear = new Date().getFullYear();
  const sections = [
    { title: "1. Sasaran Strategis", head: [["No", "Sasaran Strategis"]], body: data.sasaranStrategis.map(item => [item.no, item.content]) },
    { title: "2. IKU Sasaran OPD", head: [["No", "Indikator", `Target ${currentYear}`]], body: data.ikuSasaranOPD.map(item => [item.no, item.indicator, item.targetYear]) },
    { title: "3. Program Strategis", head: [["No", "Program Strategis"]], body: data.programStrategis.map(item => [item.no, item.content]) },
    { title: "4. IKU Program OPD", head: [["No", "Indikator", `Target ${currentYear}`]], body: data.ikuProgramOPD.map(item => [item.no, item.indicator, item.targetYear]) },
    { title: "5. Tujuan Strategis", head: [["Deskripsi"]], body: [[data.tujuanStrategis]] },
    { title: "6. Tujuan Operasional", head: [["Deskripsi"]], body: [[data.tujuanOperasional]] },
    { title: "7. Program Operasional", head: [["No", "Program Operasional"]], body: data.programOperasional.map(item => [item.no, item.content]) },
    { title: "8. Kegiatan Utama", head: [["No", "Kegiatan Utama"]], body: data.kegiatanUtama.map(item => [item.no, item.content]) },
    { title: "9. Sub Kegiatan Utama", head: [["No", "Sub Kegiatan Utama"]], body: data.subKegiatanUtama.map(item => [item.no, item.content]) },
    { title: "10. Keluaran/Hasil Sub Kegiatan", head: [["No", "Keluaran/Hasil", `Target ${currentYear}`]], body: data.keluaranSubKegiatan.map(item => [item.no, item.content, item.targetYear]) },
  ];

  sections.forEach((section) => {
    if (currentY > 250) { doc.addPage(); currentY = 20; }
    doc.setFontSize(14);
    doc.text(section.title, 14, currentY);
    autoTable(doc, {
      startY: currentY + 5,
      head: section.head,
      body: section.body,
      theme: 'grid',
      headStyles: { fillColor: [26, 26, 26] as any }
    });
    currentY = (doc as any).lastAutoTable.finalY + 15;
  });

  doc.save(fileName);
}
