<?php

namespace App\Http\Controllers\Api;

use App\Domain\Akses\Akses;
use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Models\ParentConsent;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Persetujuan Orang Tua Digital (Informed Consent L02).
 * Orang tua mengisi formulir L02 dengan email dan identitas anak -> langsung menerbitkan
 * kode aktivasi 6 karakter agar siswa bisa langsung aktif, sekaligus tersimpan terenkripsi
 * di dasbor dr. Henky untuk dicetak sebagai bukti etik KEPK.
 */
class IzinOrangTuaController extends Controller
{
    public function simpan(Request $request): JsonResponse
    {
        $data = $request->validate([
            'parent_name' => ['required', 'string', 'min:3', 'max:120'],
            'parent_email' => ['required', 'email', 'max:255'],
            'student_name' => ['required', 'string', 'min:3', 'max:120'],
            'relation' => ['required', 'string', 'in:ayah,ibu,wali'],
            'school_name' => ['required', 'string', 'min:3', 'max:120'],
            'class_name' => ['required', 'string', 'min:1', 'max:60'],
            'agreed' => ['required', 'accepted'],
        ]);

        $plainCode = AuthSiswaController::buatKodeEnamKarakter();
        $consentCode = 'L02-'.strtoupper(Str::random(10));

        [$student, $consent] = DB::transaction(function () use ($data, $request, $plainCode, $consentCode): array {
            $class = $this->siapkanKelas((string) $data['school_name'], (string) $data['class_name']);

            $urutan = Student::query()->count() + 1;
            $respCode = sprintf('SHJ-%04d', $urutan);
            while (Student::query()->where('resp_code', $respCode)->exists()) {
                $urutan++;
                $respCode = sprintf('SHJ-%04d', $urutan);
            }

            $student = Student::query()->forceCreate([
                'class_id' => $class->id,
                'resp_code' => $respCode,
                'status' => 'invited',
                'parent_consent_at' => now(),
            ]);

            $consent = ParentConsent::query()->create([
                'student_id' => $student->id,
                'consent_code' => $consentCode,
                'parent_name_enc' => trim((string) $data['parent_name']),
                'parent_email_enc' => strtolower(trim((string) $data['parent_email'])),
                'student_name_enc' => trim((string) $data['student_name']),
                'relation' => (string) $data['relation'],
                'school_name' => trim((string) $data['school_name']),
                'class_name' => trim((string) $data['class_name']),
                'ip_hash' => $request->ip() ? hash('sha256', (string) $request->ip()) : null,
                'agreed_at' => now(),
            ]);

            DB::table('activation_codes')->insert([
                'code_hash' => hash('sha256', $plainCode),
                'student_id' => $student->id,
                'expires_at' => now()->addDays(14),
                'used_at' => null,
            ]);

            DB::table('audit_log')->insert([
                'user_id' => null,
                'action' => 'parent_consent.submitted',
                'target' => 'consent:'.$consentCode,
                'created_at' => now(),
            ]);

            return [$student, $consent];
        });

        $appUrl = rtrim((string) config('app.url', 'https://appsahaja.my.id'), '/');

        return response()->json([
            'status' => 'disetujui',
            'consent_code' => $consent->consent_code,
            'resp_code' => $student->resp_code,
            'kode_aktivasi' => $plainCode,
            'berlaku_hingga' => now()->addDays(14)->toIso8601String(),
            'tautan_aktivasi_siswa' => $appUrl.'/siswa/aktivasi?kode='.$plainCode,
            'tautan_cetak_bukti' => $appUrl.'/izin-orangtua/cetak/'.$consent->consent_code,
        ], 201);
    }

    public function daftar(Request $request): JsonResponse
    {
        /** @var User|null $user */
        $user = $request->user();
        if (! $user instanceof User) {
            abort(403);
        }

        $ids = SchoolClass::all()->filter(fn (SchoolClass $k) => Akses::punya($user, Role::ResearcherPii, $k))->modelKeys();
        abort_if(! $ids, 403);

        $appUrl = rtrim((string) config('app.url', 'https://appsahaja.my.id'), '/');

        $items = ParentConsent::query()
            ->whereHas('student', fn ($q) => $q->whereIn('class_id', $ids))->with('student.identity')
            ->latest('agreed_at')
            ->limit(500)
            ->get()
            ->map(fn (ParentConsent $c): array => [
                'id' => $c->id,
                'consent_code' => $c->consent_code,
                'student_id' => $c->student_id,
                'resp_code' => $c->student?->resp_code,
                'student_status' => $c->student?->status,
                'pseudonym' => $c->student?->pseudonym,
                'parent_name' => $c->parent_name_enc,
                'parent_email' => $c->parent_email_enc,
                'student_name' => $c->student->identity->real_name_enc ?? $c->student_name_enc,
                'relation' => $c->relation,
                'school_name' => $c->school_name,
                'class_name' => $c->class_name,
                'agreed_at' => $c->agreed_at->toIso8601String(),
                'tautan_cetak_bukti' => $appUrl.'/izin-orangtua/cetak/'.$c->consent_code,
            ])
            ->values()
            ->all();

        return response()->json([
            'total' => count($items),
            'daftar' => $items,
        ]);
    }

    /**
     * Impor massal (Bulk) siswa yang persetujuan orang tuanya (L02) sudah terkumpul.
     */
    public function imporMassal(Request $request): JsonResponse
    {
        /** @var User|null $user */
        $user = $request->user();
        if (! $user instanceof User) {
            abort(403);
        }

        $boleh = $user->roleAssignments()
            ->active()
            ->whereIn('role', [
                Role::SuperAdmin->value,
                Role::ProgramAdmin->value,
                Role::Researcher->value,
                Role::ResearcherPii->value,
                Role::SchoolAdmin->value,
            ])
            ->exists();

        if (! $boleh) {
            abort(403, 'Hanya Admin atau Peneliti yang dapat melakukan impor massal siswa.');
        }

        $data = $request->validate([
            'baris' => ['required', 'array', 'min:1', 'max:200'],
            'baris.*.bukti_l02' => ['required', 'string', 'min:5', 'max:64', 'distinct'],
            'baris.*.tanggal_l02' => ['required', 'date', 'before_or_equal:now'],
            'baris.*.student_name' => ['required', 'string', 'min:2', 'max:120'],
            'baris.*.school_name' => ['required', 'string', 'min:2', 'max:120'],
            'baris.*.class_name' => ['required', 'string', 'min:1', 'max:60'],
            'baris.*.parent_name' => ['required', 'string', 'min:2', 'max:120'],
            'baris.*.parent_email' => ['required', 'email', 'max:255'],
            'baris.*.relation' => ['required', 'string', 'in:ayah,ibu,wali'],
        ]);

        $hasil = DB::transaction(function () use ($data, $user): array {
            $keluaran = [];
            foreach ($data['baris'] as $row) {
                $class = self::siapkanKelasUntuk((string) $row['school_name'], (string) $row['class_name']);
                abort_unless(Akses::punya($user, Role::ResearcherPii, $class), 403);
                $urutan = Student::query()->count() + 1;
                $respCode = sprintf('SHJ-%04d', $urutan);
                while (Student::query()->where('resp_code', $respCode)->exists()) {
                    $urutan++;
                    $respCode = sprintf('SHJ-%04d', $urutan);
                }

                $plainCode = AuthSiswaController::buatKodeEnamKarakter();
                $consentCode = 'L02-'.strtoupper(substr(hash('sha256', trim($row['bukti_l02'])), 0, 16));
                abort_if(ParentConsent::where('consent_code', $consentCode)->exists(), 409);

                $student = Student::query()->forceCreate([
                    'class_id' => $class->id,
                    'resp_code' => $respCode,
                    'status' => 'invited',
                    'parent_consent_at' => $row['tanggal_l02'],
                ]);

                ParentConsent::query()->create([
                    'student_id' => $student->id,
                    'consent_code' => $consentCode,
                    'parent_name_enc' => trim((string) $row['parent_name']),
                    'parent_email_enc' => strtolower(trim((string) ($row['parent_email'] ?? 'tercatat-offline@appsahaja.my.id'))),
                    'student_name_enc' => trim((string) $row['student_name']),
                    'relation' => (string) ($row['relation'] ?? 'ibu'),
                    'school_name' => trim((string) $row['school_name']),
                    'class_name' => trim((string) $row['class_name']),
                    'agreed_at' => $row['tanggal_l02'],
                ]);

                DB::table('activation_codes')->insert([
                    'code_hash' => hash('sha256', $plainCode),
                    'student_id' => $student->id,
                    'expires_at' => now()->addDays(30),
                    'used_at' => null,
                ]);

                $keluaran[] = [
                    'student_name' => trim((string) $row['student_name']),
                    'school_name' => trim((string) $row['school_name']),
                    'class_name' => trim((string) $row['class_name']),
                    'resp_code' => $respCode,
                    'consent_code' => $consentCode,
                    'kode_aktivasi' => $plainCode,
                ];
            }

            DB::table('audit_log')->insert([
                'user_id' => $user->id,
                'action' => 'student.bulk_imported',
                'target' => 'count:'.count($keluaran),
                'created_at' => now(),
            ]);

            return $keluaran;
        });

        return response()->json([
            'total_dibuat' => count($hasil),
            'kartu' => $hasil,
        ], 201);
    }

    public static function siapkanKelasUntuk(string $schoolName, string $className): SchoolClass
    {
        return (new self)->siapkanKelas($schoolName, $className);
    }

    private function siapkanKelas(string $schoolName, string $className): SchoolClass
    {
        $list = SchoolClass::query()->where('name', trim($className))
            ->whereHas('school', fn ($q) => $q->where('name', trim($schoolName)))
            ->whereHas('cohort', fn ($q) => $q->where('status', 'active'))
            ->where(fn ($q) => $q->whereIn('id', array_keys(config('riset.kelas', [])))->orWhereIn('research_stage', ['analysis', 'pilot', 'pretest']))->limit(2)->get();
        abort_unless($list->count() === 1, 422, 'Sekolah dan kelas belum terdaftar secara unik. Hubungi petugas.');

        return $list->firstOrFail();
    }
}
