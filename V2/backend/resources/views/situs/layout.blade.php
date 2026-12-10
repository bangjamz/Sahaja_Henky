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
        body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #F7F9FB; color: #1F2933; line-height: 1.6; }
        .wrap { max-width: 820px; margin: 0 auto; padding: 28px 20px 60px; }
        .card { background: #FFFFFF; border: 1.5px solid #E3E8EE; border-radius: 18px; padding: 22px; margin-bottom: 16px; }
        .nav { display: flex; flex-wrap: wrap; gap: 14px; margin-bottom: 20px; font-size: 14px; font-weight: 700; }
        .nav a { color: #006766; text-decoration: none; }
        h1 { margin: 0 0 8px; font-size: 26px; color: #006766; }
        h2 { margin: 0 0 8px; font-size: 18px; color: #1F2933; }
        .muted { color: #5B6770; font-size: 14px; }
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
