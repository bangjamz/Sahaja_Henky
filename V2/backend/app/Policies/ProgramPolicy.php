<?php

namespace App\Policies;

use App\Domain\Akses\Akses;
use App\Enums\Role;
use App\Models\Program;
use App\Models\User;

class ProgramPolicy
{
    /**
     * Hanya peneliti, admin program, dan super admin bercakupan program ini
     * yang boleh melihat dasbor penelitian, menjalankan analisis statistik,
     * mengekspor dataset anonim, atau membuat tautan validasi ahli.
     */
    public function viewResearch(User $user, Program $program): bool
    {
        return Akses::punya($user, [
            Role::Researcher,
            Role::ResearcherPii,
            Role::ProgramAdmin,
            Role::SuperAdmin,
        ], $program);
    }
}
