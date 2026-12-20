#!/usr/bin/env python3
"""
SAHAJA Python Statistics Engine (Disertasi dr. Henky Yoga Prasetya).

Menghitung secara eksak seluruh uji statistik pada Bab III dan Bab IV:
1. Validasi Ahli: L07 (Ahli Materi), L08 (Ahli Media), L09 (I-CVI, S-CVI/Ave, S-CVI/UA)
2. Uji Coba Instrumen:
   - STD-KQ 27 butir dikotomus: Indeks Kesukaran, Point-Biserial, KR-20
   - Sikap 10 butir Likert 5: korelasi item-total terkoreksi, Cronbach's Alpha
   - SUS 10 butir (L11): skor 0 sampai 100 dan kategori Bangor
   - Keterbacaan (L10) dan Angket Respon (L12)
3. Deskriptif, Alur Partisipan TREND/CONSORT, ITT dan Per-Protocol (PP), serta Uji Kesetaraan Baseline
4. Uji Asumsi ANCOVA: Shapiro-Wilk residual, Levene, Homogeneity of Regression Slopes
5. Uji Efektivitas H1 (Pengetahuan) dan H2 (Sikap): ANCOVA Parametrik dan Quade ANCOVA
   (untuk ITT, Per-Protocol, serta sensitivitas klaster sekolah)
6. Uji Mediasi H3: Hayes PROCESS Model 4 dengan Bootstrap 5.000 resample
   (jalur a, b, c, c', efek tidak langsung, IK 95% bootstrap, proporsi mediasi)
7. Keterlaksanaan (dosis intervensi) dan analisis Dose-Response kelompok eksperimen

Semua angka dihitung dari masukan JSON yang diterima lewat stdin atau berkas argumen.
Tidak pernah membaca atau menuliskan identitas asli siswa (hanya kode responden anonim).
"""

from __future__ import annotations

import json
import math
import sys
from collections import Counter
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from scipy import stats
import statsmodels.api as sm


def safe_float(val: Any, default: float = 0.0) -> float:
    try:
        f = float(val)
        return default if (math.isnan(f) or math.isinf(f)) else f
    except (TypeError, ValueError):
        return default


def r4(val: Any) -> float:
    return round(safe_float(val), 4)


def sus_category(score: float) -> str:
    if score >= 84.1:
        return "Terbaik (A+)"
    if score >= 78.9:
        return "Sangat Baik (A)"
    if score >= 72.6:
        return "Baik (B)"
    if score >= 68.0:
        return "Memadai (C+)"
    if score >= 51.7:
        return "Cukup (D)"
    return "Perlu Perbaikan (F)"


def compute_sus_score(items: List[float]) -> Optional[float]:
    if len(items) != 10 or any(type(v) is not int or not 1 <= v <= 5 for v in items):
        return None
    total = 0.0
    for idx, val in enumerate(items, start=1):
        v = safe_float(val)
        if idx % 2 == 1:
            total += v - 1.0
        else:
            total += 5.0 - v
    return round(total * 2.5, 2)


def compute_kr20(matrix: np.ndarray) -> Dict[str, Any]:
    """Menghitung reliabilitas KR-20, indeks kesukaran, dan daya beda point-biserial."""
    if matrix.ndim != 2 or matrix.shape[0] < 3 or matrix.shape[1] < 2:
        return {"n": int(matrix.shape[0]) if matrix.ndim == 2 else 0, "k": 0, "kr20": None, "butir": []}

    n, k = matrix.shape
    totals = matrix.sum(axis=1)
    total_var = float(np.var(totals, ddof=1))
    p_vals = matrix.mean(axis=0)
    q_vals = 1.0 - p_vals
    sum_pq = float(np.sum(p_vals * q_vals))
    kr20 = None if total_var <= 0 else (k / (k - 1.0)) * (1.0 - (sum_pq / total_var))

    butir: List[Dict[str, Any]] = []
    for j in range(k):
        col = matrix[:, j]
        rest = totals - col
        if np.std(col) == 0 or np.std(rest) == 0:
            r_pb, p_pb = 0.0, 1.0
        else:
            r_pb_raw, p_pb_raw = stats.pointbiserialr(col, rest)
            r_pb, p_pb = safe_float(r_pb_raw), safe_float(p_pb_raw, 1.0)
        butir.append({
            "no": j + 1,
            "indeks_kesukaran": r4(p_vals[j]),
            "point_biserial": r4(r_pb),
            "p_value": r4(p_pb),
            "valid": bool(r_pb >= 0.20 and p_pb < 0.05),
        })

    return {
        "n": int(n),
        "k": int(k),
        "kr20": None if kr20 is None else r4(kr20),
        "reliabel": bool(kr20 is not None and kr20 >= 0.70),
        "butir": butir,
    }


def compute_cronbach(matrix: np.ndarray) -> Dict[str, Any]:
    """Menghitung Cronbach's Alpha dan korelasi item-total terkoreksi untuk skala Likert."""
    if matrix.ndim != 2 or matrix.shape[0] < 3 or matrix.shape[1] < 2:
        return {"n": int(matrix.shape[0]) if matrix.ndim == 2 else 0, "k": 0, "cronbach_alpha": None, "butir": []}

    n, k = matrix.shape
    totals = matrix.sum(axis=1)
    total_var = float(np.var(totals, ddof=1))
    item_vars = np.var(matrix, axis=0, ddof=1)
    alpha = None if total_var <= 0 else (k / (k - 1.0)) * (1.0 - (float(np.sum(item_vars)) / total_var))

    butir: List[Dict[str, Any]] = []
    for j in range(k):
        col = matrix[:, j]
        rest = totals - col
        if np.std(col) == 0 or np.std(rest) == 0:
            r_it, p_it = 0.0, 1.0
        else:
            r_raw, p_raw = stats.pearsonr(col, rest)
            r_it, p_it = safe_float(r_raw), safe_float(p_raw, 1.0)
        butir.append({
            "no": j + 1,
            "rerata": r4(np.mean(col)),
            "sd": r4(np.std(col, ddof=1)),
            "r_item_total": r4(r_it),
            "p_value": r4(p_it),
            "valid": bool(r_it >= 0.30 and p_it < 0.05),
        })

    return {
        "n": int(n),
        "k": int(k),
        "cronbach_alpha": None if alpha is None else r4(alpha),
        "reliabel": bool(alpha is not None and alpha >= 0.70),
        "butir": butir,
    }


def compute_expert_validations(validations: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Menghitung kelayakan L07 (Materi), L08 (Media), dan I-CVI/S-CVI untuk L09."""
    grouped: Dict[str, List[Dict[str, Any]]] = {"L07": [], "L08": [], "L09": []}
    for v in validations:
        code = str(v.get("instrument_code", "")).upper()
        if code in grouped:
            grouped[code].append(v)

    def summarize_aspect(entries: List[Dict[str, Any]]) -> Dict[str, Any]:
        if not entries:
            return {"jumlah_validator": 0, "persen_kelayakan": None, "kategori": "Belum ada data", "aspek": []}
        aspect_scores: Dict[str, List[float]] = {}
        all_pcts: List[float] = []
        for entry in entries:
            scores = entry.get("scores", {})
            max_scale = safe_float(entry.get("max_scale", 4.0), 4.0)
            if isinstance(scores, dict):
                vals = [safe_float(x) for x in scores.values()]
                if vals and max_scale > 0:
                    all_pcts.append((sum(vals) / (len(vals) * max_scale)) * 100.0)
                for k_asp, val in scores.items():
                    aspect_scores.setdefault(str(k_asp), []).append((safe_float(val) / max_scale) * 100.0)
        mean_pct = float(np.mean(all_pcts)) if all_pcts else 0.0
        if mean_pct >= 81:
            kat = "Sangat Layak"
        elif mean_pct >= 61:
            kat = "Layak"
        elif mean_pct >= 41:
            kat = "Cukup Layak (Perlu Revisi)"
        else:
            kat = "Kurang Layak"
        return {
            "jumlah_validator": len(entries),
            "persen_kelayakan": r4(mean_pct),
            "kategori": kat,
            "aspek": [{"nama": k_asp, "persen": r4(np.mean(vs))} for k_asp, vs in aspect_scores.items()],
        }

    # L09 CVI (relevan jika skor >= 3 pada skala 1 sampai 4)
    cvi_entries = grouped["L09"]
    cvi_items: Dict[str, List[int]] = {}
    for entry in cvi_entries:
        scores = entry.get("scores", {})
        if isinstance(scores, dict):
            for item_key, val in scores.items():
                cvi_items.setdefault(str(item_key), []).append(1 if safe_float(val) >= 3.0 else 0)

    item_cvi_list: List[Dict[str, Any]] = []
    for item_key, rels in sorted(cvi_items.items()):
        icvi = sum(rels) / len(rels) if rels else 0.0
        item_cvi_list.append({
            "butir": item_key,
            "jumlah_relevan": int(sum(rels)),
            "jumlah_validator": int(len(rels)),
            "i_cvi": r4(icvi),
            "layak": bool(icvi >= 0.78),
        })

    s_cvi_ave = float(np.mean([it["i_cvi"] for it in item_cvi_list])) if item_cvi_list else None
    s_cvi_ua = (
        sum(1 for it in item_cvi_list if it["i_cvi"] == 1.0) / len(item_cvi_list)
        if item_cvi_list
        else None
    )

    return {
        "ahli_materi_l07": summarize_aspect(grouped["L07"]),
        "ahli_media_l08": summarize_aspect(grouped["L08"]),
        "validasi_isi_l09": {
            "jumlah_validator": len(cvi_entries),
            "jumlah_butir": len(item_cvi_list),
            "s_cvi_ave": None if s_cvi_ave is None else r4(s_cvi_ave),
            "s_cvi_ua": None if s_cvi_ua is None else r4(s_cvi_ua),
            "memenuhi_ambang": bool(s_cvi_ave is not None and s_cvi_ave >= 0.90),
            "butir": item_cvi_list,
        },
    }


def descriptive_stats(values: np.ndarray) -> Dict[str, Any]:
    if len(values) == 0:
        return {"n": 0, "mean": None, "sd": None, "median": None, "iqr": None, "min": None, "max": None}
    q75, q25 = np.percentile(values, [75, 25])
    return {
        "n": int(len(values)),
        "mean": r4(np.mean(values)),
        "sd": r4(np.std(values, ddof=1)) if len(values) > 1 else 0.0,
        "median": r4(np.median(values)),
        "iqr": r4(q75 - q25),
        "min": r4(np.min(values)),
        "max": r4(np.max(values)),
    }


def cohens_d(g1: np.ndarray, g2: np.ndarray) -> float:
    n1, n2 = len(g1), len(g2)
    if n1 < 2 or n2 < 2:
        return 0.0
    v1, v2 = float(np.var(g1, ddof=1)), float(np.var(g2, ddof=1))
    pooled = math.sqrt(((n1 - 1) * v1 + (n2 - 1) * v2) / (n1 + n2 - 2))
    return 0.0 if pooled == 0 else float((np.mean(g1) - np.mean(g2)) / pooled)


def run_ancova_and_quade(
    group: np.ndarray,
    pre: np.ndarray,
    post: np.ndarray,
    school_ids: Optional[List[str]] = None,
) -> Dict[str, Any]:
    """
    Menjalankan uji asumsi, ANCOVA parametrik (post ~ kelompok + pre),
    Quade ANCOVA non-parametrik, serta sensitivitas kovariat sekolah.
    """
    n = len(group)
    exp_mask = group == 1
    kon_mask = group == 0
    if n < 6 or int(np.sum(exp_mask)) < 3 or int(np.sum(kon_mask)) < 3:
        return {"status": "data_kurang", "n": int(n)}

    # 1. Model ANCOVA parametrik: post = b0 + b1*group + b2*pre
    X_full = sm.add_constant(np.column_stack([group, pre]), has_constant="add")
    model_full = sm.OLS(post, X_full).fit()

    X_red = sm.add_constant(pre, has_constant="add")
    model_red = sm.OLS(post, X_red).fit()

    ss_group = max(0.0, float(model_red.ssr - model_full.ssr))
    ss_error = float(model_full.ssr)
    df1 = 1
    df2 = int(model_full.df_resid)
    ms_error = ss_error / df2 if df2 > 0 else 0.0
    f_ancova = ss_group / ms_error if ms_error > 0 else 0.0
    p_ancova = float(stats.f.sf(f_ancova, df1, df2)) if df2 > 0 else 1.0
    partial_eta_sq = ss_group / (ss_group + ss_error) if (ss_group + ss_error) > 0 else 0.0

    # Adjusted means pada grand mean pre
    pre_mean = float(np.mean(pre))
    b0, b1, b2 = [safe_float(v) for v in model_full.params]
    adj_mean_kon = b0 + b2 * pre_mean
    adj_mean_exp = b0 + b1 + b2 * pre_mean
    ci_low, ci_high = [safe_float(v) for v in model_full.conf_int()[1]]

    # 2. Uji Asumsi
    resid = np.asarray(model_full.resid, dtype=float)
    shapiro_w, shapiro_p = stats.shapiro(resid) if len(resid) <= 5000 else (0.0, 1.0)
    levene_stat, levene_p = stats.levene(resid[exp_mask], resid[kon_mask])

    # Homogeneity of regression slopes (interaksi group * pre)
    X_inter = sm.add_constant(np.column_stack([group, pre, group * pre]), has_constant="add")
    model_inter = sm.OLS(post, X_inter).fit()
    slope_p = safe_float(model_inter.pvalues[3], 1.0)
    slope_f = safe_float(model_inter.tvalues[3] ** 2, 0.0)

    asumsi_terpenuhi = bool(shapiro_p >= 0.05 and levene_p >= 0.05 and slope_p >= 0.05)

    # 3. Quade ANCOVA (Non-parametrik)
    rank_pre = stats.rankdata(pre)
    rank_post = stats.rankdata(post)
    q_reg = sm.OLS(rank_post, sm.add_constant(rank_pre, has_constant="add")).fit()
    q_resid = np.asarray(q_reg.resid, dtype=float)
    quade_f, quade_p = stats.f_oneway(q_resid[exp_mask], q_resid[kon_mask])

    # 4. Gain score & Cohen's d
    gain_exp = post[exp_mask] - pre[exp_mask]
    gain_kon = post[kon_mask] - pre[kon_mask]
    d_gain = cohens_d(gain_exp, gain_kon)

    # 5. Sensitivitas efek klaster sekolah (jika > 2 sekolah)
    cluster_res: Optional[Dict[str, Any]] = None
    if school_ids is not None and len(set(school_ids)) > 2:
        unique_schools = sorted(set(school_ids))[1:]
        dummies = [np.array([1.0 if s == sc else 0.0 for s in school_ids]) for sc in unique_schools]
        X_cl = sm.add_constant(np.column_stack([group, pre, *dummies]), has_constant="add")
        try:
            m_cl = sm.OLS(post, X_cl).fit()
            cluster_res = {
                "jumlah_sekolah": len(set(school_ids)),
                "b_kelompok": r4(m_cl.params[1]),
                "p_kelompok": r4(m_cl.pvalues[1]),
            }
        except Exception:
            cluster_res = None

    return {
        "status": "ok",
        "n": int(n),
        "deskriptif": {
            "eksperimen_pre": descriptive_stats(pre[exp_mask]),
            "eksperimen_post": descriptive_stats(post[exp_mask]),
            "eksperimen_gain": descriptive_stats(gain_exp),
            "kontrol_pre": descriptive_stats(pre[kon_mask]),
            "kontrol_post": descriptive_stats(post[kon_mask]),
            "kontrol_gain": descriptive_stats(gain_kon),
        },
        "asumsi": {
            "shapiro_w": r4(shapiro_w),
            "shapiro_p": r4(shapiro_p),
            "normal": bool(shapiro_p >= 0.05),
            "levene_f": r4(levene_stat),
            "levene_p": r4(levene_p),
            "homogen": bool(levene_p >= 0.05),
            "homogeneity_slopes_f": r4(slope_f),
            "homogeneity_slopes_p": r4(slope_p),
            "slopes_sejajar": bool(slope_p >= 0.05),
            "semua_terpenuhi": asumsi_terpenuhi,
            "rekomendasi_uji": "ANCOVA Parametrik" if asumsi_terpenuhi else "Quade ANCOVA (Non-Parametrik)",
        },
        "ancova": {
            "f": r4(f_ancova),
            "df1": df1,
            "df2": df2,
            "p": r4(p_ancova),
            "signifikan": bool(p_ancova < 0.05),
            "partial_eta_sq": r4(partial_eta_sq),
            "adjusted_mean_eksperimen": r4(adj_mean_exp),
            "adjusted_mean_kontrol": r4(adj_mean_kon),
            "selisih_adjusted_mean": r4(b1),
            "ci95_low": r4(ci_low),
            "ci95_high": r4(ci_high),
            "cohens_d_gain": r4(d_gain),
        },
        "quade_ancova": {
            "f": r4(quade_f),
            "df1": 1,
            "df2": int(n - 2),
            "p": r4(quade_p),
            "signifikan": bool(quade_p < 0.05),
        },
        "sensitivitas_klaster": cluster_res,
    }


def run_process_model4(
    x: np.ndarray,
    m: np.ndarray,
    y: np.ndarray,
    cov_m: Optional[np.ndarray] = None,
    cov_y: Optional[np.ndarray] = None,
    n_boot: int = 5000,
    seed: int = 2026,
) -> Dict[str, Any]:
    """
    Hayes PROCESS Model 4 (X -> M -> Y) dengan Bootstrap 5.000 resample.
    Mendukung kovariat pretest (pg_pre, sk_pre) agar selaras dengan kontrol baseline.
    """
    n = len(x)
    if n < 10 or len(set(x.tolist())) < 2:
        return {"status": "data_kurang", "n": int(n)}

    covs_list = []
    if cov_m is not None:
        covs_list.append(cov_m)
    if cov_y is not None:
        covs_list.append(cov_y)

    def build_matrix(cols: List[np.ndarray]) -> np.ndarray:
        return sm.add_constant(np.column_stack(cols), has_constant="add")

    # Jalur a: M ~ X (+ kovariat)
    Xm = build_matrix([x, *covs_list])
    mod_m = sm.OLS(m, Xm).fit()
    a_coef, a_se, a_t, a_p = [safe_float(v) for v in (mod_m.params[1], mod_m.bse[1], mod_m.tvalues[1], mod_m.pvalues[1])]

    # Jalur b dan c': Y ~ X + M (+ kovariat)
    Xy = build_matrix([x, m, *covs_list])
    mod_y = sm.OLS(y, Xy).fit()
    cp_coef, cp_se, cp_t, cp_p = [safe_float(v) for v in (mod_y.params[1], mod_y.bse[1], mod_y.tvalues[1], mod_y.pvalues[1])]
    b_coef, b_se, b_t, b_p = [safe_float(v) for v in (mod_y.params[2], mod_y.bse[2], mod_y.tvalues[2], mod_y.pvalues[2])]

    # Jalur total c: Y ~ X (+ kovariat)
    Xt = build_matrix([x, *covs_list])
    mod_t = sm.OLS(y, Xt).fit()
    c_coef, c_se, c_t, c_p = [safe_float(v) for v in (mod_t.params[1], mod_t.bse[1], mod_t.tvalues[1], mod_t.pvalues[1])]

    indirect_obs = a_coef * b_coef

    # Bootstrap 5.000 resample (vektorisasi numpy cepat dan deterministik)
    rng = np.random.default_rng(seed)
    boot_indirect = np.empty(n_boot, dtype=float)
    for i in range(n_boot):
        idx = rng.integers(0, n, size=n)
        xm_b = Xm[idx]
        m_b = m[idx]
        xy_b = Xy[idx]
        y_b = y[idx]
        try:
            beta_m = np.linalg.lstsq(xm_b, m_b, rcond=None)[0]
            beta_y = np.linalg.lstsq(xy_b, y_b, rcond=None)[0]
            boot_indirect[i] = float(beta_m[1] * beta_y[2])
        except Exception:
            boot_indirect[i] = 0.0

    boot_se = float(np.std(boot_indirect, ddof=1))
    boot_ci_low, boot_ci_high = [float(v) for v in np.percentile(boot_indirect, [2.5, 97.5])]
    mediasi_sig = bool((boot_ci_low > 0 and boot_ci_high > 0) or (boot_ci_low < 0 and boot_ci_high < 0))
    proporsi = None if abs(c_coef) < 1e-9 else (indirect_obs / c_coef) * 100.0

    if not mediasi_sig:
        jenis_mediasi = "Tidak ada mediasi signifikan"
    elif cp_p >= 0.05:
        jenis_mediasi = "Mediasi Penuh (Full Mediation)"
    else:
        jenis_mediasi = "Mediasi Parsial (Partial Mediation)"

    return {
        "status": "ok",
        "n": int(n),
        "bootstrap_resample": int(n_boot),
        "dengan_kovariat_pretest": bool(len(covs_list) > 0),
        "jalur_a": {"b": r4(a_coef), "se": r4(a_se), "t": r4(a_t), "p": r4(a_p), "r2_m": r4(mod_m.rsquared)},
        "jalur_b": {"b": r4(b_coef), "se": r4(b_se), "t": r4(b_t), "p": r4(b_p)},
        "efek_langsung_c_aksen": {"b": r4(cp_coef), "se": r4(cp_se), "t": r4(cp_t), "p": r4(cp_p), "r2_y": r4(mod_y.rsquared)},
        "efek_total_c": {"b": r4(c_coef), "se": r4(c_se), "t": r4(c_t), "p": r4(c_p)},
        "efek_tidak_langsung": {
            "b": r4(indirect_obs),
            "boot_se": r4(boot_se),
            "boot_ci95_low": r4(boot_ci_low),
            "boot_ci95_high": r4(boot_ci_high),
            "signifikan": mediasi_sig,
            "proporsi_mediasi_persen": None if proporsi is None else r4(proporsi),
            "kesimpulan": jenis_mediasi,
        },
    }


def baseline_balance(participants: List[Dict[str, Any]]) -> Dict[str, Any]:
    exp = [p for p in participants if int(p.get("kelompok", 0)) == 1]
    kon = [p for p in participants if int(p.get("kelompok", 0)) == 0]
    res: Dict[str, Any] = {"n_eksperimen": len(exp), "n_kontrol": len(kon), "variabel_numerik": {}, "variabel_kategorik": {}}

    for col in ("usia", "pg_pre", "sk_pre"):
        ve = np.array([safe_float(p[col]) for p in exp if p.get(col) is not None], dtype=float)
        vk = np.array([safe_float(p[col]) for p in kon if p.get(col) is not None], dtype=float)
        if len(ve) >= 2 and len(vk) >= 2:
            t_stat, p_t = stats.ttest_ind(ve, vk, equal_var=False)
            u_stat, p_u = stats.mannwhitneyu(ve, vk, alternative="two-sided")
            res["variabel_numerik"][col] = {
                "eksperimen": descriptive_stats(ve),
                "kontrol": descriptive_stats(vk),
                "t": r4(t_stat),
                "p_t": r4(p_t),
                "u": r4(u_stat),
                "p_mann_whitney": r4(p_u),
                "setara": bool(p_t >= 0.05),
            }

    for col in ("jk", "kelas", "hp_sendiri", "pernah_edukasi"):
        cats = sorted({str(p.get(col)) for p in participants if p.get(col) is not None})
        if len(cats) >= 2 and exp and kon:
            c_exp = Counter(str(p.get(col)) for p in exp if p.get(col) is not None)
            c_kon = Counter(str(p.get(col)) for p in kon if p.get(col) is not None)
            table = np.array([[c_exp.get(c, 0), c_kon.get(c, 0)] for c in cats], dtype=float)
            if table.sum() > 0 and np.all(table.sum(axis=0) > 0):
                chi2, p_chi, _, _ = stats.chi2_contingency(table)
                res["variabel_kategorik"][col] = {
                    "kategori": cats,
                    "eksperimen": {c: int(c_exp.get(c, 0)) for c in cats},
                    "kontrol": {c: int(c_kon.get(c, 0)) for c in cats},
                    "chi2": r4(chi2),
                    "p": r4(p_chi),
                    "setara": bool(p_chi >= 0.05),
                }

    return res


def analyze_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    participants: List[Dict[str, Any]] = payload.get("participants", [])
    expert_validations: List[Dict[str, Any]] = payload.get("expert_validations", [])
    pilot_stdkq: List[List[float]] = payload.get("pilot_stdkq_scores", [])
    pilot_attitude: List[List[float]] = payload.get("pilot_attitude_scores", [])
    sus_rows: List[List[float]] = payload.get("sus_items", [])
    readability_scores: List[float] = payload.get("readability_scores", [])
    response_scores: List[float] = payload.get("response_scores", [])
    n_boot = int(payload.get("bootstrap_resample", 5000))

    # 1. Alur partisipan TREND/CONSORT & ITT/PP
    total_allocated = len(participants)
    itt_list = [p for p in participants if p.get("pg_pre") is not None and p.get("sk_pre") is not None]
    complete_pair = [
        p for p in itt_list if p.get("pg_post") is not None and p.get("sk_post") is not None
    ]
    pp_list = [
        p for p in complete_pair
        if (int(p.get("kelompok", 0)) == 0) or (int(p.get("jml_sesi_selesai", 0)) >= 6)
    ]

    # 2. Efektivitas (H1, H2, H3) pada sampel lengkap (pasangan lengkap) dan Per-Protocol
    def run_eval_subset(rows: List[Dict[str, Any]]) -> Dict[str, Any]:
        if len(rows) < 6:
            return {"status": "data_kurang", "n": len(rows)}
        grp = np.array([int(p["kelompok"]) for p in rows], dtype=float)
        pg_pre = np.array([safe_float(p["pg_pre"]) for p in rows], dtype=float)
        pg_post = np.array([safe_float(p["pg_post"]) for p in rows], dtype=float)
        sk_pre = np.array([safe_float(p["sk_pre"]) for p in rows], dtype=float)
        sk_post = np.array([safe_float(p["sk_post"]) for p in rows], dtype=float)
        schools = [str(p.get("sekolah") or "") for p in rows]
        arms = {arm: {sc for sc, g in zip(schools, grp) if g == arm} for arm in set(grp)}
        if "" in schools or len(arms) != 2 or min(map(len, arms.values())) < 2:
            return {"status": "klaster_tidak_memadai", "n": len(rows),
                    "catatan": "Pengaruh sekolah dan intervensi tidak dapat dipisahkan. Sajikan perubahan deskriptif."}

        return {
            "n": len(rows),
            "h1_pengetahuan": run_ancova_and_quade(grp, pg_pre, pg_post, schools),
            "h2_sikap": run_ancova_and_quade(grp, sk_pre, sk_post, schools),
            "h3_mediasi_process_model4": run_process_model4(
                grp, pg_post, sk_post, cov_m=pg_pre, cov_y=sk_pre, n_boot=n_boot
            ),
        }

    # 3. Dose-response kelompok eksperimen
    exp_complete = [p for p in complete_pair if int(p.get("kelompok", 0)) == 1]
    dose_response: Dict[str, Any] = {"status": "data_kurang", "n": len(exp_complete)}
    if len(exp_complete) >= 5:
        sesi_arr = np.array([safe_float(p.get("jml_sesi_selesai", 0)) for p in exp_complete], dtype=float)
        pg_gain = np.array([safe_float(p["pg_post"]) - safe_float(p["pg_pre"]) for p in exp_complete], dtype=float)
        sk_gain = np.array([safe_float(p["sk_post"]) - safe_float(p["sk_pre"]) for p in exp_complete], dtype=float)
        if np.std(sesi_arr) > 0:
            r_pg, p_pg = stats.spearmanr(sesi_arr, pg_gain)
            r_sk, p_sk = stats.spearmanr(sesi_arr, sk_gain)
            dose_response = {
                "status": "ok",
                "n": len(exp_complete),
                "sesi_vs_gain_pengetahuan": {"rho_spearman": r4(r_pg), "p": r4(p_pg)},
                "sesi_vs_gain_sikap": {"rho_spearman": r4(r_sk), "p": r4(p_sk)},
            }

    # 4. SUS, keterbacaan, angket respon
    sus_vals = [s for row in sus_rows if (s := compute_sus_score(row)) is not None]
    sus_mean = float(np.mean(sus_vals)) if sus_vals else None
    usability = {
        "sus": {
            "n": len(sus_vals),
            "rerata": None if sus_mean is None else r4(sus_mean),
            "sd": None if len(sus_vals) < 2 else r4(np.std(sus_vals, ddof=1)),
            "kategori": "Belum ada data" if sus_mean is None else sus_category(sus_mean),
            "memenuhi_target_68": bool(sus_mean is not None and sus_mean > 68.0),
        },
        "keterbacaan_l10": descriptive_stats(np.array(readability_scores, dtype=float)) if readability_scores else {"n": 0},
        "angket_respon_l12": descriptive_stats(np.array(response_scores, dtype=float)) if response_scores else {"n": 0},
    }

    paired = []
    for code, name in [(1, "Intervensi"), (0, "Kontrol")]:
        group = [p for p in participants if p["kelompok"] == code]
        for tag, measure in [("pg", "Pengetahuan"), ("sk", "Sikap")]:
            pairs = [(p[tag+"_pre"],p[tag+"_post"]) for p in group
                     if p.get(tag+"_pre") is not None and p.get(tag+"_post") is not None]
            pre = np.array([a for a,b in pairs],dtype=float)
            post = np.array([b for a,b in pairs],dtype=float)
            paired.append(dict(group=name,measure=measure,allocated=len(group),n=len(pairs),
                               pre=descriptive_stats(pre),post=descriptive_stats(post),
                               delta=descriptive_stats(post-pre)))
    usability["by_phase"] = {}
    for phase in ("pilot","posttest"):
        vals = [s for u in payload.get("usability_records",[]) if u["tahap"]==phase
                and (s:=compute_sus_score(u.get("sus_items") or [])) is not None]
        usability["by_phase"][phase] = descriptive_stats(np.array(vals,dtype=float))
    # 5. Keterlaksanaan ringkas kelompok eksperimen
    exp_all = [p for p in participants if int(p.get("kelompok", 0)) == 1]
    sesi_done = np.array([safe_float(p.get("jml_sesi_selesai", 0)) for p in exp_all], dtype=float) if exp_all else np.array([])
    menit_arr = np.array([safe_float(p.get("menit_belajar", 0)) for p in exp_all], dtype=float) if exp_all else np.array([])
    keterlaksanaan = {
        "n_eksperimen": len(exp_all),
        "tuntas_minimal_6_sesi": int(np.sum(sesi_done >= 6)) if len(sesi_done) else 0,
        "persen_tuntas_minimal_6_sesi": r4((np.sum(sesi_done >= 6) / len(sesi_done)) * 100.0) if len(sesi_done) else 0.0,
        "sesi_selesai": descriptive_stats(sesi_done),
        "menit_belajar": descriptive_stats(menit_arr),
    }

    return {
        "paired": paired,
        "alur_partisipan": {
            "dialokasikan": total_allocated,
            "memiliki_pretest": len(itt_list),
            "lengkap_pre_post": len(complete_pair),
            "memenuhi_per_protocol": len(pp_list),
            "drop_out": max(0, len(itt_list) - len(complete_pair)),
        },
        "kesetaraan_baseline": baseline_balance(itt_list),
        "validasi_ahli": compute_expert_validations(expert_validations),
        "uji_coba_instrumen": {
            "pengetahuan_stdkq": compute_kr20(np.array(pilot_stdkq, dtype=float)) if pilot_stdkq else {"n": 0, "kr20": None},
            "sikap_pencegahan": compute_cronbach(np.array(pilot_attitude, dtype=float)) if pilot_attitude else {"n": 0, "cronbach_alpha": None},
        },
        "kepraktisan_dan_usability": usability,
        "keterlaksanaan": keterlaksanaan,
        "evaluasi_utama": run_eval_subset(complete_pair),
        "evaluasi_per_protocol": run_eval_subset(pp_list),
        "dose_response": dose_response,
    }


def main() -> int:
    if len(sys.argv) > 1:
        with open(sys.argv[1], "r", encoding="utf-8") as fh:
            payload = json.load(fh)
    else:
        payload = json.load(sys.stdin)

    result = analyze_payload(payload)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
