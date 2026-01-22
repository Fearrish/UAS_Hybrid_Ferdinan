// lib/api.ts
import { Mahasiswa } from "@/types/mahasiswa";
import { NilaiMahasiswa } from "@/types/nilaiMahasiswa";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}


export async function getMahasiswasPaginated(
  page: number = 1,
  limit: number = 10
): Promise<PaginatedResponse<Mahasiswa>> {
  const res = await fetch(
    `${BASE_URL}/mahasiswas?page=${page}&limit=${limit}`,
    { cache: "no-store" }
  );

  if (!res.ok) {
    throw new Error(`Gagal mengambil mahasiswa: ${res.status}`);
  }

  const json = await res.json();

  if (!json || !Array.isArray(json.data) || !json.meta) {
    throw new Error("Format pagination /mahasiswas tidak valid");
  }

  return json as PaginatedResponse<Mahasiswa>;
}


// MAHASISWA
// Endpoint Go: /mahasiswas

export async function getMahasiswas(): Promise<Mahasiswa[]> {
  const res = await fetch(`${BASE_URL}/mahasiswas`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Gagal mengambil data, status: ${res.status}`);
  }

  const data = await res.json();
  console.log("RESPON /mahasiswas =>", data);

  if (Array.isArray(data)) return data as Mahasiswa[];
  if (Array.isArray((data as any).data)) return (data as any).data as Mahasiswa[];
  if (Array.isArray((data as any).mahasiswas))
    return (data as any).mahasiswas as Mahasiswa[];

  throw new Error("Format respons API /mahasiswas tidak sesuai (bukan array).");
}

export interface CreateMahasiswaPayload {
  nim: string;
  nama: string;
  program_studi: string;
  angkatan: number;
}

export async function createMahasiswa(
  payload: CreateMahasiswaPayload
): Promise<Mahasiswa> {
  const res = await fetch(`${BASE_URL}/mahasiswas`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gagal menambah mahasiswa: ${res.status} – ${text}`);
  }

  const data = await res.json();
  // backend Go biasanya mengembalikan {data: ...}
  if (data && typeof data === "object" && "data" in data) {
    return (data as any).data as Mahasiswa;
  }
  return data as Mahasiswa;
}



export async function updateMahasiswa(
  id: number,
  payload: CreateMahasiswaPayload
): Promise<void> {
  const res = await fetch(`${BASE_URL}/mahasiswas/${id}`, {
    method: "PUT", // ganti ke "PATCH" kalau di Go kamu pakai PATCH
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gagal mengubah mahasiswa: ${res.status} – ${text}`);
  }
}

export async function deleteMahasiswa(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/mahasiswas/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gagal menghapus mahasiswa: ${res.status} – ${text}`);
  }
}

// NILAI MAHASISWA
// Endpoint Go: /nilai-mahasiswa

export async function getNilaiMahasiswa(
  mahasiswaId?: number
): Promise<NilaiMahasiswa[]> {
  const qs = mahasiswaId ? `?mahasiswa_id=${mahasiswaId}` : "";
  const res = await fetch(`${BASE_URL}/nilai-mahasiswa${qs}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Gagal mengambil data nilai: ${res.status}`);
  }

  const data = await res.json();
  if (Array.isArray(data)) return data as NilaiMahasiswa[];
  if (Array.isArray((data as any).data)) return (data as any).data as NilaiMahasiswa[];
  throw new Error("Format respons API /nilai-mahasiswa tidak sesuai (bukan array).");
}

export interface CreateNilaiPayload {
  mahasiswa_id: number;
  mata_kuliah: string;
  nilai_akhir: number;
}

export async function createNilaiMahasiswa(
  payload: CreateNilaiPayload
): Promise<NilaiMahasiswa> {
  const res = await fetch(`${BASE_URL}/nilai-mahasiswa`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gagal menambah nilai: ${res.status} – ${text}`);
  }

  const data = await res.json();
  if (data && typeof data === "object" && "data" in data) {
    return (data as any).data as NilaiMahasiswa;
  }
  return data as NilaiMahasiswa;
}

export async function updateNilaiMahasiswa(
  id: number,
  payload: CreateNilaiPayload
): Promise<void> {
  const res = await fetch(`${BASE_URL}/nilai-mahasiswa/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gagal mengubah nilai: ${res.status} – ${text}`);
  }
}

export async function deleteNilaiMahasiswa(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/nilai-mahasiswa/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gagal menghapus nilai: ${res.status} – ${text}`);
  }
}
