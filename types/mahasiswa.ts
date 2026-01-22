// types/mahasiswa.ts
export interface Mahasiswa {
  id: number;
  nim: string;
  nama: string;
  program_studi: string;
  angkatan: number;
  created_at?: string;
  updated_at?: string;
}
