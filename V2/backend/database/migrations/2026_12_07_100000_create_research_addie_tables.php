<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Tabel penelitian ADDIE: instrumen L05, validasi ahli L07-L09, usability L10-L12, progres sesi, dan fidelity L13-L14.
// Seluruh tabel di sini hanya menyimpan resp_code lewat relasi student_id, tanpa identitas asli (skema rahasia terpisah).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('instrument_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->string('phase', 20); // analysis | pilot | pretest | posttest
            $table->string('instrument_version', 20)->default('v1.0');
            $table->timestamp('started_at')->nullable();
            $table->timestamp('submitted_at');
            $table->unsignedSmallInteger('duration_minutes')->nullable();
            $table->string('display_class', 16)->default('mobile');
            $table->string('client_id', 80)->unique();
            $table->json('demographics_json')->nullable();
            $table->json('stdkq_answers_json')->nullable();
            $table->json('stdkq_scores_json')->nullable();
            $table->unsignedSmallInteger('stdkq_total')->nullable();
            $table->unsignedTinyInteger('stdkq_category')->nullable(); // 1 baik, 2 sedang, 3 kurang
            $table->json('attitude_answers_json')->nullable();
            $table->json('attitude_scores_json')->nullable();
            $table->unsignedSmallInteger('attitude_total')->nullable();
            $table->unsignedTinyInteger('attitude_category')->nullable(); // 1 baik, 2 sedang, 3 kurang
            $table->json('risk_factors_json')->nullable();
            $table->timestamps();

            $table->unique(['student_id', 'phase']);
        });

        Schema::create('usability_surveys', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->string('phase', 20); // pilot | posttest
            $table->json('sus_items_json')->nullable();
            $table->decimal('sus_score', 5, 2)->nullable();
            $table->decimal('readability_score', 5, 2)->nullable(); // L10
            $table->json('response_items_json')->nullable(); // L12 (16 butir)
            $table->decimal('response_mean', 4, 2)->nullable();
            $table->text('suggestion_text')->nullable();
            $table->string('client_id', 80)->unique();
            $table->timestamp('submitted_at');
            $table->timestamps();

            $table->unique(['student_id', 'phase']);
        });

        Schema::create('expert_validations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('program_id')->constrained('programs')->cascadeOnDelete();
            $table->string('validator_code', 30);
            $table->string('instrument_code', 10); // L07 | L08 | L09
            $table->string('expertise', 120);
            $table->string('token_hash', 128)->unique();
            $table->string('status', 20)->default('pending'); // pending | submitted
            $table->unsignedTinyInteger('max_scale')->default(4);
            $table->json('scores_json')->nullable();
            $table->text('notes')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamps();
        });

        Schema::create('session_progresses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->unsignedTinyInteger('session_no'); // 1 sampai 8
            $table->boolean('attended')->default(false);
            $table->boolean('completed')->default(false);
            $table->unsignedSmallInteger('quiz_score')->nullable();
            $table->unsignedSmallInteger('learning_minutes')->default(0);
            $table->unsignedSmallInteger('forum_posts_count')->default(0);
            $table->string('mode', 16)->default('class'); // class | self | makeup
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->unique(['student_id', 'session_no']);
        });

        Schema::create('fidelity_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('class_id')->constrained('classes')->cascadeOnDelete();
            $table->unsignedTinyInteger('session_no'); // 1 sampai 8
            $table->string('kind', 10); // L13 | L14
            $table->decimal('fidelity_percent', 5, 2)->nullable();
            $table->json('payload_json')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fidelity_records');
        Schema::dropIfExists('session_progresses');
        Schema::dropIfExists('expert_validations');
        Schema::dropIfExists('usability_surveys');
        Schema::dropIfExists('instrument_submissions');
    }
};
