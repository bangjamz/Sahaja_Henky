<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Tabel operasional S1 dan S2: cek perasaan terenkripsi, permintaan bicara Guru BK,
// forum pra-moderasi, serta eskalasi 3 tingkat (L15).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mood_checkins', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->unsignedTinyInteger('level'); // 1 berat sampai 5 senang
            $table->json('tags_json')->nullable();
            $table->text('note_enc')->nullable(); // dienkripsi lewat cast encrypted Laravel
            $table->string('client_id', 80)->unique();
            $table->timestamps();
        });

        Schema::create('help_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->string('status', 20)->default('open'); // open | handled
            $table->foreignId('handled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('handled_at')->nullable();
            $table->text('note')->nullable();
            $table->timestamps();
        });

        Schema::create('forum_posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('class_id')->constrained('classes')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->text('body');
            $table->string('status', 20)->default('pending'); // pending | approved | rejected | escalated
            $table->foreignId('moderated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('moderated_at')->nullable();
            $table->string('reject_reason', 255)->nullable();
            $table->string('client_id', 80)->unique();
            $table->timestamps();
        });

        Schema::create('escalations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->string('source', 30); // help_request | forum_post | keyword
            $table->unsignedBigInteger('source_id')->nullable();
            $table->string('level', 12); // red | yellow | green (L15)
            $table->string('status', 20)->default('open'); // open | handled
            $table->text('note')->nullable();
            $table->foreignId('handled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('handled_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('escalations');
        Schema::dropIfExists('forum_posts');
        Schema::dropIfExists('help_requests');
        Schema::dropIfExists('mood_checkins');
    }
};
