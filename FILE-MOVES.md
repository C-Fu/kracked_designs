# File moves — Phase 2 reorganisation audit trail

Captured: 2026-12-05T03:24:04.070Z

Every file that was about to move, with its SHA-256 **before** the move. The
`after` column is filled in once the engine has run; every row must read `match`.

| id | kind | from | to | sha256 (before) | after |
|---|---|---|---|---|---|
| clip-wipeout-17316 | move | `references/wip3out/wipEout-Omega-Collection07202024-090133-17316_compressed.mp4` | `wipeout_ui/references/wipEout-Omega-Collection07202024-090133-17316.mp4` | `974e5a22cd93ff44eca327afea0994e290cfe245e934e37710940e8b68633d7d` | match |
| clip-wipeout-25143 | move | `references/wip3out/wipEout-Omega-Collection07202024-090133-25143_compressed.mp4` | `wipeout_ui/references/wipEout-Omega-Collection07202024-090133-25143.mp4` | `9abff381c8d7f48a1f02fcd0570538886b0cd80044bfcf0a1393c41c8b91cd09` | match |
| clip-wipeout-25398 | move | `references/wip3out/wipEout-Omega-Collection07202024-090133-25398_compressed.mp4` | `wipeout_ui/references/wipEout-Omega-Collection07202024-090133-25398.mp4` | `6abaa5510d520ae2423f6f01cb576848c2fc0ac38ba08320a17c8bbcf90b7720` | match |
| clip-wipeout-29965 | move | `references/wip3out/wipEout-Omega-Collection07202024-090133-29965_compressed.mp4` | `wipeout_ui/references/wipEout-Omega-Collection07202024-090133-29965.mp4` | `65ebd76f614533e5ba6a535f21d6cd551aa130c2d2d0b278a9d0855d933703b8` | match |
| duplicate-cyberpunk-dark | delete | `cyberpunk_hud_inventory_interface_dark.html` | `(deleted)` | `a9f2c9f2619cba602a4d620d2e1f152202b3a1b4b021e67e0fc4c52ce3c47e0b` | deleted (source gone) |
| duplicate-tsds-root | delete | `galactic_empire_first_order_bridge_tactical_consoles_design_system.md` | `(deleted)` | `dacaead69557de58a79df32f23ae449e3b469e0ce133ea7cf57d8fa5d855233b` | deleted (source gone) |
| duplicate-wtrp | delete | `wtrp_weather_telemetry_relay_platform.html` | `(deleted)` | `ee20bb580e7a82ab49adbd29e09720de22fa9d7ddcbbaf72f678bd17102a2282` | deleted (source gone) |
| mockup-01 | move | `analog_audio_mastering_tape_deck_simulator.html` | `tape_deck_ui/index.html` | `e63f7dc4c235540cef72a4cee24337cb028346ab364a74fd41514a40ddd1e7a7` | match |
| mockup-02 | move | `architectural_blueprint_cad_spec_sheet.html` | `blueprint_cad_ui/index.html` | `ac6525b67136e619cff287411c507a2f7de1eef1b81bc3f310dab84eb834e27d` | match |
| mockup-03 | move | `brutalist_financial_audit_ledger.html` | `financial_audit_ui/index.html` | `649d8d1352c081851b10b6d66dc7b83c018d08e35708b038516b32931157f28a` | match |
| mockup-04 | move | `neo-brutalist-dieter-rams.html` | `appliance_ui/index.html` | `004ab20d5a2ac86de74523934c517d354d63c29d0699e054967676f27df594e5` | match |
| mockup-05 | move | `warm_executive_editorial_hardware_briefing.html` | `executive_briefing_ui/index.html` | `21366d9e5720ea43f0c4ea42eacd99601b38675b45e7c557ad7034e666e9e773` | match |
| mockup-06 | move | `cyberpunk_hud_inventory_interface_light.html` | `cyberpunk_light_ui/index.html` | `3ef3adf65c9f8b762b1ea6d20465c617b8a50579fc2d68ba8a7eeb6ee1addcaf` | match |
| mockup-07 | move | `imperial_bridge_tactical_console.html` | `imperial_ui/index.html` | `80f3f4baf61e4ead12161878c7b97a92c9829657b770e26b707c4935fb7ea07d` | match |
| mockup-08 | move | `industrial_telemetry_crt_phosphor_terminal_rack.html` | `telemetry_rack_ui/index.html` | `087849363453ad285f573c214787019b5e6900bdca354e61bb338821eb0699ee` | match |
| mockup-09 | move | `irix_6_5_4dwm_unix_workstation_simulator.html` | `irix_ui/index.html` | `71a85811d33f70922168ec51ff14da2cca219837f342305c9152228de35ba085` | match |
| mockup-10 | move | `japanese_industrial_plc_factory_hmi_simulator.html` | `plc_hmi_ui/index.html` | `6fece8c98219272c8055a95a9a0b3e67b8a50deaf13c7ff7d9102d7026292d7d` | match |
| mockup-11 | move | `strategic_defense_telemetry_scada_command_console.html` | `stratcom_ui/index.html` | `595c05908030c726b64e66f82feff00f9e59582b4799b7864152f561f503435b` | match |
| mockup-12 | move | `tactile-hardware-rackmount.html` | `rackmount_ui/index.html` | `e406c2efe214cba91362dd5ce7e2254e35b4593dce14cb4ae47c579c5cde4aad` | match |
| mockup-13 | move | `wipeout_enterprise_dashboard.html` | `wipeout_ui/index.html` | `8d342cd75f6f3c084f150438f1b026e91c1cb44ed981b7eeae6b776e7a778c94` | match |
| mockup-14 | move | `wipeout_enterprise_dashboard_dark_mode.html` | `wipeout_ui/dark-mode.html` | `9fefb4c1b5a59deadd0e08264b5265e8505585a1506c083dda04e89afe81295b` | match |
| mockup-15 | move | `wipeout_enterprise_design_system_reference.html` | `wipeout_ui/design-system-reference.html` | `922e24363be0d5b20f140457078b9395d5fbcc4ab944642381a8daf06d7b248f` | match |
| mockup-16 | move | `yumeroom_2000_lo_fi_y2k_bedroom_sleep_tracker.html` | `yumeroom_ui/full-mockup.html` | `888117186aad47d82a333249600fad023cb0de17ee3e8eed2861726136fffd13` | match |
| park-shoes-dashboard | park | `shoes_ui/dashboard.png` | `references/parking/shoes-prism-folio-dashboard.png` | `ee5f41ce7bf9407897968e65a2196253eab30a56d64218cf7e4a0d04ea67cf9b` | match |
| ref-abstract-brutalist-seed | move | `references/798215114_17985704988113307_1471905320725974970_n.jpg` | `abstract_brutalist_ui/references/abstract-teal-poster.jpg` | `120c987505a810bb0871ccb0a76f4538344bc39be5e28847c429053f105d5790` | match |
| ref-harry-potter-collage | move | `references/600f21a74e8535bf26f22dff3fa74469.jpg` | `harry_potter_moodboard_ui/references/harry-potter-collage.jpg` | `f74c18b3396fc922fc792f8b478e2e810c3a6912f51a9772feb914a916461777` | match |
| ref-metro-drupal | move | `references/84efb748228545.560827d611f52.jpg` | `metro_ui/references/metrodrupal-screenshot.jpg` | `bda0196cbf222992bb55df0a23d1144313bff278eeafc10a79d438c5d71def0c` | match |
| ref-metro-tiles | move | `references/257599_Microsoft_50_47_METRO.webp` | `metro_ui/references/metro-tiles.webp` | `72b3cab9f68fc408f02ee524b368e1ac6b2f90a485a625d5c438f51573791abb` | match |
| ref-neo-shot-214844 | move | `references/neo-brutalist/Screenshot 2026-12-04 214844.png` | `financial_audit_ui/references/neo-brutalist-dossier-214844.png` | `1ccdc55f2504082bf1f67d2eeb242795ed971f6a865947021e139e29d19fce71` | match |
| ref-neo-shot-214932 | move | `references/neo-brutalist/Screenshot 2026-12-04 214932.png` | `financial_audit_ui/references/neo-brutalist-dossier-214932.png` | `d395f874aaadb2abc35e9bd913601e4faf4b520420097477b30bda78cb3cead6` | match |
| ref-neo-shot-214959 | move | `references/neo-brutalist/Screenshot 2026-12-04 214959.png` | `financial_audit_ui/references/neo-brutalist-dossier-214959.png` | `5f1154d9659d653cb129dc1c6f5667af2d5d95cc0e7179da5bd9cf4aa473b396` | match |
| ref-neo-shot-215020 | move | `references/neo-brutalist/Screenshot 2026-12-04 215020.png` | `financial_audit_ui/references/neo-brutalist-dossier-215020.png` | `c8d074e627e3d5f64d8e8a62102275de8ad4e61dd00c588eb034a4224b74f324` | match |
| ref-neo-shot-215050 | move | `references/neo-brutalist/Screenshot 2026-12-04 215050.png` | `financial_audit_ui/references/neo-brutalist-dossier-215050.png` | `26c1d111c7950451061fedd3b17326a6221617110fb9a41f9802e1842681cab1` | match |
| ref-neo-tile-1 | move | `references/neo-brutalist/069a28247026671.69fc89d6b2ace.webp` | `appliance_ui/references/neo-brutalist-tile-1.webp` | `0acc53a12f493fdcdb2f4f47245f58ae5caedd7b22941d68c2ac4684217ffb8c` | match |
| ref-neo-tile-2 | move | `references/neo-brutalist/570292247026671.69fc89d6b0c48.webp` | `appliance_ui/references/neo-brutalist-tile-2.webp` | `004d9cfe80ebe6d0e48bfc071714179cbd1edf0cf05320e42330a08034c5bf6c` | match |
| ref-neo-tile-3 | move | `references/neo-brutalist/5a2e72247026671.69fc89d6aab91.webp` | `appliance_ui/references/neo-brutalist-tile-3.webp` | `fa79904a69f018994c6d766cbd3bc4b38b4d452556029f280a9a75965af8e7df` | match |
| ref-neo-tile-4 | move | `references/neo-brutalist/8c4fd4247026671.69fc89d6ae7c4.webp` | `appliance_ui/references/neo-brutalist-tile-4.webp` | `cfc665cf89e932f2a399e3132fb21c7322c8b1b0ad62bd72fd6bcb6ce17e01e8` | match |
| ref-neo-tile-5 | move | `references/neo-brutalist/9065b3247026671.69fc89d6ae1b2.webp` | `appliance_ui/references/neo-brutalist-tile-5.webp` | `1d7d4a2f285ebf4704eabcf7d9804c76065a042f42d1c59b7c3acdc91a9f62c4` | match |
| ref-neo-tile-6 | move | `references/neo-brutalist/982d1e247026671.69fc89d6ac2a2.webp` | `appliance_ui/references/neo-brutalist-tile-6.webp` | `903842f09205d37feb209c1c861dbbe683c43fa4029f7f8d1ad91496c58560ed` | match |
| ref-neo-tile-7 | move | `references/neo-brutalist/d16850247026671.69fc89d6a9e72.webp` | `appliance_ui/references/neo-brutalist-tile-7.webp` | `9a1c245cea617e7936064b1d1f29d136a4851663d13d2afe1a7e9a632753d0bb` | match |
| ref-shoes-jordan-webp | move | `references/JORDAN+TRIANGLE+PF.webp` | `shoes_ui/references/jordan-triangle-pf.webp` | `380a4654a91f869271770998b19239b7315a7ddeb1ca3384613c01d817bf2af7` | match |
| ref-shoes-pf-a | move | `shoes_ui/JORDANTRIANGLEPFa.png` | `shoes_ui/references/jordan-triangle-pf-a.png` | `31cb659eb954c3d36da6f47922e132896a5495597c553bd34c36a906dd38990c` | match |
| ref-shoes-pf-b | move | `shoes_ui/JORDANTRIANGLEPFb.png` | `shoes_ui/references/jordan-triangle-pf-b.png` | `844f75780679310a5503c721c990c129ec917029fd7c9c9b59111f603a193de4` | match |
| ref-shoes-pf-c | move | `shoes_ui/JORDANTRIANGLEPFc.png` | `shoes_ui/references/jordan-triangle-pf-c.png` | `76095ecec0d1a19c1ae8b34d6876251111606c6239ea5c2cb38c5091dc2b2a09` | match |
| ref-wipeout-013414 | move | `references/wip3out/WipeoutOmegaCollection04172020-013414.jpg` | `wipeout_ui/references/WipeoutOmegaCollection04172020-013414.jpg` | `ca0aa213b873c80efcd27f82eac37399c6c818121a39e73141e87e914b9c0420` | match |
| ref-wipeout-013447 | move | `references/wip3out/WipeoutOmegaCollection04172020-013447.jpg` | `wipeout_ui/references/WipeoutOmegaCollection04172020-013447.jpg` | `64f5bbf86b8ca9ca8c927b2a1658b9c3de8b0e3dc20e507235b762ea520af38d` | match |
| ref-wipeout-013455 | move | `references/wip3out/WipeoutOmegaCollection04172020-013455.jpg` | `wipeout_ui/references/WipeoutOmegaCollection04172020-013455.jpg` | `995058455dfdad76dd517a8a1dd1bf4c133e984e0c3e622b645c2b025c6571e1` | match |
| ref-wipeout-013503 | move | `references/wip3out/WipeoutOmegaCollection04172020-013503.jpg` | `wipeout_ui/references/WipeoutOmegaCollection04172020-013503.jpg` | `dfe249678ee7dbfa4710b7b7ac086efab3ae968c585395076efa3c9be12f9fac` | match |
| ref-wipeout-013510 | move | `references/wip3out/WipeoutOmegaCollection04172020-013510.jpg` | `wipeout_ui/references/WipeoutOmegaCollection04172020-013510.jpg` | `8f6b80033ee1e87a172ac463cf7e55917d724a8f9e93d44d9439f8dc9d5948d1` | match |
| ref-wipeout-013535 | move | `references/wip3out/WipeoutOmegaCollection04172020-013535.jpg` | `wipeout_ui/references/WipeoutOmegaCollection04172020-013535.jpg` | `6ae5c7d59dd743c734832a5cdcb96dde0d3206c9882e2df64b4775242f143bbd` | match |
| ref-wipeout-013736 | move | `references/wip3out/WipeoutOmegaCollection04172020-013736.jpg` | `wipeout_ui/references/WipeoutOmegaCollection04172020-013736.jpg` | `9b49fd94123f77213029f20e1f1470067c5e102880d85c60fd95e72abbe2a44b` | match |
| ref-wipeout-013743 | move | `references/wip3out/WipeoutOmegaCollection04172020-013743.jpg` | `wipeout_ui/references/WipeoutOmegaCollection04172020-013743.jpg` | `4ce27e9b693a27d38a4f5e38d6500e74c4357e679eccdf56c9b43e2f3fce24bf` | match |
| ref-yumeroom-bedroom | move | `references/D9785234-8C79-4E28-A439-5F8DF99F4DF3.jpg` | `yumeroom_ui/references/y2k-bedroom.jpg` | `d1e8d0630ef02fa9df51554e5b252bdca97fcb8277bbedf14c08dc0086caf014` | match |
| rename-first-order-bridge | move | `first_order_bridge_tactical_console_dark-red_and_light-white.html` | `first_order_ui/bridge-console.html` | `f4091ba938a1a105b4f6053c982c3e4e4cc40a195ad27b40b4f349c673f78e4d` | match |
| rename-teenage-avif | move | `teenage_engineering_ui/8dc2579888b1251cf4954b35dc13d7f599607cc2ead9de626131d34e5154448b.avif` | `teenage_engineering_ui/references/teenage-engineering-ep-133-ko-ii.avif` | `3c529c9dfd90662cc477d1738fd45ab82e7e64f379f1ecc5553a1e5c80196b2f` | match |
