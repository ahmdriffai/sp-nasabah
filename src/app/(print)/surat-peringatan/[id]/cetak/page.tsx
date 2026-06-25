export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { PrintButtons } from "./print-buttons";

function formatTanggal(date: Date): string {
  return date.toLocaleDateString("id-ID", { dateStyle: "long" });
}

export default async function CetakSPPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sp = await prisma.suratPeringatan.findUnique({
    where: { id },
    include: { nasabah: true },
  });

  if (!sp) notFound();

  const tanggalSurat = formatTanggal(sp.tanggalSurat);
  const tanggalJatuhTempo = formatTanggal(sp.tanggalJatuhTempo);
  const rincianKewajiban = [
    ["Nomor Rekening", sp.nasabah.nomorRekening],
    // ["Jenis Fasilitas", "-"],
    // ["Tanggal Akad Kredit", "-"],
    ["Tanggal Jatuh Tempo", tanggalJatuhTempo],
    // ["Suku Bunga", "-"],
    ["Kolektibilitas pinjaman", sp.jenis],
    // ["Plafond Pinjaman", "-"],
    // ["Baki Debet", "-"],
    // ["Tunggakan pokok", "-"],
    // ["Tunggakan bunga", "-"],
    // ["Biaya Administrasi", "-"],
    // ["TOTAL KEWAJIBAN", "-"],
  ];

  return (
    <>
      <style>{`
        @media print {
          body { margin: 0; }
          .no-print { display: none !important; }
          @page { margin: 2cm 2.2cm; size: A4; }
        }
        body { font-family: 'Arial', serif; font-size: 12pt; line-height: 1.25; color: #000; }
      `}</style>

      <PrintButtons />

      <div className="mx-auto min-h-[297mm] max-w-[210mm] bg-white px-[2.2cm] py-[2cm] text-[12pt] print:p-0">
        <div className="mb-10 space-y-1">
          <p>Wonosobo, {tanggalSurat}</p>
          <p>
            <span className="inline-block w-20">Nomor</span>: {sp.nomorSurat}
          </p>
          <p>
            <span className="inline-block w-20">Lamp.</span>: -
          </p>
          <p>
            <span className="inline-block w-20">Hal</span>: Surat Pemberitahuan
          </p>
        </div>

        <div className="mb-8 ml-1 w-[58%]">
          <p>KepadaYth.</p>
          <p className="font-bold uppercase">{sp.nasabah.nama}</p>
          {sp.nasabah.alamat && (
            <p className="whitespace-pre-line">{sp.nasabah.alamat}</p>
          )}
        </div>

        <p className="mb-5 font-bold text-justify ">
          Surat Perjanjian Kredit No {sp.nasabah.nomorRekening} Tanggal -{" "}
          {sp.nasabah.updatedAt.toLocaleDateString("id-ID", {
            dateStyle: "long",
          })}
        </p>

        <p className="mb-5 text-justify">
          Menunjuk Surat perjanjian kredit tersebut diatas dengan ini kami
          sampaikan bahwa berdasarkan catatan administrasi yang ada pada PT BPR
          Bank Wonosobo (PERSERODA), berikut kami sampaikan kewajiban kredit
          Saudara posisi tanggal {tanggalSurat} untuk segera diselesaikan dengan
          rincian sebagai berikut :
        </p>

        <table className="mb-5 w-full border-collapse text-[12pt]">
          <tbody>
            {rincianKewajiban.map(([label, value]) => (
              <tr key={label}>
                <td
                  className={`w-[45%] py-0.5 pr-4 align-top ${
                    label === "TOTAL KEWAJIBAN" ? "font-bold" : ""
                  }`}
                >
                  {label}
                </td>
                <td
                  className={`py-0.5 align-top ${
                    label === "TOTAL KEWAJIBAN" ? "font-bold" : ""
                  }`}
                >
                  {value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mb-4 text-justify">
          Catatan : Kewajiban tersebut diatas belum termasuk bunga, denda dan
          biaya lain yang akan timbul kemudian hari.
        </p>

        <p className="mb-4 text-justify">
          Mengingat sampai saat ini kami belum mendapatkan kepastian
          penyelesaian/pembayaran kewajiban sebagaimana tercatat di atas, maka
          diharap Saudara untuk segera menyelesaikan/melunasi kewajiban tersebut
          selambat-lambatnya tanggal {tanggalJatuhTempo}.
        </p>

        <p className="mb-4 text-justify">
          Keterangan: {sp.alasan}
          {sp.hariKeterlambatan > 0
            ? ` Keterlambatan pembayaran telah mencapai ${sp.hariKeterlambatan} hari.`
            : ""}
        </p>

        {sp.catatan && <p className="mb-4 text-justify">{sp.catatan}</p>}

        <p className="mb-10 text-justify">
          Demikian, atas perhatian dan kerjasama saudara kami sampaikan
          terimakasih.
        </p>

        <div className="mt-8 float-end text-center">
          <p className="font-bold">PT BPR BANK WONOSOBO (PERSERODA)</p>
          <div className="h-28" />
          <p>{sp.approvedBy ?? "Rifqy Dewangga, S.H"}</p>
          <p>Kepala Divisi Kredit</p>
        </div>
      </div>
    </>
  );
}
