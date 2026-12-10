@extends('situs.layout', ['judul' => 'Halaman Keluarga SAHAJA', 'noindex' => true])

@section('konten')
    <section class="card">
        <h1>Kartu Obrolan Keluarga (Tanpa Akun)</h1>
        <p class="muted">Bapak/Ibu, halaman ini berisi pemantik obrolan ringan mingguan di rumah. Halaman ini tidak memerlukan akun, tidak menyimpan pelacak, dan tidak menampilkan data pribadi anak.</p>
    </section>

    @foreach($kartu as $item)
        <section class="card">
            <h2>Minggu {{ $item['minggu'] }}: {{ $item['topik'] }}</h2>
            <p><strong>Coba tanyakan:</strong> {{ $item['tanya'] }}</p>
            <p class="muted">Sebaiknya dihindari: menginterogasi, menakut-nakuti, atau meminta memeriksa isi buku harian aplikasi anak.</p>
        </section>
    @endforeach
@endsection
