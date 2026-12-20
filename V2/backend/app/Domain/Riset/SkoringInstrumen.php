<?php

namespace App\Domain\Riset;

use InvalidArgumentException;

/**
 * Skoring murni instrumen penelitian sesuai "06 Codebook Data Penelitian.md".
 *
 * Server adalah penentu tunggal skoring yang tersimpan (keputusan T7).
 * Skor pretest dan posttest tidak pernah ditampilkan kepada siswa.
 */
final class SkoringInstrumen
{
    /**
     * Kunci jawaban 27 butir adaptasi STD-KQ (1 = Benar, 2 = Salah).
     * Jawaban 3 (Tidak tahu) bernilai 0. Kosong tetap null.
     *
     * @var array<int, int>
     */
    public const KUNCI_STDKQ = [
        1 => 2, 2 => 2, 3 => 1, 4 => 1, 5 => 2, 6 => 1, 7 => 2, 8 => 1, 9 => 1,
        10 => 2, 11 => 2, 12 => 1, 13 => 2, 14 => 1, 15 => 2, 16 => 2, 17 => 2, 18 => 2,
        19 => 2, 20 => 2, 21 => 2, 22 => 2, 23 => 2, 24 => 2, 25 => 2, 26 => 2, 27 => 1,
    ];

    /**
     * Butir sikap negatif (usulan Codebook bagian 5) diberi skor terbalik (6 - nilai).
     *
     * @var list<int>
     */
    public const BUTIR_SIKAP_NEGATIF = [1, 6, 8, 10];

    /**
     * @param  array<int, int|null>  $jawaban  Indeks 1 sampai 27 (atau 0 sampai 26): 1 Benar, 2 Salah, 3 Tidak tahu, null kosong
     * @return array{scores: list<int|null>, total: int|null, category: int|null}
     */
    public static function skorPengetahuan(array $jawaban): array
    {
        $scores = [];
        $total = 0;

        $jawaban = self::urut($jawaban, 27, 3);
        for ($no = 1; $no <= 27; $no++) {
            $nilai = $jawaban[$no - 1];
            if ($nilai === null) {
                $scores[] = null;

                continue;
            }
            $benar = ($nilai === self::KUNCI_STDKQ[$no]) ? 1 : 0;
            $scores[] = $benar;
            $total += $benar;
        }

        // Kategori Bab III: 1 Baik (21-27), 2 Sedang (15-20), 3 Kurang (0-14).
        $category = match (true) {
            $total >= 21 => 1,
            $total >= 15 => 2,
            default => 3,
        };

        return [
            'scores' => $scores,
            'total' => in_array(null, $scores, true) ? null : $total,
            'category' => in_array(null, $scores, true) ? null : $category,
        ];
    }

    /**
     * @param  array<int, int|null>  $jawaban  Indeks 1 sampai 10 (atau 0 sampai 9): Likert 1 sampai 5
     * @return array{scores: list<int|null>, total: int|null, category: int|null}
     */
    public static function skorSikap(array $jawaban): array
    {
        $scores = [];
        $total = 0;

        $jawaban = self::urut($jawaban, 10, 5);
        for ($no = 1; $no <= 10; $no++) {
            $nilai = $jawaban[$no - 1];
            if ($nilai === null) {
                $scores[] = null;

                continue;
            }

            $terbalik = in_array($no, self::BUTIR_SIKAP_NEGATIF, true);
            $skor = $terbalik ? (6 - $nilai) : $nilai;
            $scores[] = $skor;
            $total += $skor;
        }

        // Kategori Bab III: 1 Baik (40-50), 2 Sedang (30-39), 3 Kurang (<30).
        $category = match (true) {
            $total >= 40 => 1,
            $total >= 30 => 2,
            default => 3,
        };

        return [
            'scores' => $scores,
            'total' => in_array(null, $scores, true) ? null : $total,
            'category' => in_array(null, $scores, true) ? null : $category,
        ];
    }

    /**
     * Menghitung skor SUS (0 sampai 100): ganjil (x - 1), genap (5 - x), jumlahkan, kali 2,5.
     *
     * @param  array<int,mixed>  $butir  Tepat 10 butir bernilai 1 sampai 5
     */
    public static function skorSus(array $butir): float
    {
        if (! array_is_list($butir) || count($butir) !== 10) {
            throw new InvalidArgumentException('SUS wajib berisi tepat 10 butir.');
        }

        $jumlah = 0;
        foreach ($butir as $idx => $nilai) {
            if (! is_int($nilai) || $nilai < 1 || $nilai > 5) {
                throw new InvalidArgumentException('Nilai butir SUS harus berada antara 1 sampai 5.');
            }
            $nomor = $idx + 1;
            $jumlah += ($nomor % 2 === 1) ? ($nilai - 1) : (5 - $nilai);
        }

        return round($jumlah * 2.5, 2);
    }

    /** @param array<int,mixed> $raw
     * @return list<int|null>
     */
    private static function urut(array $raw, int $n, int $max): array
    {
        ksort($raw);
        if (count($raw) !== $n || (! array_is_list($raw) && array_keys($raw) !== range(1, $n))) {
            throw new InvalidArgumentException('Gunakan satu posisi per butir, termasuk nilai kosong.');
        }
        foreach ($raw as $nilai) {
            if ($nilai !== null && (! is_int($nilai) || $nilai < 1 || $nilai > $max)) {
                throw new InvalidArgumentException('Kode jawaban di luar skala.');
            }
        }

        return array_values($raw);
    }
}
