#!/usr/bin/env python3
"""
SAHAJA Excel Multi-Sheet Exporter (sesuai 06 Codebook Data Penelitian.md).

Menghasilkan file .xlsx dengan 7 sheet berheader abu-abu muda (#F2F2F2),
bebas identitas asli siswa (hanya kode responden id_resp), siap diimpor ke SPSS,
PROCESS Model 4, atau langsung dirujuk untuk Bab IV disertasi dr. Henky.
"""

from __future__ import annotations

import json
import sys
from typing import Any, Dict, List

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

from analyze import analyze_payload, compute_sus_score, sus_category

HEADER_FILL = PatternFill(start_color="F2F2F2", end_color="F2F2F2", fill_type="solid")
HEADER_FONT = Font(name="Calibri", size=10, bold=True, color="1F2933")
BODY_FONT = Font(name="Calibri", size=10, color="1F2933")
THIN_SIDE = Side(style="thin", color="D9D9D9")
CELL_BORDER = Border(left=THIN_SIDE, right=THIN_SIDE, top=THIN_SIDE, bottom=THIN_SIDE)


def style_sheet(ws: Any, headers: List[str], rows: List[List[Any]]) -> None:
    ws.append(headers)
    for col_idx in range(1, len(headers) + 1):
        cell = ws.cell(row=1, column=col_idx)
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.border = CELL_BORDER
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)

    for row_data in rows:
        ws.append(["'"+v if isinstance(v,str) and v.lstrip().startswith(("=","+","-","@")) else v for v in row_data])

    for row in ws.iter_rows(min_row=2, max_row=ws.max_row, max_col=len(headers)):
        for cell in row:
            cell.font = BODY_FONT
            cell.border = CELL_BORDER
            cell.alignment = Alignment(vertical="center")

    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:{get_column_letter(len(headers))}{max(1, ws.max_row)}"

    for col_idx, header in enumerate(headers, start=1):
        max_len = max([len(str(header))] + [len(str(r[col_idx - 1] or "")) for r in rows[:200] if len(r)>=col_idx])
        ws.column_dimensions[get_column_letter(col_idx)].width = min(max(max_len + 3, 10), 42)


def build_workbook(payload: Dict[str, Any], output_path: str) -> None:
    wb = Workbook()
    participants: List[Dict[str, Any]] = payload.get("participants", [])
    long_rows: List[Dict[str, Any]] = payload.get("long_measurements", [])
    validations: List[Dict[str, Any]] = payload.get("expert_validations", [])
    usability_rows: List[Dict[str, Any]] = payload.get("usability_records", [])
    stats_summary = analyze_payload(payload)

    # Sheet 1: Master Wide SPSS / PROCESS
    ws1 = wb.active
    ws1.title = "Master_Wide_SPSS"
    h1 = [
        "id_resp", "sekolah", "kabupaten", "kelompok", "usia", "jk", "kelas",
        "hp_sendiri", "internet", "pernah_edukasi", "pg_pre", "pg_post", "pg_gain",
        "sk_pre", "sk_post", "sk_gain", "jml_sesi_selesai", "menit_belajar",
        "jml_login", "jml_post_forum", "sus_skor", "pre_lengkap", "pp",
    ]
    r1: List[List[Any]] = []
    for p in participants:
        pg_pre, pg_post = p.get("pg_pre"), p.get("pg_post")
        sk_pre, sk_post = p.get("sk_pre"), p.get("sk_post")
        pg_gain = None if (pg_pre is None or pg_post is None) else round(float(pg_post) - float(pg_pre), 2)
        sk_gain = None if (sk_pre is None or sk_post is None) else round(float(sk_post) - float(sk_pre), 2)
        itt = 1 if (pg_pre is not None and sk_pre is not None) else 0
        pp = 1 if (
            itt == 1 and pg_post is not None and sk_post is not None
            and (int(p.get("kelompok", 0)) == 0 or int(p.get("jml_sesi_selesai", 0)) >= 6)
        ) else 0
        r1.append([
            p.get("id_resp"), p.get("sekolah"), p.get("kabupaten"), p.get("kelompok"),
            p.get("usia"), p.get("jk"), p.get("kelas"), p.get("hp_sendiri"),
            p.get("internet"), p.get("pernah_edukasi"), pg_pre, pg_post, pg_gain,
            sk_pre, sk_post, sk_gain, p.get("jml_sesi_selesai"), p.get("menit_belajar"),
            p.get("jml_login"), p.get("jml_post_forum"), p.get("sus_skor"), itt, pp,
        ])
    style_sheet(ws1, h1, r1)

    # Sheet 2: Master Long Codebook (Item-Level)
    ws2 = wb.create_sheet("Master_Long_Codebook")
    h2 = (
        ["id_resp", "sekolah", "kelompok", "tahap", "tgl_isi", "durasi_isi", "versi_instr"]
        + [f"pg{i:02d}_s" for i in range(1, 28)]
        + ["pg_total", "pg_kat"]
        + [f"sk{i:02d}_s" for i in range(1, 11)]
        + ["sk_total", "sk_kat"]
        + [f"pg{i:02d}" for i in range(1,28)] + [f"sk{i:02d}" for i in range(1,11)]
        + [f"A{i}" for i in range(1,13)]
    )
    r2: List[List[Any]] = []
    for m in long_rows:
        pg_items = m.get("pg_scores", [None] * 27)
        sk_items = m.get("sk_scores", [None] * 10)
        pg_pad = (list(pg_items) + [None] * 27)[:27]
        sk_pad = (list(sk_items) + [None] * 10)[:10]
        r2.append([
            m.get("id_resp"), m.get("sekolah"), m.get("kelompok"), m.get("tahap"),
            m.get("tgl_isi"), m.get("durasi_isi"), m.get("versi_instr"),
            *pg_pad, m.get("pg_total"), m.get("pg_kat"),
            *sk_pad, m.get("sk_total"), m.get("sk_kat"),
            *(list(m.get("pg_raw") or [])+[None]*27)[:27],
            *(list(m.get("sk_raw") or [])+[None]*10)[:10],
            *[json.dumps((m.get("demografi") or {})[f"A{i}"]) if i==11 and (m.get("demografi") or {}).get("A11") else (m.get("demografi") or {}).get(f"A{i}") for i in range(1,13)],
        ])
    style_sheet(ws2, h2, r2)

    # Sheet 3: Keterlaksanaan dan Fidelity
    ws3 = wb.create_sheet("Keterlaksanaan_Fidelity")
    h3 = (
        ["id_resp", "sekolah", "kelompok"]
        + [f"hadir_s{i}" for i in range(1, 9)]
        + [f"selesai_s{i}" for i in range(1, 9)]
        + [f"kuis_s{i}" for i in range(1, 9)]
        + ["jml_sesi_selesai", "menit_belajar", "jml_login", "jml_post_forum"]
    )
    r3: List[List[Any]] = []
    for p in participants:
        hadir = (list(p.get("hadir_sesi", [])) + [None] * 8)[:8]
        selesai = (list(p.get("selesai_sesi", [])) + [None] * 8)[:8]
        kuis = (list(p.get("kuis_sesi", [])) + [None] * 8)[:8]
        r3.append([
            p.get("id_resp"), p.get("sekolah"), p.get("kelompok"),
            *hadir, *selesai, *kuis,
            p.get("jml_sesi_selesai"), p.get("menit_belajar"),
            p.get("jml_login"), p.get("jml_post_forum"),
        ])
    style_sheet(ws3, h3, r3)

    # Sheet 4: SUS, Keterbacaan, dan Angket Respon
    ws4 = wb.create_sheet("SUS_dan_Respon")
    h4 = (
        ["id_resp", "tahap"]
        + [f"sus{i:02d}" for i in range(1, 11)]
        + ["sus_skor", "sus_kat", "keterbacaan_l10", "respon_rerata_l12", "rs_saran"]
    )
    r4: List[List[Any]] = []
    for u in usability_rows:
        sus_it = (list(u.get("sus_items", [])) + [None] * 10)[:10]
        score = compute_sus_score(u.get("sus_items", [])) if len(u.get("sus_items", [])) == 10 else u.get("sus_skor")
        kat = sus_category(float(score)) if score is not None else None
        r4.append([
            u.get("id_resp"), u.get("tahap"), *sus_it,
            score, kat, u.get("keterbacaan_l10"), u.get("respon_rerata_l12"), u.get("rs_saran"),
        ])
    style_sheet(ws4, h4, r4)

    # Sheet 5: Validasi Ahli (L07, L08, L09 CVI)
    ws5 = wb.create_sheet("Validasi_Ahli_CVI")
    h5 = ["kode_validator", "instrumen", "bidang", "tanggal", "rata_rata_skor", "catatan_revisi"]
    r5: List[List[Any]] = []
    for v in validations:
        scores = v.get("scores", {})
        vals = [float(x) for x in scores.values()] if isinstance(scores, dict) else []
        avg = round(sum(vals) / len(vals), 2) if vals else None
        r5.append([
            v.get("validator_code"), v.get("instrument_code"), v.get("expertise"),
            v.get("submitted_at"), avg, v.get("notes"),
        ])
    style_sheet(ws5, h5, r5)

    # Sheet 6: Ringkasan Statistik Otomatis
    ws6 = wb.create_sheet("Ringkasan_Statistik")
    h6 = ["Kelompok Analisis", "Indikator", "Nilai"]
    ev = stats_summary.get("evaluasi_utama", {})
    h1_res = ev.get("h1_pengetahuan", {})
    h2_res = ev.get("h2_sikap", {})
    h3_res = ev.get("h3_mediasi_process_model4", {})
    r6 = [
        ["Alur Partisipan", "Total Dialokasikan", stats_summary["alur_partisipan"]["dialokasikan"]],
        ["Alur Partisipan", "Lengkap Pre dan Post", stats_summary["alur_partisipan"]["lengkap_pre_post"]],
        ["Alur Partisipan", "Memenuhi Per-Protocol", stats_summary["alur_partisipan"]["memenuhi_per_protocol"]],
        ["Uji Coba Instrumen", "KR-20 Pengetahuan (STD-KQ)", stats_summary["uji_coba_instrumen"]["pengetahuan_stdkq"].get("kr20")],
        ["Uji Coba Instrumen", "Cronbach's Alpha Sikap", stats_summary["uji_coba_instrumen"]["sikap_pencegahan"].get("cronbach_alpha")],
        ["Validasi Ahli", "S-CVI/Ave (L09)", stats_summary["validasi_ahli"]["validasi_isi_l09"].get("s_cvi_ave")],
        ["Usability", "Rerata Skor SUS (L11)", stats_summary["kepraktisan_dan_usability"]["sus"].get("rerata")],
        ["H1 Pengetahuan", "Rekomendasi Uji", h1_res.get("asumsi", {}).get("rekomendasi_uji")],
        ["H1 Pengetahuan", "F ANCOVA / p-value", f"{h1_res.get('ancova', {}).get('f')} / {h1_res.get('ancova', {}).get('p')}"],
        ["H1 Pengetahuan", "Partial Eta Squared", h1_res.get("ancova", {}).get("partial_eta_sq")],
        ["H1 Pengetahuan", "Quade ANCOVA F / p", f"{h1_res.get('quade_ancova', {}).get('f')} / {h1_res.get('quade_ancova', {}).get('p')}"],
        ["H2 Sikap", "Rekomendasi Uji", h2_res.get("asumsi", {}).get("rekomendasi_uji")],
        ["H2 Sikap", "F ANCOVA / p-value", f"{h2_res.get('ancova', {}).get('f')} / {h2_res.get('ancova', {}).get('p')}"],
        ["H2 Sikap", "Partial Eta Squared", h2_res.get("ancova", {}).get("partial_eta_sq")],
        ["H2 Sikap", "Quade ANCOVA F / p", f"{h2_res.get('quade_ancova', {}).get('f')} / {h2_res.get('quade_ancova', {}).get('p')}"],
        ["H3 Mediasi (PROCESS 4)", "Efek Tidak Langsung (a*b)", h3_res.get("efek_tidak_langsung", {}).get("b")],
        ["H3 Mediasi (PROCESS 4)", "Bootstrap 95% CI", f"[{h3_res.get('efek_tidak_langsung', {}).get('boot_ci95_low')}, {h3_res.get('efek_tidak_langsung', {}).get('boot_ci95_high')}]"],
        ["H3 Mediasi (PROCESS 4)", "Kesimpulan Mediasi", h3_res.get("efek_tidak_langsung", {}).get("kesimpulan")],
    ]
    if not h1_res:
        r6 = [r for r in r6 if not r[0].startswith(("H1","H2","H3"))]
        r6.append(["Analisis", "Batas interpretasi", ev.get("catatan","Data belum mencukupi")])
    style_sheet(ws6, h6, r6)
    paired = stats_summary["paired"]
    style_sheet(wb.create_sheet("Perubahan"),["Kelompok","Luaran","Alokasi","Pasangan","Awal","Akhir","Perubahan","SD perubahan"],
                [[p["group"],p["measure"],p["allocated"],p["n"],p["pre"]["mean"],p["post"]["mean"],p["delta"]["mean"],p["delta"]["sd"] if p["n"]>1 else None] for p in paired])
    style_sheet(wb.create_sheet("L10_L12"),["Kode","Lembar"]+[f"butir_{j}" for j in range(1,17)],
                [[u["id_resp"],"L10" if u["tahap"]=="pilot" else "L12",*u["responses"]] for u in usability_rows if u.get("responses")])
    style_sheet(wb.create_sheet("L13_L14"),["Kelas","Lembar","Sesi","Hadir","Keterlaksanaan (%)"]+[f"komponen_{j}" for j in range(1,13)],
                [[r["class"],r["kind"],r["session"],r["present"],r["value"],*r["checks"]] for r in payload.get("records",[])])
    if payload.get("simulation"):
        cover=wb.create_sheet("SIMULASI",0)
        cover["A1"]="DATA SIMULASI • Tidak untuk laporan hasil penelitian"
        cover.column_dimensions["A"].width=75
        wb.active=0
        for sheet in wb.worksheets[1:]:
            sheet.title="SIM "+sheet.title[:27]

    # Sheet 7: Kamus Codebook
    ws7 = wb.create_sheet("Kamus_Codebook")
    h7 = ["Kolom", "Keterangan", "Skala / Kode"]
    r7 = [
        ["id_resp", "Kode responden anonim (tanpa nama asli)", "Format SEK-NNN, mis. E1-001"],
        ["kelompok", "Kelompok penelitian (X)", "1 = eksperimen, 0 = kontrol"],
        ["tahap", "Waktu pengukuran", "1 = Analysis, 2 = Uji coba, 3 = Pretest, 4 = Posttest"],
        ["pg_total", "Skor total pengetahuan IMS (STD-KQ 27 butir)", "0 sampai 27 (Baik 21-27, Sedang 15-20, Kurang 0-14)"],
        ["sk_total", "Skor total sikap pencegahan IMS (10 butir Likert 5)", "10 sampai 50 (Baik 40-50, Sedang 30-39, Kurang <30)"],
        ["sus_skor", "Skor System Usability Scale (L11)", "0 sampai 100 (target > 68)"],
        ["pre_lengkap", "Kelengkapan awal", "1 = kedua skor awal tersedia"],
        ["pp", "Per-Protocol", "1 = eksperimen minimal 6 dari 8 sesi atau kontrol dengan posttest"],
    ]
    style_sheet(ws7, h7, r7)

    wb.save(output_path)


def main() -> int:
    if len(sys.argv) < 3:
        sys.stderr.write("Pemakaian: export_excel.py <input.json> <output.xlsx>\n")
        return 2
    with open(sys.argv[1], "r", encoding="utf-8") as fh:
        payload = json.load(fh)
    build_workbook(payload, sys.argv[2])
    print(json.dumps({"ok": True, "output": sys.argv[2]}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
