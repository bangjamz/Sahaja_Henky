<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('instrument_drafts', function (Blueprint $t) {
            $t->foreignId('student_id')->primary()->constrained()->cascadeOnDelete();
            $t->uuid('revision');
            $t->text('ciphertext');
            $t->timestamp('updated_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('instrument_drafts');
    }
};
