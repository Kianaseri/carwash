<?php

declare(strict_types=1);

abstract class BaseModel
{
    protected PDO $db;

    public function __construct()
    {
        global $pdo;
        $this->db = $pdo;
    }
}
