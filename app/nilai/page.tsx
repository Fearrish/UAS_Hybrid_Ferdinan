"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Mahasiswa } from "@/types/mahasiswa";
import { NilaiMahasiswa } from "@/types/nilaiMahasiswa";
import {
  createNilaiMahasiswa,
  deleteNilaiMahasiswa,
  getMahasiswas,
  getNilaiMahasiswa,
  updateNilaiMahasiswa,
} from "@/lib/api";

export default function NilaiPage() {
  const [mahasiswas, setMahasiswas] = useState<Mahasiswa[]>([]);
  const [nilais, setNilais] = useState<NilaiMahasiswa[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // form state
  const [mahasiswaId, setMahasiswaId] = useState<string>("");
  const [mataKuliah, setMataKuliah] = useState<string>("");
  const [nilaiAkhir, setNilaiAkhir] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const selectedMahasiswa = useMemo(() => {
    const id = Number(mahasiswaId);
    if (!id) return null;
    return mahasiswas.find((m) => m.id === id) || null;
  }, [mahasiswaId, mahasiswas]);

  async function loadAll() {
    try {
      setLoading(true);
      setError(null);

      const [mhs, n] = await Promise.all([getMahasiswas(), getNilaiMahasiswa()]);
      setMahasiswas(mhs);
      setNilais(n);
    } catch (e: any) {
      console.error(e);
      setError(e?.message || "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function resetForm() {
    setMahasiswaId("");
    setMataKuliah("");
    setNilaiAkhir("");
    setEditingId(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!mahasiswaId || !mataKuliah || !nilaiAkhir) {
      alert("Semua field wajib diisi");
      return;
    }

    const mid = Number(mahasiswaId);
    const nilai = Number(nilaiAkhir);
    if (!mid || Number.isNaN(mid)) {
      alert("Mahasiswa wajib dipilih");
      return;
    }
    if (Number.isNaN(nilai)) {
      alert("Nilai akhir harus angka");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const payload = {
        mahasiswa_id: mid,
        mata_kuliah: mataKuliah,
        nilai_akhir: nilai,
      };

      if (editingId === null) {
        await createNilaiMahasiswa(payload);
      } else {
        await updateNilaiMahasiswa(editingId, payload);
      }

      resetForm();
      await loadAll();
    } catch (e: any) {
      console.error(e);
      alert(e?.message || "Gagal menyimpan");
    } finally {
      setSubmitting(false);
    }
  }

  function handleEditClick(n: NilaiMahasiswa) {
    setEditingId(n.id);
    setMahasiswaId(String(n.mahasiswa_id));
    setMataKuliah(n.mata_kuliah);
    setNilaiAkhir(String(n.nilai_akhir));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id: number) {
    if (!confirm("Yakin ingin menghapus nilai ini?")) return;
    try {
      await deleteNilaiMahasiswa(id);
      setNilais((prev) => prev.filter((x) => x.id !== id));
    } catch (e: any) {
      console.error(e);
      alert(e?.message || "Gagal menghapus");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-800">
              Nilai Mahasiswa
            </h1>
            <p className="text-sm text-slate-600">
              CRUD tabel ke-2 dengan relasi ke tabel <b>mahasiswas</b> (foreign
              key).
            </p>
          </div>

          <Link
            href="/"
            className="text-sm font-medium px-3 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-100"
          >
            ← Kembali
          </Link>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {/* Form */}
        <section className="mb-8 bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800">
              {editingId === null ? "Tambah Nilai" : "Edit Nilai"}
            </h2>
            {editingId !== null && (
              <span className="text-xs text-amber-600">
                Sedang mengedit ID: {editingId}
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">
                Mahasiswa
              </label>
              <select
                value={mahasiswaId}
                onChange={(e) => setMahasiswaId(e.target.value)}
                className="border rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">-- pilih mahasiswa --</option>
                {mahasiswas.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nim} - {m.nama}
                  </option>
                ))}
              </select>
              {selectedMahasiswa && (
                <p className="text-xs text-slate-500">
                  Prodi: {selectedMahasiswa.program_studi} • Angkatan: {selectedMahasiswa.angkatan}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">
                Mata Kuliah
              </label>
              <input
                type="text"
                value={mataKuliah}
                onChange={(e) => setMataKuliah(e.target.value)}
                className="border rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Contoh: Pemrograman Web Lanjutan"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">
                Nilai Akhir
              </label>
              <input
                type="number"
                value={nilaiAkhir}
                onChange={(e) => setNilaiAkhir(e.target.value)}
                className="border rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0 - 100"
              />
              <p className="text-xs text-slate-500">
                Grade dihitung otomatis di backend.
              </p>
            </div>

            <div className="md:col-span-2 flex justify-between pt-2 gap-2">
              {editingId !== null && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 rounded-md text-sm font-medium border border-slate-300 text-slate-700 hover:bg-slate-100"
                >
                  Batal Edit
                </button>
              )}
              <div className="flex-1" />
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-md text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting
                  ? editingId === null
                    ? "Menyimpan..."
                    : "Mengupdate..."
                  : editingId === null
                  ? "Simpan"
                  : "Update"}
              </button>
            </div>
          </form>
        </section>

        {/* Table */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-4 md:px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Daftar Nilai</h2>
            <button
              onClick={loadAll}
              className="text-sm font-medium px-3 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-100"
              disabled={loading}
            >
              {loading ? "Memuat..." : "Refresh"}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="text-left px-4 py-3 border-b">Mahasiswa</th>
                  <th className="text-left px-4 py-3 border-b">Mata Kuliah</th>
                  <th className="text-left px-4 py-3 border-b">Nilai</th>
                  <th className="text-left px-4 py-3 border-b">Grade</th>
                  <th className="text-right px-4 py-3 border-b">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {nilais.length === 0 ? (
                  <tr>
                    <td className="px-4 py-6 text-slate-500" colSpan={5}>
                      Belum ada data.
                    </td>
                  </tr>
                ) : (
                  nilais.map((n) => (
                    <tr key={n.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 border-b">
                        <div className="font-medium text-slate-800">
                          {n.mahasiswa?.nama || `Mahasiswa ID: ${n.mahasiswa_id}`}
                        </div>
                        <div className="text-xs text-slate-500">
                          {n.mahasiswa?.nim || ""}
                        </div>
                      </td>
                      <td className="px-4 py-3 border-b">{n.mata_kuliah}</td>
                      <td className="px-4 py-3 border-b">{n.nilai_akhir}</td>
                      <td className="px-4 py-3 border-b">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md border bg-slate-50">
                          {n.grade || "-"}
                        </span>
                      </td>
                      <td className="px-4 py-3 border-b text-right whitespace-nowrap">
                        <button
                          onClick={() => handleEditClick(n)}
                          className="px-3 py-1.5 rounded-md text-sm font-medium border border-slate-300 text-slate-700 hover:bg-slate-100 mr-2"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(n.id)}
                          className="px-3 py-1.5 rounded-md text-sm font-medium border border-rose-300 text-rose-700 hover:bg-rose-50"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}