=== PackFit — Deterministic 3D EU Shipping-Box Optimizer for WooCommerce ===
Contributors: packfitlogistics
Tags: woocommerce, shipping, box packer, postnl, dhl, dpd
Requires at least: 6.0
Tested up to: 6.7
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Deterministic sub-5ms EU shipping-box selector (PostNL Brievenbuspakje+, PostNL Pakket, DHL Parcel, DPD Classic) for WooCommerce stores.

== Description ==
PackFit calculates the lowest-cost EU carrier box that fits your cart items based on exact dimensions, realistic 85% fill factor, and carrier weight caps — completely locally with zero external API latency.

== Installation ==
1. Upload `packfit-woo` ZIP via Plugins -> Add New -> Upload Plugin.
2. Activate the plugin and test via `[packfit_demo]` or call `PackFit_Box_Engine::select_cheapest_box($items)` in your WooCommerce shipping method hook.

== Changelog ==
= 1.0.0 =
* Initial release with PostNL, DHL and DPD EU presets.
