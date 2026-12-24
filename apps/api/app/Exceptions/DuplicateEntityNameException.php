<?php

namespace App\Exceptions;

use Symfony\Component\HttpKernel\Exception\HttpException;

class DuplicateEntityNameException extends HttpException
{
    public function __construct()
    {
        parent::__construct(409, 'Duplicate entry tried');
    }
}

