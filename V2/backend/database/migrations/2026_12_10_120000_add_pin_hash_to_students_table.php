<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->string('pin_hash')->nullable()->after('avatar');
        });

        Schema::create('parent_consents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->string('consent_code', 32)->unique();
            $table->text('parent_name_enc');
            $table->text('parent_email_enc');
            $table->text('student_name_enc');
            $table->string('relation', 30)->default('orang_tua');
            $table->string('school_name', 120);
            $table->string('class_name', 60);
            $table->string('ip_hash', 128)->nullable();
            $table->timestamp('agreed_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('parent_consents');

        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn('pin_hash');
        });
    }
};
