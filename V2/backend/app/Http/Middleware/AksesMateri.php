<?php

namespace App\Http\Middleware;

use App\Http\Controllers\Api\PengukuranController;
use App\Models\Student;
use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

final class AksesMateri
{
    /** @param Closure(Request):Response $next */
    public function handle(Request $r, Closure $next): Response
    {
        /** @var User|Student|null $u */
        $u = $r->user();
        abort_unless(($u instanceof User && $u->roleAssignments()->active()->whereIn('role', ['researcher', 'super_admin', 'facilitator', 'content_author', 'content_reviewer', 'program_admin'])->exists()) || ($u instanceof Student && PengukuranController::tahap($u) === 'belajar'), 403);
        $response = $next($r);
        $response->headers->set('Cache-Control', 'private, no-store');

        return $response;
    }
}
