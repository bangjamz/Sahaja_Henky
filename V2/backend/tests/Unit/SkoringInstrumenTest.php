<?php

use App\Domain\Riset\SkoringInstrumen;

it('menghitung skor STD-KQ 27 butir dengan benar dan menganggap Tidak tahu sebagai 0', function () {
    $semuaBenar = SkoringInstrumen::KUNCI_STDKQ;
    $hasilBenar = SkoringInstrumen::skorPengetahuan($semuaBenar);
    expect($hasilBenar['total'])->toBe(27);
    expect($hasilBenar['category'])->toBe(1);

    $semuaTidakTahu = array_fill(1, 27, 3);
    $hasilNol = SkoringInstrumen::skorPengetahuan($semuaTidakTahu);
    expect($hasilNol['total'])->toBe(0);
    expect($hasilNol['category'])->toBe(3);

    $sebagian = $semuaBenar;
    for ($i = 1; $i <= 10; $i++) {
        $sebagian[$i] = 3;
    }
    $hasilSedang = SkoringInstrumen::skorPengetahuan($sebagian);
    expect($hasilSedang['total'])->toBe(17);
    expect($hasilSedang['category'])->toBe(2);
});

it('membalik skor butir sikap negatif (1, 6, 8, 10) sesuai Codebook', function () {
    // Jika semua butir positif diisi 5 dan butir negatif (1,6,8,10) diisi 1 -> total maksimal 50 (Baik).
    $jawabanIdeal = [
        1 => 1, 2 => 5, 3 => 5, 4 => 5, 5 => 5,
        6 => 1, 7 => 5, 8 => 1, 9 => 5, 10 => 1,
    ];
    $hasil = SkoringInstrumen::skorSikap($jawabanIdeal);
    expect($hasil['total'])->toBe(50);
    expect($hasil['category'])->toBe(1);
    expect($hasil['scores'])->toBe(array_fill(0, 10, 5));

    // Jika semua diisi 3 -> total 30 (Sedang).
    $netral = array_fill(1, 10, 3);
    $hasilNetral = SkoringInstrumen::skorSikap($netral);
    expect($hasilNetral['total'])->toBe(30);
    expect($hasilNetral['category'])->toBe(2);
});

it('menghitung skor SUS 0 sampai 100 dengan tepat', function () {
    // Ganjil 5 (skor 4 x 5 = 20), genap 1 (skor 4 x 5 = 20) -> 40 * 2,5 = 100.
    expect(SkoringInstrumen::skorSus([5, 1, 5, 1, 5, 1, 5, 1, 5, 1]))->toBe(100.0);
    // Semua netral (3) -> 20 * 2,5 = 50.
    expect(SkoringInstrumen::skorSus([3, 3, 3, 3, 3, 3, 3, 3, 3, 3]))->toBe(50.0);
    // Ganjil 5, genap 2 -> (20 + 15) * 2,5 = 87,5.
    expect(SkoringInstrumen::skorSus([5, 2, 5, 2, 5, 2, 5, 2, 5, 2]))->toBe(87.5);
});
