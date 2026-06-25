"use client"

export function PrintButtons() {
  return (
    <div className="no-print fixed top-4 right-4 flex gap-2">
      <button
        onClick={() => window.print()}
        className="rounded bg-black px-4 py-2 text-sm text-white hover:bg-gray-800"
      >
        Cetak / Simpan PDF
      </button>
      <button
        onClick={() => window.close()}
        className="rounded border px-4 py-2 text-sm hover:bg-gray-50"
      >
        Tutup
      </button>
    </div>
  )
}
