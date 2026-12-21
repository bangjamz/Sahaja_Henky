<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>SAHAJA | Sahabat Remaja Jaga Diri</title>
<meta name="description" content="Ruang belajar kesehatan remaja untuk siswa SMP. Masuk ke kelas, baca persetujuan orang tua, atau buka dasbor pendamping.">
<meta name="theme-color" content="#5536e9">
<link rel="icon" href="/aset/kuncup.svg">
<style>
@font-face{font-family:Jakarta;font-weight:200 800;font-display:swap;src:url(data:font/woff2;base64,{{ base64_encode(file_get_contents(resource_path('fonts/plus-jakarta-sans-latin-wght-normal.woff2'))) }}) format('woff2')}
:root{--purple:#5536e9;--lime:#d0ff65;--ink:#171837;--paper:#f6f5ff;--muted:#484860;--small:.91rem;--body:1.0625rem;--heading:clamp(2rem,4vw,3.6rem)}
*{box-sizing:border-box}
body{margin:0;color:var(--ink);font:var(--body)/1.6 Jakarta,system-ui,sans-serif}
a{color:inherit;text-decoration:none;font-weight:700}
a:hover{text-decoration:underline;text-underline-offset:.3em}
:focus-visible{outline:3px solid currentColor;outline-offset:5px}
.wrap{width:min(88%,1160px);margin:auto}
.stage{background:var(--purple);color:white;overflow:hidden;position:relative;isolation:isolate}
header,nav,.brand,footer,.action,.staff,summary{display:flex;align-items:center}
header,footer,summary{justify-content:space-between}
header{padding-block:26px;position:relative;z-index:1}
.brand{gap:8px;font-size:1.5rem;letter-spacing:-.035em;font-weight:800}
.brand svg{width:42px;color:var(--lime)}
nav,footer{gap:clamp(18px,3vw,48px);font-size:var(--small)}
.staff,.action{gap:12px;border-radius:100px;padding:11px 21px}
.staff{border:1px solid #ffffff96}
.staff:hover{background:#ffffff18}
.arrow{width:1.25em;height:1.25em}
.hero{text-align:center;position:relative;padding:clamp(72px,7vw,120px) 0 clamp(100px,10vw,172px);max-width:1680px;margin:auto}
h1,h2,p{margin:0}
h1{font-size:clamp(3rem,7.6vw,8rem);line-height:1.04;letter-spacing:-.04em;word-spacing:.05em;font-weight:800}
h1 span{display:block;color:var(--lime)}
.hero p{max-width:46ch;margin:26px auto 30px;text-wrap:balance}
.action{background:var(--lime);color:var(--ink);width:fit-content;margin:auto;padding:17px 30px;font-weight:800;gap:20px;box-shadow:0 5px 0 var(--ink)}
.action:hover,.staff:hover{text-decoration:none}
.action:focus-visible{outline-color:white}
.art{position:absolute;width:22%;top:9%;pointer-events:none;z-index:-1}
.left{left:0}.right{right:0}
.wave{display:block;width:100%;position:absolute;bottom:-1px;z-index:-1}
section.wrap{display:grid;grid-template-columns:40% 1fr;gap:6%;padding-block:clamp(56px,7vw,112px)}
h2{font-size:var(--heading);line-height:1.1;letter-spacing:-.035em}
h2 span{display:block;color:var(--purple)}
section p{color:var(--muted);margin-top:18px;max-width:46ch}
details{border-bottom:1px solid #d9d9e9}
summary{cursor:pointer;list-style:none;gap:16px;font-weight:750;padding:22px 0}
summary::-webkit-details-marker{display:none}
summary:after{content:"";flex:none;width:30px;height:30px;border-radius:50%;background:linear-gradient(var(--purple) 0 0) center/14px 2px no-repeat,linear-gradient(var(--purple) 0 0) center/2px 14px no-repeat white;box-shadow:0 0 0 1px #d9d9e9}
details[open] summary:after{background-size:14px 2px,0 0}
summary:hover,details[open] summary,details a,footer a:hover{color:var(--purple)}
details p{margin:0 0 24px}
details a{text-decoration:underline;text-underline-offset:.2em}
.tint{background:var(--paper)}
ol{padding:0;margin:0;counter-reset:item;list-style:none}
li{display:flex;gap:16px;align-items:center;padding:13px 0;font-weight:650}
li+li{border-top:1px solid #dedcf1}
li:before{counter-increment:item;content:counter(item);display:grid;place-items:center;width:36px;height:36px;flex:none;border-radius:50%;background:var(--tone);font-weight:800}
footer{padding-block:36px;flex-wrap:wrap}
footer strong{margin-right:auto}
@media(prefers-reduced-motion:no-preference){
 .action,.arrow{transition:transform 180ms ease-out}
 .action:hover{transform:translateY(-3px)}
 a:hover .arrow{transform:translateX(4px)}
 .art{animation:enter .48s ease-out}
 @keyframes enter{from{transform:translateY(16px);opacity:0}}
}
@media(max-width:960px){
 header{flex-wrap:wrap;row-gap:18px}
 nav{order:3;width:100%;justify-content:center}
 .staff{font-size:var(--small)}
 .art{top:16%}
 .hero p{width:58%}
 section.wrap{grid-template-columns:1fr;gap:26px}
}
@media(max-width:680px){
 header{padding-block:18px}
 .brand{font-size:1.16rem;gap:4px}
 .brand svg{width:32px}
 .staff{padding:9px 14px;gap:6px}
 nav{font-size:.82rem;gap:10px;justify-content:space-between}
 .hero{padding:40px 0 54vw}
 h1{font-size:10.5vw}
 .hero p{width:86%;margin:22px auto 26px}
 .art{width:30%;top:auto;bottom:0}
 .right{right:10%}
 .left{left:10%}
 footer{gap:16px}
 footer strong{width:100%}
}
@media(max-width:360px){.staff svg{display:none}nav{flex-wrap:wrap;justify-content:center}}
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<defs>
<symbol id="arrow" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7" stroke="currentColor" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></symbol>
</defs>
</svg>
<main>
<div class="stage">
<header class="wrap">
<a class="brand" href="/" aria-label="SAHAJA, beranda">
<svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="7.5" stroke-linejoin="round"><path d="M49 85C28 84 10 66 10 37C32 38 50 55 50 85ZM50 85C51 55 69 38 90 37C90 66 72 84 50 85ZM50 14C34 14 34 38 50 38C66 38 66 14 50 14Z"/></svg>SAHAJA</a>
<nav aria-label="Panduan"><a href="#cara-mulai">Cara mulai</a><a href="#sesi">Topik belajar</a><a href="/izin-orangtua">Izin orang tua</a></nav>
<a class="staff" href="/pendamping/" aria-label="Pendamping, masuk dasbor fasilitator dan peneliti">Pendamping <svg class="arrow" aria-hidden="true"><use href="#arrow"/></svg></a>
</header>
<div class="hero">
<h1>Sahabat Remaja <span>Jaga Diri</span></h1>
<p>Kenali perubahan tubuh, jaga batas diri, dan dukung teman dalam delapan sesi belajar di SMP.</p>
<a class="action" href="/siswa/">Buka ruang siswa <svg class="arrow" aria-hidden="true"><use href="#arrow"/></svg></a>
@include('situs.ilustrasi-beranda')
</div>
<svg class="wave" aria-hidden="true" viewBox="0 0 1440 62"><path fill="white" d="M0 14Q330 94 765 35T1440 25V62H0Z"/></svg>
</div>
<section class="wrap" id="cara-mulai">
<div><h2>Baru pertama <span>ikut kelas?</span></h2><p>Siapkan kode aktivasi dari orang tua atau pendamping. Kamu bisa belajar lewat ponsel atau komputer.</p></div>
<div>
<details open><summary>Dari mana aku dapat kode?</summary><p>Ajak orang tua atau wali membaca <a href="/izin-orangtua">lembar persetujuan</a>. Jika sekolah sudah membagikan kode, ikuti petunjuk pendamping kelasmu.</p></details>
<details><summary>Sudah punya kode, lalu bagaimana?</summary><p>Buka <a href="/siswa/aktivasi">aktivasi siswa</a> dan masukkan enam karakter kode. Baca penjelasan kegiatan. Kalau kamu bersedia ikut, pilih nama samaran dan buat PIN. Kamu boleh memilih untuk tidak ikut.</p></details>
<details><summary>Bagaimana cara masuk lagi?</summary><p>Buka <a href="/siswa/">ruang siswa</a>. Jika diminta masuk lagi, pilih “Masuk PIN” dan gunakan nama samaran serta PIN kamu. Kalau lupa PIN, hubungi pendamping.</p></details>
<details><summary>Bisa pasang SAHAJA di ponsel?</summary><p>Buka <a href="/siswa/">aplikasi siswa</a>. Di Chrome Android, ketuk menu tiga titik. Di Safari iPhone, ketuk Bagikan. Lalu pilih “Tambahkan ke Layar Utama”.</p></details>
<details><summary>Di mana guru dan peneliti masuk?</summary><p>Guru, fasilitator, dan peneliti menggunakan <a href="/pendamping/">dasbor pendamping</a>. Menu yang tersedia mengikuti peran masing-masing.</p></details>
</div>
</section>
<div class="tint">
<section class="wrap" id="sesi">
<div><h2>Apa yang akan <span>kamu pelajari?</span></h2><p>Mulai dari perubahan tubuh hingga cara mencari bantuan. Setiap sesi dibuka sesuai jadwal kelasmu.</p></div>
<ol aria-label="Delapan sesi belajar">
@foreach (json_decode(file_get_contents(resource_path('sesi-v1.2.json')), true, 512, JSON_THROW_ON_ERROR) as $session)
<li style="--tone:{{ ['#d2ff73','#e1d8ff','#ffc7ba','#a2edee','#ffe0a2','#b4dbff','#ffcced','#c5f6db'][$loop->index % 8] }}">{{ $session['title'] }}</li>
@endforeach
</ol>
</section>
</div>
</main>
<footer class="wrap"><strong>SAHAJA · Sahabat Remaja Jaga Diri</strong><a href="/privasi">Kebijakan privasi</a><a href="/hapus-akun">Hapus akun</a></footer>
</body>
</html>
