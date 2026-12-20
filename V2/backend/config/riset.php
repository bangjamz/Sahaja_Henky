<?php

// Objek JSON berisi ID kelas dan tahap. Tanpa daftar eksplisit, semua tahap tertutup.
return ['kelas' => json_decode((string) env('SAHAJA_KELAS', '{}'), true, flags: JSON_THROW_ON_ERROR)];
