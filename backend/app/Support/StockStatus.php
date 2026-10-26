<?php

namespace App\Support;

class StockStatus
{
    public const IN_STOCK = 'in_stock';
    public const LOW      = 'low_stock';
    public const OUT      = 'out_of_stock';

    public const ALL = [self::IN_STOCK, self::LOW, self::OUT];

    public static function for(int $stock): string
    {
        if ($stock <= 0) {
            return self::OUT;
        }

        return $stock <= (int) config('shop.low_stock_threshold') ? self::LOW : self::IN_STOCK;
    }
}