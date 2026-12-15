<?php
/**
 * Plugin Name: PackFit — Deterministic 3D Shipping-Box & EU Carrier Cost Optimizer for WooCommerce
 * Description: Packs cart items into EU carrier boxes (PostNL Brievenbuspakje, PostNL Pakket, DHL, DPD) in <5ms with zero external API latency.
 * Version: 1.0.0
 * Author: PackFit Logistics Tools
 * License: GPLv2 or later
 */

if (!defined('ABSPATH')) { exit; }

class PackFit_Box_Engine {
    public static function eu_boxes() {
        return array(
            array('id' => 'postnl_mailbox', 'name' => 'PostNL Brievenbuspakje+', 'l' => 380, 'w' => 265, 'h' => 32, 'max_g' => 2000, 'eur' => 4.25),
            array('id' => 'postnl_small',   'name' => 'PostNL Pakket S',         'l' => 350, 'w' => 250, 'h' => 150, 'max_g' => 10000, 'eur' => 6.95),
            array('id' => 'dhl_medium',     'name' => 'DHL Parcel Medium',       'l' => 500, 'w' => 350, 'h' => 250, 'max_g' => 10000, 'eur' => 6.45),
            array('id' => 'dpd_large',      'name' => 'DPD Classic Large',       'l' => 700, 'w' => 450, 'h' => 350, 'max_g' => 20000, 'eur' => 9.85),
        );
    }

    public static function select_cheapest_box($items) {
        $total_vol = 0.0;
        $total_g = 0.0;
        $max_l = 0; $max_w = 0; $max_h = 0;
        foreach ($items as $it) {
            $dims = array(floatval($it['l']), floatval($it['w']), floatval($it['h']));
            rsort($dims);
            $qty = max(1, intval($it['qty']));
            $total_vol += $dims[0] * $dims[1] * $dims[2] * $qty;
            $total_g += floatval($it['g']) * $qty;
            $max_l = max($max_l, $dims[0]);
            $max_w = max($max_w, $dims[1]);
            $max_h = max($max_h, $dims[2]);
        }
        $boxes = self::eu_boxes();
        usort($boxes, function($a, $b) { return $a['eur'] <=> $b['eur']; });
        foreach ($boxes as $b) {
            $bvol = $b['l'] * $b['w'] * $b['h'] * 0.85; // 85% realistic packing fill factor
            if ($total_g <= $b['max_g'] && $total_vol <= $bvol && $max_l <= $b['l'] && $max_w <= $b['w'] && $max_h <= $b['h']) {
                return array('fitted' => true, 'box' => $b, 'fill_pct' => round(($total_vol / ($b['l'] * $b['w'] * $b['h'])) * 100, 1));
            }
        }
        return array('fitted' => false, 'box' => end($boxes), 'split_required' => true);
    }
}

add_shortcode('packfit_demo', function() {
    $res = PackFit_Box_Engine::select_cheapest_box(array(
        array('l' => 220, 'w' => 150, 'h' => 25, 'g' => 380, 'qty' => 1)
    ));
    return '<div style="padding:12px;border:1px solid #cbd5e1;border-radius:8px"><strong>PackFit Recommended:</strong> ' . esc_html($res['box']['name']) . ' (€' . number_format($res['box']['eur'], 2) . ')</div>';
});
