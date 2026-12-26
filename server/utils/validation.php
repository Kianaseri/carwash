<?php

declare(strict_types=1);

function isValidAmount($amount): bool
{
    return filter_var($amount, FILTER_VALIDATE_INT) !== false && (int) $amount >= 0;
}

function cleanString($value): string
{
    return trim((string) ($value ?? ''));
}
