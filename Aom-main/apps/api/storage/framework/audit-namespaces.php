<?php

require __DIR__.'/../../vendor/autoload.php';

$files = Tests\Support\PhpStructureAuditor::files();
$failed = 0;

foreach ($files as $relative => $path) {
    $problems = Tests\Support\PhpStructureAuditor::audit($path);

    if ($problems === []) {
        continue;
    }

    $failed++;
    echo $relative, PHP_EOL;

    foreach ($problems as $problem) {
        echo '  - ', $problem, PHP_EOL;
    }
}

echo 'files=', count($files), ' failed=', $failed, PHP_EOL;
