<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('classes', function (Blueprint $t) {
            $t->string('research_stage', 24)->nullable();
        });
        Schema::table('usability_surveys', function (Blueprint $t) {
            $t->json('followup')->nullable();
            $t->uuid('followup_id')->nullable()->unique();
        });
        Schema::table('students', function (Blueprint $t) {
            $t->timestamp('verified_at')->nullable();
            $t->timestamp('withdrawn_at')->nullable();
        });
        Schema::table('expert_validations', function (Blueprint $t) {
            $t->timestamp('revoked_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('classes', fn (Blueprint $t) => $t->dropColumn('research_stage'));
        Schema::table('usability_surveys', fn (Blueprint $t) => $t->dropColumn(['followup', 'followup_id']));
        Schema::table('students', fn (Blueprint $t) => $t->dropColumn(['verified_at', 'withdrawn_at']));
        Schema::table('expert_validations', fn (Blueprint $t) => $t->dropColumn('revoked_at'));
    }
};
