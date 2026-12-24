<?php

use Tests\Support\PhpStructureAuditor;

test('application files are included in the namespace and import audit', function () {
    expect(PhpStructureAuditor::files())->not->toBeEmpty();
});

test('namespace and linked files are correct', function (string $path) {
    $problems = PhpStructureAuditor::audit($path);

    expect(implode(PHP_EOL, $problems))->toBe('');
})->with(PhpStructureAuditor::files());
