<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('session_contents', function (Blueprint $table) {
            $table->id();
            $table->unsignedTinyInteger('session_number')->unique();
            $table->string('title', 160);
            $table->text('summary')->nullable();
            $table->longText('body_html')->nullable();
            $table->json('steps_json')->nullable();
            $table->json('myth_facts_json')->nullable();
            $table->json('quiz_json')->nullable();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::table('students', function (Blueprint $table) {
            $table->text('avatar_photo_data')->nullable()->after('avatar');
            $table->string('certificate_code', 32)->nullable()->unique()->after('status');
            $table->timestamp('certificate_issued_at')->nullable()->after('certificate_code');
        });
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn(['avatar_photo_data', 'certificate_code', 'certificate_issued_at']);
        });

        Schema::dropIfExists('session_contents');
    }
};
