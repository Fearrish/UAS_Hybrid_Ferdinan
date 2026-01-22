// types/nilaiMahasiswa.ts
import { Mahasiswa } from "@/types/mahasiswa";

export interface NilaiMahasiswa {
  id: number;
  mahasiswa_id: number;
  mahasiswa?: Mahasiswa; // akan terisi jika backend pakai Preload
  mata_kuliah: string;
  nilai_akhir: number;
  grade?: string;
  created_at?: string;
  updated_at?: string;
}