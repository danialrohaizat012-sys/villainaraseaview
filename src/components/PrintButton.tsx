"use client";
export function PrintButton() {
  return <button className="btn-dark" onClick={() => window.print()}>Cetak / Simpan PDF</button>;
}
