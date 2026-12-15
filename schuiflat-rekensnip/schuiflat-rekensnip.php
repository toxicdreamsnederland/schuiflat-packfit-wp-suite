<?php
/**
 * Plugin Name: Schuiflat & Rekensnip — Ultralight Before/After Slider & ROI Calculator
 * Description: Zero-bloat (<8KB) before/after comparison slider and whitelist-safe pricing/ROI calculator shortcodes [schuiflat] & [rekensnip] — one-time license alternative to monthly widget subscriptions.
 * Version: 1.0.0
 * Author: Schuiflat Studio
 * License: GPLv2 or later
 */

if (!defined('ABSPATH')) { exit; }

function schuiflat_shortcode($atts) {
    $a = shortcode_atts(array(
        'before_img' => '',
        'after_img' => '',
        'before_label' => 'Voor',
        'after_label' => 'Na',
        'height' => '360px',
    ), $atts);

    $uid = 'sl_' . wp_generate_password(6, false, false);
    $h = esc_attr($a['height']);
    $bl = esc_html($a['before_label']);
    $al = esc_html($a['after_label']);
    $bi = esc_url($a['before_img']);
    $ai = esc_url($a['after_img']);

    ob_start();
    ?>
    <div id="<?php echo esc_attr($uid); ?>" style="position:relative;overflow:hidden;border-radius:12px;height:<?php echo $h; ?>;background:#0f172a;user-select:none">
      <div style="position:absolute;inset:0;background:url('<?php echo $ai; ?>') center/cover no-repeat,#0f766e;display:flex;align-items:flex-start;justify-content:flex-end;padding:12px;color:#fff;font-weight:700"><?php echo $al; ?></div>
      <div class="sl-before" style="position:absolute;inset:0;width:50%;overflow:hidden;border-right:3px solid #fff;background:url('<?php echo $bi; ?>') center/cover no-repeat,#334155;display:flex;align-items:flex-start;justify-content:flex-start;padding:12px;color:#fff;font-weight:700"><?php echo $bl; ?></div>
      <input type="range" min="5" max="95" value="50" aria-label="Compare slider" oninput="this.previousElementSibling.style.width=this.value+'%'" style="position:absolute;bottom:14px;left:16px;width:calc(100% - 32px);cursor:ew-resize"/>
    </div>
    <?php
    return ob_get_clean();
}
add_shortcode('schuiflat', 'schuiflat_shortcode');

function rekensnip_shortcode($atts) {
    $a = shortcode_atts(array(
        'title' => 'Directe Prijs- & Besparingscalculator',
        'unit_label' => 'Aantal m² / eenheden',
        'rate' => '45',
        'base' => '150',
        'currency' => '€',
    ), $atts);
    $uid = 'rk_' . wp_generate_password(6, false, false);
    $rate = floatval($a['rate']);
    $base = floatval($a['base']);
    $cur = esc_html($a['currency']);
    ob_start();
    ?>
    <div id="<?php echo esc_attr($uid); ?>" style="border:1px solid #e2e8f0;border-radius:12px;padding:18px;max-width:460px;background:#fff;font-family:system-ui,sans-serif">
      <strong style="font-size:16px;display:block;margin-bottom:10px"><?php echo esc_html($a['title']); ?></strong>
      <label style="display:block;font-size:13px;color:#475569"><?php echo esc_html($a['unit_label']); ?>: <span class="rk-qty">20</span></label>
      <input type="range" min="1" max="200" value="20" style="width:100%;margin:8px 0"
        oninput="var p=this.parentNode;p.querySelector('.rk-qty').textContent=this.value;p.querySelector('.rk-tot').textContent=(<?php echo $base; ?>+Number(this.value)*<?php echo $rate; ?>).toFixed(2)"/>
      <div style="margin-top:8px;font-size:18px;font-weight:800;color:#0f766e">Indicatie: <?php echo $cur; ?> <span class="rk-tot"><?php echo number_format($base + 20 * $rate, 2, '.', ''); ?></span></div>
    </div>
    <?php
    return ob_get_clean();
}
add_shortcode('rekensnip', 'rekensnip_shortcode');
