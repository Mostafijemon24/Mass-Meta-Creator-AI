<?php
/**
 * Uninstall Mass Meta Creator AI Plugin
 * 
 * This file runs when the plugin is deleted from WordPress.
 * It removes all plugin data from the database.
 */

// If uninstall not called from WordPress, exit
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
    exit;
}

// Delete all plugin options
$mass_meta_creator_options = [
    'mass_meta_creator_homepage_context',
    'mass_meta_creator_provider',
    'mass_meta_creator_api_key',
    'mass_meta_creator_gemini_model',
    'mass_meta_creator_custom_url',
    'mass_meta_creator_connected',
    'mass_meta_creator_activity',
];

foreach ( $mass_meta_creator_options as $mass_meta_creator_option ) {
    delete_option( $mass_meta_creator_option );
    // For multisite installations
    if ( is_multisite() ) {
        delete_site_option( $mass_meta_creator_option );
    }
}

// Delete any transients
delete_transient( 'mass_meta_creator_api_check' );
delete_transient( 'mass_meta_creator_model_check' );

// Clear any cached data
wp_cache_flush();

// Note: We don't delete post meta (SEO data) as users may want to keep their SEO settings
// even after uninstalling the plugin for use with other SEO plugins.
