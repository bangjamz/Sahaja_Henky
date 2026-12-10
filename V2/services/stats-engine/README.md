# SAHAJA Python Statistics Engine dan Ekspor Excel

Layanan analisis statistik dan ekspor dataset khusus untuk disertasi dr. Henky Yoga Prasetya. Dipanggil oleh backend Laravel (`App\Services\StatistikPythonService`) dan hanya memproses kode responden anonim (`id_resp`), tanpa pernah menyentuh skema `rahasia`.

## Berkas

1. `analyze.py`: menghitung Validasi Ahli (L07, L08, L09 I-CVI dan S-CVI/Ave), Uji Coba Instrumen (Indeks Kesukaran, Point-Biserial, KR-20 untuk STD-KQ; Cronbach's Alpha untuk Sikap), SUS (L11), Keterbacaan (L10), Angket Respon (L12), Alur Partisipan TREND/CONSORT (ITT dan Per-Protocol), Kesetaraan Baseline, Uji Asumsi (Shapiro-Wilk, Levene, Homogeneity of Regression Slopes), ANCOVA Parametrik dan Quade ANCOVA (H1 dan H2), Hayes PROCESS Model 4 Bootstrap 5.000 (H3), sensitivitas klaster sekolah, dan Dose-Response.
2. `export_excel.py`: menghasilkan berkas Excel (`.xlsx`) 7 sheet berheader abu-abu muda (`#F2F2F2`) sesuai `06 Codebook Data Penelitian.md`.

## Prasyarat Python

Python 3 dengan paket `numpy`, `scipy`, `statsmodels`, dan `openpyxl`.
