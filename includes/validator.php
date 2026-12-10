<?php
/**
 * PAWS - Reusable Server-Side Input Validation Helpers
 */

declare(strict_types=1);

/**
 * Validate a required non-empty string with optional max length.
 */
function validate_required_string($value, string $label, int $maxLen = 255, array &$errors = [], string $key = ''): ?string
{
    if (!is_string($value)) {
        if ($key !== '') $errors[$key] = "{$label} must be a valid text string.";
        return null;
    }
    $trimmed = trim($value);
    if ($trimmed === '') {
        if ($key !== '') $errors[$key] = "{$label} is required.";
        return null;
    }
    if (mb_strlen($trimmed, 'UTF-8') > $maxLen) {
        if ($key !== '') $errors[$key] = "{$label} must not exceed {$maxLen} characters.";
        return null;
    }
    return $trimmed;
}

/**
 * Validate an optional string (returns null if empty/null).
 */
function validate_optional_string($value, string $label, int $maxLen = 2000, array &$errors = [], string $key = ''): ?string
{
    if ($value === null || $value === '') {
        return null;
    }
    if (!is_string($value)) {
        if ($key !== '') $errors[$key] = "{$label} must be text.";
        return null;
    }
    $trimmed = trim($value);
    if ($trimmed === '') {
        return null;
    }
    if (mb_strlen($trimmed, 'UTF-8') > $maxLen) {
        if ($key !== '') $errors[$key] = "{$label} must not exceed {$maxLen} characters.";
        return null;
    }
    return $trimmed;
}

/**
 * Validate a value against a strict enum list.
 */
function validate_enum($value, array $allowed, string $label, array &$errors = [], string $key = ''): ?string
{
    if (!is_string($value) || !in_array($value, $allowed, true)) {
        if ($key !== '') $errors[$key] = "{$label} must be one of: " . implode(', ', $allowed) . '.';
        return null;
    }
    return $value;
}

/**
 * Validate a strict YYYY-MM-DD calendar date.
 */
function validate_date($value, string $label, bool $required, array &$errors = [], string $key = ''): ?string
{
    if ($value === null || $value === '') {
        if ($required && $key !== '') {
            $errors[$key] = "{$label} is required.";
        }
        return null;
    }
    if (!is_string($value)) {
        if ($key !== '') $errors[$key] = "{$label} must be a valid YYYY-MM-DD date.";
        return null;
    }
    $trimmed = trim($value);
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $trimmed)) {
        if ($key !== '') $errors[$key] = "{$label} must use YYYY-MM-DD format.";
        return null;
    }
    [$y, $m, $d] = array_map('intval', explode('-', $trimmed));
    if (!checkdate($m, $d, $y)) {
        if ($key !== '') $errors[$key] = "{$label} is not a valid calendar date.";
        return null;
    }
    return $trimmed;
}

/**
 * Validate a numeric value with min/max bounds (allows 0 when $min = 0).
 */
function validate_number($value, string $label, float $min = 0.0, float $max = 9999999.99, array &$errors = [], string $key = ''): ?float
{
    if ($value === null || $value === '' || is_bool($value) || is_array($value) || is_object($value)) {
        if ($key !== '') $errors[$key] = "{$label} is required and must be a number.";
        return null;
    }
    if (!is_numeric($value)) {
        if ($key !== '') $errors[$key] = "{$label} must be a valid number.";
        return null;
    }
    $num = (float)$value;
    if ($num < $min || $num > $max) {
        if ($key !== '') $errors[$key] = "{$label} must be between {$min} and {$max}.";
        return null;
    }
    return $num;
}

/**
 * Validate an optional photo URL (allows http/https URLs or relative assets/ paths).
 */
function validate_photo_url($value, array &$errors = [], string $key = 'photo_url'): ?string
{
    $trimmed = validate_optional_string($value, 'Photo URL', 500, $errors, $key);
    if ($trimmed === null) {
        return null;
    }
    if (preg_match('#^https?://#i', $trimmed)) {
        if (!filter_var($trimmed, FILTER_VALIDATE_URL)) {
            $errors[$key] = 'Photo URL must be a valid http(s) URL.';
            return null;
        }
        return $trimmed;
    }
    if (preg_match('#^(\.\./)?assets/images/[a-zA-Z0-9._/-]+$#', $trimmed)) {
        return $trimmed;
    }
    $errors[$key] = 'Photo URL must be a valid http(s) URL or local assets/images path.';
    return null;
}

/**
 * Validate an optional array of string traits.
 */
function validate_traits($value, array &$errors = [], string $key = 'traits'): array
{
    if ($value === null || $value === '') {
        return [];
    }
    if (!is_array($value)) {
        $errors[$key] = 'Traits must be an array of strings.';
        return [];
    }
    $clean = [];
    foreach ($value as $item) {
        if (!is_string($item)) {
            $errors[$key] = 'Each trait must be a text string.';
            return [];
        }
        $t = trim($item);
        if ($t !== '') {
            $clean[] = mb_substr($t, 0, 60, 'UTF-8');
        }
    }
    return array_values(array_unique($clean));
}
