<?php

use App\Enums\Role;
use App\Enums\ScopeType;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Laravel\Sanctum\Sanctum;

it('membatasi unggahan dan memberi ekstensi sesuai format gambar', function () {
    $path = '/api/staf/konten/unggah-gambar';
    $this->postJson($path)->assertUnauthorized();
    Sanctum::actingAs(stafDenganPeran(Role::Facilitator, ScopeType::Platform));
    $this->postJson($path)->assertForbidden();
    Sanctum::actingAs(stafDenganPeran(Role::ContentAuthor, ScopeType::Platform));
    $this->postJson($path, ['gambar' => UploadedFile::fake()->createWithContent('contoh.png', 'bukan gambar')])->assertUnprocessable();
    $dir = sys_get_temp_dir().'/sahaja-media-'.bin2hex(random_bytes(8));
    $old = public_path();
    app()->usePublicPath($dir);
    try {
        $file = UploadedFile::fake()->createWithContent('materi.jpeg', (string) file_get_contents($old.'/favicon.png'));
        $result = $this->postJson($path, ['gambar' => $file])->assertCreated();
        $url = $result->json('url');
        expect($url)->toMatch('~^/unggahan/sesi-[a-z0-9-]+[.]png$~');
        expect(is_file($dir.$url))->toBeTrue();
    } finally {
        app()->usePublicPath($old);
        File::deleteDirectory($dir);
    }
});
