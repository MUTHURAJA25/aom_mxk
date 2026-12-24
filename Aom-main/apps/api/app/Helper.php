<?php

namespace App;

use Carbon\Carbon;

class Helper
{
    public static function displayDateFormat($date): ?string
    {
        return $date ? Carbon::parse($date)->format('M d, Y h:i A') : null;
    }

    public static function userDateFormat($date): ?string
    {
        return $date ? Carbon::parse($date)->format('M d Y') : null;
    }

    public static function loginDateFormat($date): ?string
    {
        return $date ? Carbon::parse($date)->format('d M Y, h:i A') : null;
    }

    public static function requestDateFormat($date): ?string
    {
        return $date ? Carbon::parse($date)->format('d M Y') : null;
    }
}
