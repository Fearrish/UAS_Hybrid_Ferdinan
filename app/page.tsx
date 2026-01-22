// app/page.tsx
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Mahasiswa } from "@/types/mahasiswa";
import {
  getMahasiswasPaginated,
  createMahasiswa,
  deleteMahasiswa,
  updateMahasiswa,
} from "@/lib/api";

export default function HomePage() {
  const [mahasiswas, setMahasiswas] = useState<Mahasiswa[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const limit = 10; // jumlah data per halaman
  const [totalPages, setTotalPages] = useState(1);


  // state form
  const [nim, setNim] = useState("");
  const [nama, setNama] = useState("");
  const [programStudi, setProgramStudi] = useState("");
  const [angkatan, setAngkatan] = useState("");

  const [submitting, setSubmitting] = useState(false);

  // state edit
  const [editingId, setEditingId] = useState<number | null>(null);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);

      const res = await getMahasiswasPaginated(page, limit);

      setMahasiswas(res.data);
      setTotalPages(res.meta.total_pages);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    loadData();
  }, [page]);


  function resetForm() {
    setNim("");
    setNama("");
    setProgramStudi("");
    setAngkatan("");
    setEditingId(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nim || !nama || !programStudi || !angkatan) {
      alert("Semua field wajib diisi");
      return;
    }

    const angkatanInt = parseInt(angkatan, 10);
    if (Number.isNaN(angkatanInt)) {
      alert("Angkatan harus berupa angka");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const payload = {
        nim,
        nama,
        program_studi: programStudi,
        angkatan: angkatanInt,
      };

      if (editingId === null) {
        // mode TAMBAH
        await createMahasiswa(payload);
      } else {
        // mode EDIT
        await updateMahasiswa(editingId, payload);
      }

      resetForm();
      await loadData();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Gagal menyimpan data");
    } finally {
      setSubmitting(false);
    }
  }

  function handleEditClick(mhs: Mahasiswa) {
    setEditingId(mhs.id);
    setNim(mhs.nim);
    setNama(mhs.nama);
    setProgramStudi(mhs.program_studi);
    setAngkatan(String(mhs.angkatan ?? ""));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleCancelEdit() {
    resetForm();
  }

  async function handleDelete(id: number) {
    if (!confirm("Yakin ingin menghapus data ini?")) return;

    try {
      await deleteMahasiswa(id);
      setMahasiswas((prev) => prev.filter((m) => m.id !== id));
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Gagal menghapus data");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <h1 className="text-2xl font-semibold text-slate-800">
            Data Mahasiswa
          </h1>
          <Link
            href="/nilai"
            className="text-sm font-medium px-3 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-100"
          >
            Kelola Nilai →
          </Link>
        </div>
        <p className="text-sm text-slate-600 mb-6">
          Contoh simple integrasi frontend Next.js dengan backend Go (Gin + GORM).
        </p>

        {/* Form Tambah / Edit */}
        <section className="mb-8 bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800">
              {editingId === null ? "Tambah Mahasiswa" : "Edit Mahasiswa"}
            </h2>
            {editingId !== null && (
              <span className="text-xs text-amber-600">
                Sedang mengedit ID: {editingId}
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">NIM</label>
              <input
                type="text"
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                className="border rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Masukkan NIM"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">Nama</label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="border rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Masukkan Nama"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">
                Program Studi
              </label>
              <input
                type="text"
                value={programStudi}
                onChange={(e) => setProgramStudi(e.target.value)}
                className="border rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Contoh: S1 Sistem Informasi"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">
                Angkatan
              </label>
              <input
                type="number"
                value={angkatan}
                onChange={(e) => setAngkatan(e.target.value)}
                className="border rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Contoh: 2024"
              />
            </div>

            <div className="md:col-span-2 flex justify-between pt-2 gap-2">
              {editingId !== null && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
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

        {/* List data */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800">
              Daftar Mahasiswa
            </h2>
            {loading && (
              <span className="text-xs text-slate-500">Memuat data...</span>
            )}
          </div>

          {error && (
            <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2">
              {error}
            </div>
          )}

          {mahasiswas.length === 0 && !loading ? (
            <p className="text-sm text-slate-500">Belum ada data mahasiswa.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm border border-slate-200">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="px-3 py-2 border-b text-left">ID</th>
                    <th className="px-3 py-2 border-b text-left">NIM</th>
                    <th className="px-3 py-2 border-b text-left">Nama</th>
                    <th className="px-3 py-2 border-b text-left">
                      Program Studi
                    </th>
                    <th className="px-3 py-2 border-b text-left">Angkatan</th>
                    <th className="px-3 py-2 border-b text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {mahasiswas.map((mhs) => (
                    <tr key={mhs.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2 border-b">{mhs.id}</td>
                      <td className="px-3 py-2 border-b">{mhs.nim}</td>
                      <td className="px-3 py-2 border-b">{mhs.nama}</td>
                      <td className="px-3 py-2 border-b">
                        {mhs.program_studi}
                      </td>
                      <td className="px-3 py-2 border-b">{mhs.angkatan}</td>
                      <td className="px-3 py-2 border-b text-center space-x-2">
                        <button
                          onClick={() => handleEditClick(mhs)}
                          className="px-2 py-1 text-xs rounded-md bg-amber-500 text-white hover:bg-amber-600"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(mhs.id)}
                          className="px-2 py-1 text-xs rounded-md bg-red-500 text-white hover:bg-red-600"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <span className="text-sm text-slate-600">
              Halaman {page} dari {totalPages}
            </span>

            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1 text-sm rounded-md border border-slate-300 disabled:opacity-50"
              >
                ← Prev
              </button>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 text-sm rounded-md border border-slate-300 disabled:opacity-50"
              >
                Next →
              </button>
            </div>
          </div>

        </section>
      </div>
    </main>
  );
}