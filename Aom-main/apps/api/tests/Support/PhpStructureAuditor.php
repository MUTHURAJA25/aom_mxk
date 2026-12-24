<?php

namespace Tests\Support;

use FilesystemIterator;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;

/**
 * Checks that application PHP files follow PSR-4 and that every import
 * and class reference resolves to a real class, interface, trait, or enum.
 */
class PhpStructureAuditor
{
    /**
     * @var array<string, string>
     */
    private const PSR4 = [
        'database/factories/' => 'Database\\Factories',
        'database/seeders/' => 'Database\\Seeders',
        'app/' => 'App',
    ];

    /**
     * @var list<string>
     */
    private const NON_CLASSES = [
        'self', 'parent', 'static', 'mixed', 'void', 'never', 'iterable', 'callable',
        'array', 'object', 'string', 'int', 'float', 'bool', 'false', 'true', 'null',
        'boolean', 'integer', 'double',
    ];

    /**
     * Relative path => absolute path, for every named PHP type under the PSR-4 roots.
     *
     * @return array<string, string>
     */
    public static function files(): array
    {
        $root = self::root();
        $files = [];

        foreach (array_keys(self::PSR4) as $directory) {
            $absolute = $root.DIRECTORY_SEPARATOR.str_replace('/', DIRECTORY_SEPARATOR, rtrim($directory, '/'));

            if (! is_dir($absolute)) {
                continue;
            }

            $iterator = new RecursiveIteratorIterator(
                new RecursiveDirectoryIterator($absolute, FilesystemIterator::SKIP_DOTS)
            );

            foreach ($iterator as $file) {
                if (! $file->isFile() || $file->getExtension() !== 'php') {
                    continue;
                }

                $path = $file->getPathname();
                $relative = ltrim(substr(self::normalize($path), strlen(self::normalize($root))), '/');
                $files[$relative] = $path;
            }
        }

        ksort($files);

        return $files;
    }

    /**
     * @return list<string> Human-readable problems. Empty when the file is linked correctly.
     */
    public static function audit(string $path): array
    {
        $code = file_get_contents($path);
        $tokens = token_get_all($code);

        $namespace = self::declaredNamespace($tokens);
        $expectedNamespace = self::expectedNamespace($path);
        $declaredTypes = self::declaredTypes($tokens);
        $filename = pathinfo($path, PATHINFO_FILENAME);
        $imports = self::imports($tokens);

        $problems = [];

        if ($namespace !== $expectedNamespace) {
            $problems[] = "namespace [{$namespace}] does not match [{$expectedNamespace}]";
        }

        if (! in_array($filename, $declaredTypes, true)) {
            $problems[] = "{$filename}.php does not declare a matching class, interface, trait, or enum";
        } elseif (! self::symbolExists($expectedNamespace.'\\'.$filename)) {
            $problems[] = "{$expectedNamespace}\\{$filename} cannot be autoloaded from this file";
        }

        $aliasMap = [];

        foreach ($imports as $import) {
            $aliasMap[$import['alias']] = $import['fqcn'];

            if (! self::importExists($import['fqcn'], $import['kind'])) {
                $problems[] = "imported {$import['kind']} [{$import['fqcn']}] does not exist";
            }

            if (! self::aliasIsUsed($code, $import['alias'])) {
                $problems[] = "imported [{$import['alias']}] is not used in the file";
            }
        }

        foreach (self::references($tokens) as $reference) {
            if (! self::referenceResolves($reference, $namespace, $aliasMap)) {
                $problems[] = "[{$reference}] is not imported and does not exist in namespace [{$namespace}]";
            }
        }

        return array_values(array_unique($problems));
    }

    public static function symbolExists(string $fqcn): bool
    {
        return enum_exists($fqcn)
            || trait_exists($fqcn)
            || interface_exists($fqcn)
            || class_exists($fqcn);
    }

    private static function root(): string
    {
        return dirname(__DIR__, 2);
    }

    private static function normalize(string $path): string
    {
        return str_replace('\\', '/', $path);
    }

    private static function expectedNamespace(string $path): string
    {
        $root = self::normalize(self::root());
        $relative = ltrim(substr(self::normalize($path), strlen($root)), '/');

        foreach (self::PSR4 as $directory => $prefix) {
            if (! str_starts_with($relative, $directory)) {
                continue;
            }

            $inside = substr($relative, strlen($directory));
            $folder = dirname($inside);

            if ($folder === '.' || $folder === '') {
                return $prefix;
            }

            return $prefix.'\\'.str_replace('/', '\\', $folder);
        }

        return '';
    }

    /**
     * @param list<array{0: int, 1: string, 2: int}|string> $tokens
     */
    private static function declaredNamespace(array $tokens): string
    {
        $count = count($tokens);

        for ($i = 0; $i < $count; $i++) {
            if (! self::isToken($tokens[$i], T_NAMESPACE)) {
                continue;
            }

            $name = '';

            for ($j = $i + 1; $j < $count; $j++) {
                $token = $tokens[$j];

                if ($token === ';' || $token === '{') {
                    break;
                }

                if (is_array($token) && in_array($token[0], [T_STRING, T_NAME_QUALIFIED, T_NAME_FULLY_QUALIFIED, T_NS_SEPARATOR], true)) {
                    $name .= $token[1];
                }
            }

            return $name;
        }

        return '';
    }

    /**
     * @param list<array{0: int, 1: string, 2: int}|string> $tokens
     * @return list<string>
     */
    private static function declaredTypes(array $tokens): array
    {
        $types = [];
        $count = count($tokens);

        for ($i = 0; $i < $count; $i++) {
            if (! is_array($tokens[$i]) || ! in_array($tokens[$i][0], [T_CLASS, T_INTERFACE, T_TRAIT, T_ENUM], true)) {
                continue;
            }

            $previous = self::neighbor($tokens, $i, -1);

            if ($previous !== null && self::isToken($tokens[$previous], T_NEW)) {
                continue;
            }

            $next = self::neighbor($tokens, $i, 1);

            if ($next !== null && ($name = self::nameText($tokens[$next])) !== null && ! str_contains($name, '\\')) {
                $types[] = $name;
            }
        }

        return $types;
    }

    /**
     * @param list<array{0: int, 1: string, 2: int}|string> $tokens
     * @return list<array{fqcn: string, alias: string, kind: string}>
     */
    private static function imports(array $tokens): array
    {
        $imports = [];
        $depth = 0;
        $count = count($tokens);

        for ($i = 0; $i < $count; $i++) {
            $token = $tokens[$i];

            if ($token === '{') {
                $depth++;

                continue;
            }

            if ($token === '}') {
                $depth--;

                continue;
            }

            if ($depth !== 0 || ! self::isToken($token, T_USE)) {
                continue;
            }

            $statement = '';

            for ($j = $i + 1; $j < $count; $j++) {
                if ($tokens[$j] === ';') {
                    break;
                }

                $statement .= is_array($tokens[$j]) ? $tokens[$j][1] : $tokens[$j];
            }

            foreach (self::parseUseStatement($statement) as $import) {
                $imports[] = $import;
            }
        }

        return $imports;
    }

    /**
     * @return list<array{fqcn: string, alias: string, kind: string}>
     */
    private static function parseUseStatement(string $statement): array
    {
        $statement = trim($statement);
        $kind = 'class';

        if (str_starts_with($statement, 'function ')) {
            $kind = 'function';
            $statement = trim(substr($statement, 9));
        } elseif (str_starts_with($statement, 'const ')) {
            $kind = 'const';
            $statement = trim(substr($statement, 6));
        }

        if (str_contains($statement, '{')) {
            if (! preg_match('/^(.+?)\\\\\s*\{(.+)\}$/s', $statement, $matches)) {
                return [];
            }

            $prefix = trim($matches[1], " \t\n\r\0\x0B\\");
            $parsed = [];

            foreach (explode(',', $matches[2]) as $part) {
                $part = trim($part);

                if ($part === '') {
                    continue;
                }

                if (preg_match('/^(.+?)\s+as\s+([A-Za-z_][A-Za-z0-9_]*)$/s', $part, $alias)) {
                    $parsed[] = [
                        'fqcn' => $prefix.'\\'.trim($alias[1]),
                        'alias' => $alias[2],
                        'kind' => $kind,
                    ];

                    continue;
                }

                $short = trim(substr($part, (strrpos($part, '\\') ?: -1) + 1));
                $parsed[] = [
                    'fqcn' => $prefix.'\\'.$part,
                    'alias' => $short,
                    'kind' => $kind,
                ];
            }

            return $parsed;
        }

        if (preg_match('/^(.+?)\s+as\s+([A-Za-z_][A-Za-z0-9_]*)$/s', $statement, $alias)) {
            return [[
                'fqcn' => ltrim(trim($alias[1]), '\\'),
                'alias' => $alias[2],
                'kind' => $kind,
            ]];
        }

        $fqcn = ltrim($statement, '\\');
        $short = substr($fqcn, (strrpos($fqcn, '\\') ?: -1) + 1);

        return [[
            'fqcn' => $fqcn,
            'alias' => $short,
            'kind' => $kind,
        ]];
    }

    private static function importExists(string $fqcn, string $kind): bool
    {
        return match ($kind) {
            'function' => function_exists($fqcn),
            'const' => defined($fqcn),
            default => self::symbolExists($fqcn),
        };
    }

    private static function aliasIsUsed(string $code, string $alias): bool
    {
        $typePosition = self::firstNamedTypeOffset($code);
        $header = $typePosition === null ? $code : substr($code, 0, $typePosition);
        $body = $typePosition === null ? '' : substr($code, $typePosition);
        $header = preg_replace('/^\s*use\b[^;]*;/m', '', $header) ?? $header;

        return preg_match('/\b'.preg_quote($alias, '/').'\b/', $header.$body) === 1;
    }

    private static function firstNamedTypeOffset(string $code): ?int
    {
        if (! preg_match('/\b(?:class|interface|trait|enum)\s+[A-Za-z_]/', $code, $matches, PREG_OFFSET_CAPTURE)) {
            return null;
        }

        return $matches[0][1];
    }

    /**
     * @param list<array{0: int, 1: string, 2: int}|string> $tokens
     * @return list<string>
     */
    private static function references(array $tokens): array
    {
        $references = [];
        $depth = 0;
        $attributeDepth = 0;
        $count = count($tokens);
        $skipUse = false;

        for ($i = 0; $i < $count; $i++) {
            $token = $tokens[$i];

            if ($token === '{') {
                $depth++;
            } elseif ($token === '}') {
                $depth = max(0, $depth - 1);
            } elseif ($token === '[' && $attributeDepth > 0) {
                $attributeDepth++;
            } elseif ($token === ']' && $attributeDepth > 0) {
                $attributeDepth--;
            }

            if ($skipUse) {
                if ($token === ';') {
                    $skipUse = false;
                }

                continue;
            }

            if (self::isToken($token, T_ATTRIBUTE)) {
                $attributeDepth = 1;

                continue;
            }

            if (self::isToken($token, T_USE)) {
                if ($depth === 0) {
                    $skipUse = true;

                    continue;
                }

                foreach (self::traitNames($tokens, $i) as $trait) {
                    $references[] = $trait;
                }

                continue;
            }

            $name = self::nameText($token);

            if ($name === null || self::isNonClass($name)) {
                continue;
            }

            $previous = self::neighbor($tokens, $i, -1);
            $next = self::neighbor($tokens, $i, 1);
            $previousId = $previous === null ? null : self::tokenId($tokens[$previous]);
            $nextId = $next === null ? null : self::tokenId($tokens[$next]);

            if (in_array($previousId, [T_OBJECT_OPERATOR, T_NULLSAFE_OBJECT_OPERATOR, T_DOUBLE_COLON, T_NAMESPACE], true)) {
                continue;
            }

            if (in_array($previousId, [T_CLASS, T_INTERFACE, T_TRAIT, T_ENUM, T_FUNCTION, T_FN, T_CONST], true)) {
                continue;
            }

            if ($nextId === '(' && $previousId !== T_NEW && $attributeDepth === 0) {
                continue;
            }

            $linked = $nextId === T_DOUBLE_COLON
                || $nextId === T_VARIABLE
                || in_array($previousId, [T_NEW, T_EXTENDS, T_IMPLEMENTS, T_INSTANCEOF], true)
                || in_array($previousId, ['|', '?', '&'], true)
                || in_array($nextId, ['|', '&'], true)
                || $attributeDepth > 0
                || ($previousId === ':' && $previous !== null && self::tokenId(self::tokenBefore($tokens, $previous)) === ')')
                || ($previousId === '(' && $previous !== null && self::isToken(self::tokenBefore($tokens, $previous), T_CATCH))
                || ($previousId === ',' && self::commaContinuesTypeList($tokens, $previous));

            if ($linked) {
                $references[] = $name;
            }
        }

        return $references;
    }

    /**
     * @param list<array{0: int, 1: string, 2: int}|string> $tokens
     * @return list<string>
     */
    private static function traitNames(array $tokens, int $useIndex): array
    {
        $next = self::neighbor($tokens, $useIndex, 1);

        if ($next === null || self::nameText($tokens[$next]) === null) {
            return [];
        }

        $names = [];
        $count = count($tokens);

        for ($j = $useIndex + 1; $j < $count; $j++) {
            $token = $tokens[$j];

            if ($token === ';' || $token === '{') {
                break;
            }

            if (self::isToken($token, T_AS) || self::isToken($token, T_INSTEADOF)) {
                break;
            }

            $name = self::nameText($token);

            if ($name !== null && ! self::isNonClass($name)) {
                $names[] = $name;
            }
        }

        return $names;
    }

    /**
     * @param list<array{0: int, 1: string, 2: int}|string> $tokens
     */
    private static function commaContinuesTypeList(array $tokens, ?int $commaIndex): bool
    {
        $index = $commaIndex;

        while ($index !== null) {
            $id = self::tokenId($tokens[$index]);

            if (in_array($id, [T_IMPLEMENTS, T_CATCH, T_EXTENDS], true)) {
                return true;
            }

            if ($id === ',' || $id === '|' || $id === '&' || $id === '?' || self::nameText($tokens[$index]) !== null) {
                $index = self::neighbor($tokens, $index, -1);

                continue;
            }

            return false;
        }

        return false;
    }

    /**
     * @param array<string, string> $aliasMap
     */
    private static function referenceResolves(string $name, string $namespace, array $aliasMap): bool
    {
        if (str_starts_with($name, 'namespace\\')) {
            $name = ($namespace === '' ? '' : $namespace.'\\').substr($name, 10);
        }

        if (str_starts_with($name, '\\')) {
            return self::symbolExists(ltrim($name, '\\'));
        }

        $separator = strpos($name, '\\');
        $first = $separator === false ? $name : substr($name, 0, $separator);
        $rest = $separator === false ? '' : substr($name, $separator);

        if (isset($aliasMap[$first])) {
            return self::symbolExists($aliasMap[$first].$rest);
        }

        if ($namespace !== '' && self::symbolExists($namespace.'\\'.$name)) {
            return true;
        }

        return self::symbolExists($name);
    }

    private static function isNonClass(string $name): bool
    {
        if (str_contains($name, '\\')) {
            return false;
        }

        return in_array(strtolower($name), self::NON_CLASSES, true);
    }

    /**
     * @param list<array{0: int, 1: string, 2: int}|string> $tokens
     */
    private static function neighbor(array $tokens, int $index, int $direction): ?int
    {
        $count = count($tokens);

        for ($j = $index + $direction; $j >= 0 && $j < $count; $j += $direction) {
            if (is_array($tokens[$j]) && in_array($tokens[$j][0], [T_WHITESPACE, T_COMMENT, T_DOC_COMMENT], true)) {
                continue;
            }

            return $j;
        }

        return null;
    }

    /**
     * @param list<array{0: int, 1: string, 2: int}|string> $tokens
     */
    private static function tokenBefore(array $tokens, int $index): array|string|null
    {
        $previous = self::neighbor($tokens, $index, -1);

        return $previous === null ? null : $tokens[$previous];
    }

    private static function nameText(array|string|null $token): ?string
    {
        if (! is_array($token) || ! in_array($token[0], [T_STRING, T_NAME_QUALIFIED, T_NAME_FULLY_QUALIFIED, T_NAME_RELATIVE], true)) {
            return null;
        }

        return $token[1];
    }

    private static function isToken(array|string|null $token, int $kind): bool
    {
        return is_array($token) && $token[0] === $kind;
    }

    private static function tokenId(array|string|null $token): int|string|null
    {
        if ($token === null) {
            return null;
        }

        return is_array($token) ? $token[0] : $token;
    }
}
