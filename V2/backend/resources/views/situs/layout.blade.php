<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    @if(!empty($noindex))
    <meta name="robots" content="noindex, nofollow">
    @endif
    <title>{{ $judul ?? 'SAHAJA' }}</title>
    <style>
        body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #F4F7FC; color: #0F172A; line-height: 1.6; }
        .wrap { max-width: 820px; margin: 0 auto; padding: 28px 20px 60px; }
        .card, .kartu { background: #FFFFFF; border: 1.5px solid #DCE5F2; border-radius: 18px; padding: 24px; margin-bottom: 16px; }
        .nav { display: flex; flex-wrap: wrap; gap: 16px; margin-bottom: 20px; font-size: 14px; font-weight: 700; }
        .nav a { color: #1D4ED8; text-decoration: none; }
        h1 { margin: 0 0 8px; font-size: 26px; color: #1E3A8A; }
        h2 { margin: 0 0 8px; font-size: 18px; color: #0F172A; }
        .muted, .mutasi { color: #475569; font-size: 14px; }
        .lencana { display: inline-block; background: #DBEAFE; color: #1E3A8A; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; margin-bottom: 8px; }
        .kotak-info { background: #F4F7FC; border: 1px solid #DCE5F2; border-radius: 12px; padding: 14px; font-size: 14px; }
        .tombol { display: inline-flex; align-items: center; justify-content: center; background: #1D4ED8; color: #FFFFFF; padding: 11px 18px; border-radius: 12px; font-weight: 700; font-size: 14px; text-decoration: none; }
        .tombol.sekunder { background: #EFF6FF; color: #1E3A8A; border: 1px solid #BFDBFE; }
    </style>
</head>
<body>
    <div class="wrap">
        <nav class="nav">
            <a href="{{ route('situs.beranda') }}">SAHAJA</a>
            <a href="{{ route('situs.privasi') }}">Kebijakan Privasi</a>
            <a href="{{ route('situs.hapus-akun') }}">Hapus Akun dan Data</a>
        </nav>
        @yield('konten')
    </div>
</body>
</html>
