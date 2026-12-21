<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('sahaja:periksa-rilis', function (): int {
    $db = DB::connection();
    $schema = $db->getSchemaBuilder();
    $flags = [];
    $pending = array_diff(array_map(fn ($path) => basename($path, '.php'), glob(database_path('migrations/*.php')) ?: []), $db->table('migrations')->pluck('migration')->all());
    $this->line('Migrasi tertunda '.count($pending));
    if ($pending) {
        $flags[] = 'Jalankan migrasi pada salinan terpisah dan cocokkan jumlah baris.';
    }
    foreach (['students', 'instrument_submissions', 'usability_surveys', 'instrument_drafts', 'session_contents'] as $table) {
        if ($schema->hasTable($table)) {
            $this->line($table.' '.$db->table($table)->count());
        }
    }
    foreach (['researcher', 'researcher_pii', 'facilitator'] as $role) {
        $count = $db->table('role_assignments')->whereNull('revoked_at')->where('role', $role)->distinct()->count('user_id');
        $this->line($role.' '.$count);
        if (! $count) {
            $flags[] = 'Periksa penugasan '.$role;
        }
    }
    if ($schema->hasColumn('students', 'verified_at')) {
        $missing = $db->table('students')->where('status', 'active')->where(function ($q) {
            $q->whereNull('verified_at')->orWhereNull('parent_consent_at')->orWhereNull('assent_at')->orWhereNull('activated_at')->orWhereNotNull('withdrawn_at');
        })->count();
        if ($missing) {
            $flags[] = 'Periksa kelengkapan izin dan aktivasi '.$missing.' peserta aktif.';
        }
    }
    if ($schema->hasColumn('classes', 'research_stage')) {
        $closed = $db->table('classes')->join('cohorts', 'classes.cohort_id', '=', 'cohorts.id')->where('cohorts.status', 'active')->whereNull('classes.research_stage')->count();
        if ($closed) {
            $flags[] = 'Periksa tahap '.$closed.' kelas aktif yang masih kosong di basis data.';
        }
    }
    if ($db->table('programs')->where('title', 'like', '%[SIMULASI]%')->exists()) {
        $flags[] = 'Program simulasi terdeteksi. Jangan pindahkan data latihan.';
    }
    if (config('database.connections.pgsql.username') === config('database.connections.pgsql_rahasia.username')) {
        $flags[] = 'Akun basis data identitas masih sama dengan akun utama.';
    }
    if (! app()->environment('production') || config('app.debug') || ! str_starts_with(config('app.url'), 'https://')) {
        $flags[] = 'Konfigurasi lingkungan belum untuk produksi.';
    }
    foreach ($flags as $flag) {
        $this->warn($flag);
    }
    $this->line('Periksa terpisah bukti pemulihan, kunci enkripsi, cakupan kelas dan uji perangkat.');

    return count($flags) > 0 ? 1 : 0;
})->purpose('Memeriksa indikator kesiapan SAHAJA tanpa menampilkan data pribadi atau mengubah data.');
