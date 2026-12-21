<?php

it('menampilkan jalur masuk dan judul sesi tanpa memuat isi materi', function () {
    $sessions = json_decode(file_get_contents(resource_path('sesi-v1.2.json')), true, 512, JSON_THROW_ON_ERROR);

    foreach (['/', '/situs'] as $path) {
        $page = $this->get($path)->assertOk()
            ->assertSeeInOrder(array_column($sessions, 'title'))
            ->assertDontSee('<script', false);

        foreach (['/siswa/', '/siswa/aktivasi', '/pendamping/', '/izin-orangtua', '/privasi', '/hapus-akun'] as $link) {
            $page->assertSee('href="'.$link.'"', false);
        }

        foreach ($sessions as $session) {
            $page->assertDontSee($session['body_html'], false);
        }
    }
});
