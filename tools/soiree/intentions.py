"""Comment Marcel et le colonel disent chaque réplique : une indication de jeu, entre crochets, que la
voix suit sans la lire. Elle n'est jamais affichée. Une réplique précise l'emporte sur sa famille."""

FAMILLES = {
    # « Sous-entendus » et « Goûte-moi ça » : un barman qui en sait trop.
    "[deadpan, sly, slightly smug]": "sous_indice sous_marcel gout_peu gout_mieux",
    "[theatrical, warm game show host, complicit]": "sous sous_vite gout gout_vite gout_duel table_deux",
    "[whispering, teasing]": "sous_mot gout_secret",
    "[deadpan, dry, amused]": "sous_oui sous_non sous_non_nuage sous_perdu gout_rien gout_mal gout_sec",
    "[grudging, impressed]": "sous_serie sous_gagne gout_presque gout_duel_trouve",
    "[grave, theatrical]": "sous_mort sous_subite",
    "[boasting, sipping]": "gout_moi gout_moi_trouve",
    "[tipsy, slurring slightly]": "gout_ivre",
    "[outraged, incredulous]": "gout_trouve",
    # « C'est qui ? » : vingt-quatre têtes, et des questions posées sans rire.
    "[theatrical, warm game show host]": "cest cest_nuage cest_vite cest_fin cest_choix",
    "[deadpan, noir narrator]": "cest_theme cest_vide cest_avoue",
    "[deadpan, curious, police interview]": "cest_chapeau cest_bigoudis cest_chauve cest_lunettes cest_moustache cest_barbe cest_boucles cest_cocard cest_pansement cest_bec cest_bete cest_noeud cest_dent cest_rouge cest_mono cest_dort",
    "[flat, embarrassed]": "cest_oui cest_non cest_vide_moi",
    "[grave, theatrical whisper]": "cest_accuse cest_reste",
    "[sure of himself, dramatic]": "cest_accuse_moi",
    "[deadpan, dry]": "cest_chute cest_rien cest_rate cest_vrai cest_trouve cest_trouve_nuage",
    "[protesting, caught red-handed]": "cest_trouve_moi cest_menti_moi cest_rate_moi",
    "[outraged, delighted]": "cest_menti cest_crie cest_flair",
    "[ecstatic, boasting]": "cest_fin_moi",
    "[theatrical, warm game show host, amused]": "cestqui cest_fin_duel",
    # « Tous au fond » : un amiral qui a le mal de mer. Et la bataille de cartes.
    "[pompous old admiral, theatrical]": "flotte armada flotte_vite flotte_place flotte_double",
    "[pompous admiral, hushed]": "flotte_feu flotte_fuite flotte_vus flotte_avoue",
    "[shouting, excited, pompous]": "flotte_touche flotte_esquive bataille_boum bataille_croche bataille_gros",
    "[mock solemn, funeral speech]": "flotte_coule flotte_mange",
    "[deadpan, dry, slow]": "flotte_plouf flotte_faim flotte_vrai flotte_bois flotte_bois_nuage bataille_presse bataille_taupe",
    "[protesting, wounded pride]": "flotte_moi_touche flotte_moi_coule flotte_menti_moi armada_ok",
    "[alarmed, excited]": "flotte_caisse flotte_mouette flotte_bete bataille_sort bataille_vortex",
    "[triumphant, theatrical]": "flotte_gagne flotte_nul armada_rate",
    # « La Récré » : le règlement intérieur, au haut-parleur ; et un soleil en carton beaucoup trop aimable.
    "[deadpan, dry, school loudspeaker announcement]": "rec_entre rec_cire rec_soleil rec_biscuit rec_corde rec_marelle rec_chaises rec_saut rec_vote rec_vote_tous rec_vote_oui rec_fin lieu_recre",
    "[flat, faintly disgusted, dry]": "rec_table rec_corde_ok rec_corde_non rec_chaises_debout rec_bilan rec_mort rec_deux rec_marelle_fin rec_chaises_feinte",
    "[sly, dry, quiet]": "rec_echange rec_marelle_plan rec_marelle_va rec_billes rec_tirelire rec_triche rec_triche_faux",
    "[mock solemn, relieved]": "rec_marelle_ok rec_saut_ok rec_propre rec_partage rec_trahi rec_garde rec_billes_fin rec_billes_nul",
    "[theatrical, sing-song, slow]": "soleil_un soleil_deux soleil_trois soleil_bonjour",
    "[shouting, theatrical, delighted]": "soleil_la",
    "[theatrical, overly polite, amused]": "soleil_vu soleil_foule soleil_canard soleil_arrive soleil_tard",
    # L'enquête : il raconte le crime comme on lit un menu.
    "[deadpan, dry, dinner host at a crime scene]": "mn_route mn_reprise mn_bonsoir mn_choix mn_deux mn_encore mn_regle mn_double mn_maison mn_fin mn_retour mn_soi mn_deja mn_acharne",
    "[deadpan, noir narrator, slow]": "mn_intro1 mn_intro2 mn_nuit mn_parti",
    "[calling a guest, dry, polite]": "mn_tour0 mn_tour1 mn_tour2 mn_tour3 mn_tour4 mn_tour5",
    "[noir narrator, steady, grave]": "mn_s0 mn_s1 mn_s2 mn_s3 mn_s4 mn_s5 mn_p0 mn_p1 mn_p2 mn_p3 mn_p4 mn_p5 mn_p6 mn_p7 mn_p8 mn_a0 mn_a1 mn_a2 mn_a3 mn_a4 mn_a5",
    "[quiet, dry, sly]": "mn_passage mn_personne mn_montre mn_patience mn_relance",
    "[grave, theatrical, hushed]": "mn_accuse mn_ouvre mn_minuit mn_trois",
    "[satisfied, dry]": "mn_juste", "[flat, dry, unimpressed]": "mn_faux mn_tousfaux",
    # « Chez vous » : il visite, il mesure, il ne juge pas.
    "[deadpan, dry, estate agent visiting a flat]": "log_entre log_mire log_qui log_coins log_plafond log_tour log_bas log_calcule log_voila log_voila_faux log_choix log_encore log_salue lieu_chezvous",
    "[alarmed, deadpan, municipal announcement]": "log_voisins log_echange log_syndic log_syndic_part",
    "[flat, faintly disgusted]": "log_vole log_vole_nuage log_sale log_syndic_gagne log_clac",
    "[mock solemn, relieved]": "log_syndic_mort log_propre log_peint",
    "[theatrical, warm game show host, dry]": "log_ravale log_cadre log_cache log_piege log_cherche log_trouve log_cache_fin",
    "[whispering, serious, tense]": "log_nuit log_nuit2 log_nuit3 log_part log_pres log_pris log_nuit_fin",
    # « Vice caché » : l'agence, la radio, et ceux qui sont restés.
    "[deadpan estate agent, dry, quiet]": "vice_entre vice_revient vice_pavillon vice_appartement vice_ferme vice_clinique vice_manoir vice_encore vice_boutique vice_dehors vice_sauve vice_avale",
    "[over a walkie-talkie, hushed, deadpan]": "vice_regle vice_signes vice_porte vice_froid vice_champ vice_traces vice_photo vice_ecrit vice_preuve vice_relique vice_nerfs vice_pret vice_aide vice_fourgon vice_ouvert vice_plomb vice_calme vice_perdue vice_releve vice_rite vice_refuse vice_rompt vice_perdu vice_fin",
    "[whispering, urgent]": "vice_chasse vice_fuite", "[very quiet, resigned]": "vice_pris",
    "[whispering very close, slow, cold, breathy]": "defunte_ici defunt_ici defunte_non defunt_non defunte_nom defunt_nom", "[whispering, menacing, slow]": "defunte_chasse defunt_chasse", "[calm, flat, through a door]": "autre_fourgon", "[calm, flat, slow, polite, tired]": "tenancier_bonsoir tenancier_palier tenancier_vendu tenancier_pauvre tenancier_fin", "[flat, breathy, too close]": "groom_bagages double_viens", "[slow, sniffing, menacing, polite]": "rang_bruit",
    # « Pension complète » : Marcel regarde la partie depuis le canapé.
    "[deadpan, dry, low voice, watching a scary game]": "pen_entre pen_revient pen_regle pen_depart pen_dame pen_petit pen_double pen_eau pen_yeux pen_mains pen_mannequins pen_renverse pen_diner pen_bassin pen_separes pen_fausse pen_armoire pen_mort pen_retour pen_ouf pen_dix pen_vingt pen_trente pen_quarante pen_note pen_rend",
    "[hushed, urgent, deadpan]": "pen_groom pen_epoux pen_lessive pen_fin", "[quiet, cold, slow]": "pen_tousmorts pen_seul pen_ascenseur pen_salon pen_fini",
    # « La dernière bobine » : Marcel au téléphone, l'annonceur, et l'autre.
    "[on the phone, hushed, deadpan]": "bob_nuit0 bob_nuit1 bob_nuit2 bob_nuit3 bob_sourire bob_cocotte bob_asticots bob_brouillon bob_hector bob_boniface bob_lits bob_nourrice bob_fin bob_noir bob_bas",
    "[cold, quiet, serious]": "bob_nuit4 bob_nuit5 bob_cinq bob_six4 bob_dehors",
    "[deadpan, dry, slow, quiet]": "bob_entre bob_revient bob_releve bob_piece_verre bob_piece_nuage bob_reprend bob_reprend3 bob_aide bob_encore bob_six0 bob_six1 bob_six2 bob_six3",
    "[deadpan, funeral speech]": "bob_pris_sourire bob_pris_cocotte bob_pris_brouillon bob_pris_hector bob_pris_boniface bob_pris_nourrice bob_pris_fin bob_pris_noir",
    "[1930s newsreel announcer, solemn]": "speaker_nuit0 speaker_nuit1 speaker_nuit2 speaker_nuit3 speaker_nuit4 speaker_nuit5 speaker_studio3 speaker_fete3 speaker_petits2 speaker_film speaker_film2",
    "[1930s newsreel announcer, overjoyed]": "speaker_danse speaker_danse2 speaker_danse3 speaker_studio speaker_studio2 speaker_fete speaker_fete2 speaker_petits speaker_fin speaker_fin2",
    "[whispers, smiling]": "sourire_loin sourire_porte sourire_ferme sourire_noir sourire_fin",
    # La Der, l'enquête, et l'homme au téléphone.
    "[theatrical, warm host]": "der der_nuage der_vite der_fin",
    "[yawning, sleepy]": "der_sieste der_sieste_moi",
    "[protesting, indignant]": "der_echange_moi der_tape_moi der_pris_moi der_prend_moi der_faux",
    "[calm, deadpan, weather report]": "min_regle min_vite min_jour min_fait min_bien min_peu min_marcel_non min_rentre min_encore lieu_abri min_troc",
    "[grave, solemn, deadpan]": "min_debut min_mort min_part min_rate min_fin_morts min_fin_crevettes min_sort min_salue",
    "[panicking, shouting]": "min_dix min_boum min_visse",
    "[haughty, deadpan]": "min_refus", "[grave, hushed]": "min_ferme", "[absent-minded, busy]": "mamie_min", "[bored, mumbling, not listening]": "kevin_min",
    "[whispering through a door, polite, smiling]": "voisine_trappe", "[very polite, smiling, too close]": "voisine_entre voisine_prend voisine_rien", "[annoyed, deadpan]": "pyjama_occupe",
    "[urgent]": "min_trente",
    "[proud, relieved]": "min_marcel_oui min_tranche min_rien min_fin_armee min_fin_poulain min_fin_glaces min_fin_soleil",
    "[whispering into a telephone, slow, calm]": "nain_allo_horloge nain_allo_gaz nain_allo_bain nain_allo_lit nain_allo_manteaux nain_allo_piano nain_allo_fenetre nain_allo_miroir nain_allo_carrelage nain_allo_frigo nain_allo_poupees nain_allo_livres nain_allo_lessive nain_allo_bougies nain_allo_tapis",
    # Les terrains, la route, la bâche, la traite, les sourcils ; et le sous-sol.
    "[theatrical, warm, amused]": "caddie gps pompiers traite sourcils",
    "[deadpan, tender]": "caddie_caisse traite_fin sourcils_fin pompier_fin",
    "[shouting, excited, elderly]": "mamie_depart mamie_rayon mamie_pente mamie_double",
    "[bossy, elderly]": "mamie_plage mamie_glace mamie_noce mamie_lune mamie_gagne",
    "[outraged, elderly]": "mamie_chute",
    "[mouth full]": "mamie_gateau",
    "[overjoyed, elderly]": "mamie_bouquet",
    "[flat, passive-aggressive]": "gps_vers gps_bonjour gps_gauche gps_droite gps_vache gps_lent gps_aie gps_etage gps_monte gps_fin_oui",
    "[flat, hurt]": "gps_pas_gauche gps_pas_droite gps_boude_gauche gps_boude_droite gps_doute_gauche gps_doute_droite gps_recalcule gps_fin_non gps_echange",
    "[flat, dismayed]": "gps_mer gps_salon gps_frigo",
    "[flat, reluctantly pleased]": "gps_bien",
    "[cold, administrative]": "gps_urssaf",
    "[shouting, urgent]": "hante_cables pompier_quoi pompier_piege sous_courant hurle_gare",
    "[deadpan, relieved]": "pompier_rate pompier_troue",
    "[nervous]": "der_cri pompier_marcel sous_noir",
    "[ecstatic, shouting]": "der_fin_moi pompier_vole",
    "[groaning, dazed]": "pompier_ecrase",
    "[bored, slow, deadpan]": "vache_debut vache_regarde vache_vite vache_fin",
    "[annoyed, slow]": "vache_tape",
    "[wistful, slow, bored]": "vache_raconte",
    "[laughing, amused]": "sourcils_va sourcils_paf hurle_va",
    "[low, conspiratorial]": "guet allo flash der_triche torches clin hante couloir esprit sous_regle",
    "[whispers, nervous]": "guet_tard dort torches_nain clin_go dort_oui",
    "[uneasy]": "guet_oui allo_oui flash_oui torches_oui torches_non clin_oui clin_non couloir_non hante_fin couloir_encore couloir_oui",
    "[horrified, deadpan]": "guet_non allo_non flash_non dort_non hurle_non sous_perdu",
    "[relieved, whispering]": "torches_trouve couloir_vu couloir_calme sous_tient",
    "[deadpan, mocking]": "der_echange couloir_rate couloir_peur hante_eu hante_ok esprit_fin esprit_lui sous_souffle sous_photo sous_oui",
    "[booming, conspiratorial]": "hurle",
    "[amused, pitying]": "hurle_oui",
    "[whispers, very polite]": "nain_allo_salut nain_allo_ferme nain_allo_ouvert nain_approche nain_cligne nain_conseil nain_lift nain_fin",
    "[whispers, tender]": "nain_la",
    "[whispering, slow, cold]": "fantome_salut fantome_tire fantome_fin",
    "[cheerful salesman]": "sous_boutique",
    "[theatrical, warm showman]": "ouverture_verre ouverture_eau telepathie shaker plateau mime nous monstre dessin memory soleil zapping bruiteur clown photo louche detecteur coussin gobe signes chante cartes nenuphars lifting guimauve machine roue labyrinthe louvre",
    "[mischievously]": "attente rire flan prout envers regard sourire melange quitte quoi lot_vous vent censure_appel cherche repere clip accelere flop gage_annonce",
    "[relaxed, dreamy]": "ouverture_nuage nuage_1 lot_rien",
    "[stoned, slow and dreamy]": "nuage_2 nuage_3 rouge fin_nuage",
    "[softly, calm]": "souffle pause chute accord",
    "[tenderly]": "mot petit num_bleu prenom clic bilan adieu",
    "[tipsy, cheerful]": "der_boit_moi verre_1 toux",
    "[drunk, slurring]": "verre_2 verre_3 cravate",
    "[playful]": "question grande pensee qui fait bizarre theme chiffre tete eau_1 eau_2 eau_3 miam encore echange double decret chauve prenom_ok prenom_deux telephone colonel num_age num_marcel num_sure num_everest nom apres_mino",
    "[amused, confiding]": "suite reponse blague aveu poeme",
    "[panicked]": "bombe presse vite gros mange buffet flambe flambe tire_moi jackpot",
    "[commanding, crisp]": "signe_oui signe_non picto teinte sauf chacun",
    "[gloating]": "der_cuite der_monte der_prend der_tape der_pris piege oeil_non lot_gage perdu quitte_non quoicoubeh carton_rouge",
    "[impressed]": "der_boit resiste garde oeil devine paire pareil reussi_shaker gagne tourne desamorce buffet_oui dore lifte",
    "[disappointed]": "marbre tourne_non different devine_non buffet_non machine_rien lifte_non crame quoi_non clip_panne refus_camera refus_micro",
    "[shocked]": "doigt censure_oui oeuf explose faute casse triple beurk lot_marcel lot_mino saute",
    "[shouting, excited]": "der_tournee der_retour carton lot_tous lot_double lot_prout couronne ri vague machine_encore derniere apagnan plouf",
    "[whispers]": "chut code",
    "[deadpan]": "code_oui bouge num_roule num_louvre num_pharaon num_dissous censure_non apres_colonel",
    "[solemnly]": "censure",
    "[guilty]": "bijou pardon",
    "[gleefully]": "vole quitte_oui prix",
    "[mumbling in his sleep]": "sommeil",
    "[relieved, exhausted]": "fin_verre fin_eau",
    "[fatherly]": "fils",
    "[friendly]": "gorgee bouffee gage grand_gage de_memoire num_laurent",
    # L'un contre l'autre : il arbitre, et il s'amuse beaucoup.
    "[theatrical, mischievous]": "western sumo colle saucisson boites connais patate barbichette ouverture_duel duel fin_duel",
    "[excited, amused]": "point balle rallye renvoi chipe lache",
    "[shouting, sharp]": "degaine leurre",
    "[laughing]": "duel_gagne ironie puree rigole bluff_slip",
    "[teasing]": "envoi_gorgee envoi_taffe envoi_gage avale a_toi a_vous_deux choisis colle_dit connais_non timide faux_depart tape duel_nul champion champion_nul deja",
    "[flirty, amused]": "colle_epice connais_q",
    "[touched, amused]": "connais_oui bluff_or",
    "[suspicious]": "tient face",
    "[playful, quick]": "patate_mot gage_duel",
    # L'arrière-salle : plus bas, plus louche.
    "[conspiratorial, low voice]": "ouverture_salle salle_choix salle_encore salle_sort tromblon tromblon_vite tromblon_objets menteur menteur_vite fantome",
    "[dramatic, slow]": "charge a_marcel hesite se_vise table_crevette table_slip table_moustache",
    "[smug]": "vise_vous pose objet_loupe objet_biere objet_entonnoir objet_menottes objet_camembert objet_main objet_spatule tromblon_marcel joker",
    "[on the phone, polite]": "objet_telephone",
    "[laughing, delighted]": "tarte tarte_soi tarte_double croque traitre",
    "[relieved, laughing]": "prout_soi dent",
    "[disappointed, amused]": "prout_autre",
    "[offended]": "tarte_marcel menteur_marcel",
    "[theatrical]": "sorti tromblon_gagne menteur_gagne menteur_perdu trop_long",
    "[shouting, accusing]": "accuse mensonge",
    "[surprised, amused]": "verite",
    # Le comptoir.
    "[theatrical, playful]": "goutte garcon pong front levres enchere secondes echange_front",
    "[snobbish, commanding]": "service",
    "[flirty, commanding]": "service_epice maniere_epice",
    "[tense, whispering]": "tremble",
    "[pretending to be innocent]": "ajout brise compte_faux",
    "[shouting, amused]": "trop renverse preuves top dedans maniere",
    "[mocking, amused]": "avare mou dehors front_non levres_non enchere_non secondes_non bruit",
    "[impressed, amused]": "front_oui levres_oui enchere_oui secondes_oui",
    "[tender, playful]": "seconde",
    "[auctioneer, excited]": "enchere_q",
    # Ce qui arrive entre deux épreuves.
    "[theatrical, amused]": "gratte pince plinko mouche brocante faim dodo premier_mot betise pub meteo naissance grandit reglage lubie decor course paire_a tete_loutre tete_homard tete_chevre tete_hibou tete_meduse tete_ours tete_renard tete_panda tete_lama tete_requin tete_grenouille tete_raton tete_manchot tete_licorne tete_cochon tete_paresseux duo",
    "[shouting to scare someone]": "course_bouh",
    "[tense, theatrical]": "marche",
    "[scared, whispering]": "panne panne_noir panne_aide palais_perdu palais_fantome couve_froid",
    "[relieved, cheerful]": "panne_oui pince_oui mouche_oui faim_oui dodo_oui reglage_oui palais_etage course_fini casse_oeuf",
    "[disappointed, teasing]": "panne_non gratte_rien pince_non mouche_non brocante_non faim_non dodo_non reglage_non deja_vu",
    "[tender, whispering]": "couve mot_petit course_dort course_calme lot_bisou tordu_calin",
    "[muffled, confused]": "reglage_voix paire_b",
    # Le jury et les photos.
    "[pompous art critic]": "jury vu_sourire vu_moue vu_sourcils vu_colere vu_yeux vu_dort vu_bouche vu_tordu vu_penche vu_rien vu_sage jury_gagne",
    "[whispering, corrupt]": "corruption corrompu",
    # Debout, au micro, et le téléphone caché.
    "[energetic game show host]": "statues jacques limbo verlan ardoise smack piou cadre jac_dit jac_ordre smack_fort smack_long smack_vite verlan_retourne perdu_ferme perdu_cherche",
    "[impressed, laughing]": "mur_oui limbo_oui jac_sage verlan_oui ardoise_oui smack_bravo perdu_oui",
    "[laughing, mocking]": "mur_non limbo_non jac_piege verlan_non ardoise_non smack_mou smack_egal perdu_non perdu_froid cadre_non",
    # Doucement, dans la fumée.
    "[relaxed, stoned, amused]": "philo roule escargots fringale philo_oui philo_non roule_colle roule_tortille roule_note course_tombe fringale_oui fringale_non pensee_suite",
    # Une règle de trop.
    "[mischievous, playful]": "tordu tordu_qui",
    "[laughing, delighted by the scandal]": "tordu_oui tordu_deux",
    "[suspicious, amused]": "tordu_non",
    # Les autres tables.
    "[conspiratorial, amused]": "des421 des421_vite vingtun vingtun_vite tierce tierce_vite de_moi vu_moi table_gagne fantome_table",
    "[amazed, shouting]": "de_421 vu_pile",
    "[smug, amused]": "table_marcel vu_refile de_perd vu_perd",
    "[mocking, delighted]": "de_nenette de_nul vu_saute vu_egal de_beau",
    "[shouting like a horse race commentator]": "course_part course_banane course_cafe course_bisou course_arrive",
    # La garde-robe, et les tables de la cave.
    "[amused fashion critic]": "look_0 look_2 look_3 look_4 look_5",
    "[conspiratorial, playful]": "tartines tartines_vite huitres huitres_vite chorale chorale_vite table_plinko plinko_vite bluff bluff_vite pile pile_vite tartine_choix",
    "[laughing, thrilled]": "tartine_plouf tartine_tous huitre_citron chorale_tous plinko_gros pile_tombe bluff_pris",
    "[teasing, delighted]": "tartine_tome tartine_sauf huitre_perle huitre_crabe huitre_perd chorale_juste plinko_hanche bluff_vrai pile_monte pile_haut",
    "[deadpan, amused]": "tartine_neuve huitre_chaussette huitre_trois huitre_deux chorale_faux plinko_rate plinko_tombe bluff_faux pile_cote",
    "[smug, playful]": "tartine_moi huitre_moi chorale_moi bluff_moi bluff_gros pile_moi",
    "[whispering, tense]": "chorale_ecoute pile_penche",
    # L'intrus, les vannes.
    "[detective, urgent]": "intrus intrus_aide intrus_chapeau intrus_lunettes intrus_bouche intrus_cou intrus_pelage",
    "[laughing, teasing]": "intrus_perdu intrus_trouve",
    "[game show host, amused]": "vanne",
    "[stand-up comedian, warm]": "vannes vannes_salle vannes_vite vannes_scene vannes_sigle vannes_mot vannes_vote vannes_finale vannes_lis",
    "[impatient, amused]": "vannes_attente vannes_presse vannes_idee",
    "[bragging, amused]": "vannes_marcel vannes_place",
    "[mock outrage, laughing]": "vannes_deux vannes_croise",
    "[pretending to be a critic]": "gout_fromage gout_animal gout_bas gout_famille gout_boisson gout_marcel gout_crie gout_demande gout_chiffre gout_amour gout_poli gout_court gout_long gout_piece",
    # Saint-Glinglin.
    "[old television announcer]": "episode episode_ecrit episode_part doublage_montre",
    "[amused, teasing]": "episode_note episode_pareil episode_presque episode_guerre proces_moyen proces_malin rot_moyen",
    "[dramatic film director]": "doublage doublage_tourne doublage_fin doublage_oscar doublage_accord doublage_ego",
    "[pompous judge]": "proces accuse_de proces_parle proces_soupcon proces_grille",
    "[suspicious prosecutor]": "objection",
    "[excited sports commentator]": "rot rot_va rot_egal",
    "[laughing, impressed]": "rot_geant rot_fin",
    "[mocking, deadpan]": "rot_petit",
    # Les gags qui reviennent toute la soirée.
    "[amused, playful]": "crevette_loi crevette_ratee pizza_faim pizza_guide pizza_pari pizza_attente pizza_fin plafond_rythme plafond_reste texto_bip texto_pas interdit_zero",
    "[delighted, shouting]": "crevette_oui plafond_fort pizza_ouvre veste",
    "[teasing, smug]": "crevette_non pizza_tot interdit_paye texto_mal mission_vu mission_non",
    "[worried, deadpan]": "plafond_1 plafond_lettre plafond_jambe plafond_tombe",
    "[amused, conspiratorial]": "plafond_choix plafond_double plafond_invite pizza_sonne",
    "[touched, ironic]": "plafond_excuse plafond_adieu texto_bien mission_oui",
    "[on the phone, ordering food]": "pizza_allo pizza_avec pizza_deux pizza_moi",
    "[tense, slow]": "pizza_derniere",
    "[shouting, sudden]": "pizza_top nuit_prout nuit_leurre piment troc croco_miam",
    "[secretive, playful]": "interdit_loi interdit_compte interdit_plus interdit_mot mission_donne mission_rappel mission_fin",
    "[casually telling a silly story]": "suite_table suite_jambon suite_cygne suite_roman suite_sport suite_plante suite_permis suite_josiane souvenir",
    "[disgusted, deadpan]": "garniture",
    "[on the phone with his mother, embarrassed]": "dialogue_0 dialogue_1 dialogue_2 dialogue_3 dialogue_4 dialogue_5",
    "[on the phone, confused]": "dialogue_6",
    # Les versions inédites.
    "[theatrical, delighted]": "version",
    "[proud, amused]": "trio_moi mieux_non",
    "[mocking, laughing]": "trio_oui trio_non",
    "[whispering, amused]": "chat",
    "[alarmed]": "croco_la",
    "[vexed]": "mieux_oui",
    "[playful, rhythmic]": "chaine",
    # Le colonel ne parle pas : il commande.
    "[shouting like a drill sergeant]": "col_entre col_secoue col_statue col_retourne col_debout col_coups col_rien col_feuille col_roule col_tourne col_boulettes col_chips col_taffe_sec col_chacun col_non col_vite col_quiz col_faux col_ordre col_fait col_suite col_mission col_taffe col_perdu",
    "[shouting proudly]": "col_oui col_juste col_gagne",
    "[slow, stoned drill sergeant]": "col_sort",
}
SEULES = {
    "tir.0": "[mischievously]",
    "tourne.0": "[suspicious]",
    "couronne.0": "[triumphant]",
    "telephone.0": "[on the phone, tender]",
    "telephone.1": "[on the phone, annoyed]",
    "telephone.2": "[on the phone, worried]",
    "roue.1": "[giggling]",
    "decret.3": "[whispers]",
    "num_laurent.1": "[shocked]",
    "num_marcel.1": "[in pain]",
    "look_2.0": "[impressed, snobbish]",
    "col_mission.10": "[calm, emotional drill sergeant]",
}
# Ceux qui frappent. Personne ne joue la comédie : ils ont froid, ou ils font semblant.
VISITEURS = {"nadia": "exhausted, cold", "moussa": "worried, hushed", "armand": "courteous, too cheerful", "solene": "scared, trembling", "linh": "calm, soft, slow", "yvon": "gruff, tired", "odette": "frail, lost", "ferrand": "firm, tense", "ingrid": "dry, tired", "bruno": "heavy, uneasy"}
MOMENTS = {"salut": "", "yeux": "", "dents": "", "mains": "", "souffle": "", "coeur": "quiet", "recit": "", "erreur": "vague, absent", "esquive": "evasive", "presse": "urgent, hushed", "merci": "relieved, quiet", "refus": "resigned, quiet", "siffle": "whispering, cold, inhuman calm", "table": "low, uneasy", "perdu": "heartbroken, quiet", "appel": "on the phone, puzzled", "excuse": "sincere"}
for q, ton in VISITEURS.items():
    for m, jeu in MOMENTS.items():
        FAMILLES[f"[{jeu if m in ('siffle', 'erreur') else ', '.join(x for x in (ton, jeu) if x)}]"] = " ".join(filter(None, (FAMILLES.get(f"[{jeu if m in ('siffle', 'erreur') else ', '.join(x for x in (ton, jeu) if x)}]"), f"{q}_{m}")))
FAMILLES["[calm, grave radio announcer]"] = "radio_brume radio_crue radio_neige radio_antenne radio_regle radio_nuit radio_derniere radio_coupure radio_conseil radio_matin radio_propre radio_perte radio_dedans radio_vide radio_vous radio_signe radio_faux"
FAMILLES["[low, serious, deadpan]"] = "maison_marcel maison_retour judas judas_oui judas_non"
# Quand on est plus de deux : la grande tablée.
for ton, noms in {"[deadpan quiz host]": "b_connu message_q quiz_q mouton_q b_quiz b_quiz_facile", "[conspiratorial, dry]": "b_message b_quarante b_pont b_pont_savait designe_q duo_q b_duo b_billet b_billet_voir combien_q b_designe b_combien b_combien_dit b_infiltre b_replique", "[deadpan, very serious]": "billet b_carrelage b_frigo b_chaises gage_b bande_gage bande_eau bande_adieu bande_repos", "[pompous judge]": "loi_b bande_loi bande_tribunal bande_innocent bande_paris",
                  "[loud, cheerful host]": "bande_camps bande_montee b_message_tour b_quarante_suite b_chaises_feinte b_pont_pousse tournee_b bande_tournee bande_bonsoir bande_arrive bande_duel bande_duo bande_roi bande_gagne b_cocotte b_metro b_hisse b_moutons b_vestiaire bande_reflexe", "[gleeful]": "b_message_voir b_carrelage_fin b_chaises_dehors b_chaises_fin b_pont_ok b_cocotte_boum b_metro_ferme b_hisse_fin b_vestiaire_casse b_duo_clic b_duo_chaine b_billet_su b_moutons_seul b_infiltre_non bande_perd bande_donne",
                  "[startled, half asleep]": "b_frigo_vu", "[outraged, heartbroken]": "b_frigo_fin",
                  "[dry, unimpressed]": "b_connu_tous b_connu_rien bande_suite bande_manque bande_nul b_moutons_tous b_moutons_egal b_designe_fort b_designe_soi b_combien_zero b_combien_tous b_vestiaire_rien b_infiltre_vote b_infiltre_oui b_replique_vote b_pont_fin bande_sers bande_fin"}.items():
    FAMILLES[ton] = " ".join(filter(None, (FAMILLES.get(ton), noms)))
# Les Oubliettes : il tient la lanterne, et il a tout son temps.
FAMILLES["[hushed storyteller, deadpan, slow]"] = "och_orage och_descend och_cellules och_seuil och_c_aiguille och_c_autel och_c_balance och_c_bouche och_c_chiens och_c_chirurgien och_c_cierges och_c_codetenu och_c_coffre och_c_colonne och_c_colporteur och_c_comptine och_c_corniche och_c_crochet och_c_crue och_c_dalles och_c_enfant och_c_etoiles och_c_faim och_c_fils och_c_forge och_c_fresque och_c_galeriever och_c_gaz och_c_glaces och_c_gouttiere och_c_herse och_c_jumelles och_c_levee och_c_lueurs och_c_lustre och_c_margelle och_c_matines och_c_meute och_c_murquimarche och_c_murs och_c_nid och_c_noces och_c_oeil och_c_oubliette och_c_ouvrage och_c_paillasse och_c_parade och_c_pardon och_c_plafond och_c_potion och_c_poupee och_c_rayonnages och_c_regard och_c_ronde och_c_runes och_c_serrure och_c_service och_c_source och_c_sphinx och_c_spores och_c_statue och_c_tapisserie och_c_toile och_c_traversee och_c_tresorerie och_c_tribunal och_c_trousseau och_c_verger och_c_veuve och_c_votrenom"
FAMILLES["[grave, theatrical, low voice]"] = (FAMILLES.get("[grave, theatrical, low voice]", "") + " och_mort och_g_archiviste och_g_bourreau och_g_devoreur och_g_dragon och_g_peste och_g_porte och_g_reine och_g_roi").strip()
FAMILLES["[deadpan, dry, holding a lantern]"] = "lieu_donjon och_choix och_regle och_combat och_porte och_doubles och_vaincu och_bois och_libre"
FAMILLES["[quiet, uneasy]"] = (FAMILLES.get("[quiet, uneasy]", "") + " och_critique").strip()
# Western Heist : assis sur la locomotive, la casquette de travers.
FAMILLES["[laid-back western narrator, deadpan, dry]"] = "lieu_train wh_choix wh_desert wh_bande wh_monte wh_regle wh_place wh_garde wh_manche wh_gare wh_double wh_retour wh_potence wh_frein wh_seconde wh_poches wh_otage wh_fin wh_tireur wh_attend wh_robot"
FAMILLES["[conspiratorial, whispering in the dark]"] = "wh_tunnel"
FAMILLES["[weary train conductor, deadpan, unimpressed by a disaster]"] = "wh_sable wh_pont wh_canyon wh_cheval wh_gang wh_feu_w wh_arret wh_orage wh_mine wh_attelage wh_embuscade wh_coop wh_coup_ok wh_coup_ko wh_bandes wh_train2 wh_train3"
FAMILLES["[deadpan sports commentator, amused]"] = "wh_action wh_feu wh_poing wh_poing_rien wh_vise_rien wh_vide wh_vole wh_bijou wh_mallette wh_vole_rien wh_deux_balles wh_bois wh_souffle"
FAMILLES["[grave, dry, slow]"] = "wh_marshal wh_rencontre wh_patience wh_revolte wh_vengeance"
FAMILLES["[loud, cheerful host]"] += " wh_gagne"
# Se faire la belle : il parle depuis le mirador, par le haut-parleur.
FAMILLES["[deadpan prison loudspeaker announcer, dry, unimpressed]"] = (FAMILLES.get("[deadpan prison loudspeaker announcer, dry, unimpressed]", "") + " lieu_taule tl_choix tl_robot tl_regle tl_jour tl_dernier tl_appel tl_matin tl_travail tl_midi tl_promenade tl_activites tl_cellule tl_doudou tl_ev_panne tl_ev_fouille tl_ev_orage tl_ev_bruine tl_ev_neige tl_ev_nouveau tl_ev_syndicat tl_ev_cafe tl_ev_peinture tl_ev_fuite tl_ev_gymferme tl_ev_atelierferme tl_ev_mariage tl_ev_goulash tl_ev_gateau tl_ev_facteur tl_ev_impots tl_ev_solde tl_ev_evade tl_ev_pigeons tl_ev_colis tl_ev_camion tl_ev_tele tl_ev_sonnambule tl_ev_bruit tl_ev_lune tl_ev_brume tl_ev_emeute tl_ev_tournoi tl_ev_inspection tl_ev_mots tl_ev_chaudiere tl_ev_photo tl_ev_marche tl_ev_mouchard tl_ev_pari tl_ev_don tl_ev_pull tl_ev_rumeur tl_ev_horaire tl_ev_brouille tl_ev_visite tl_ev_ragout tl_ev_silence").strip()
FAMILLES["[conspiratorial, low voice, deadpan]"] = (FAMILLES.get("[conspiratorial, low voice, deadpan]", "") + " tl_plan_montgolfiere tl_plan_chorale tl_plan_linge tl_plan_inspecteurs tl_plan_tuyau tl_nuit tl_groupe tl_depose tl_denonce tl_service tl_pret tl_finale tl_cour tl_depart").strip()
FAMILLES["[deadpan sports commentator, amused]"] = (FAMILLES.get("[deadpan sports commentator, amused]", "") + " tl_mitard tl_sort tl_ok tl_ko tl_etape tl_etape_ko tl_vu tl_vote_nul tl_vote_ok tl_vote_ko tl_chute tl_repris").strip()
FAMILLES["[grave, dry, slow]"] = (FAMILLES.get("[grave, dry, slow]", "") + " tl_intro tl_descente tl_perdu_temps tl_perdu_descentes tl_perdu_pris tl_bilan_ko").strip()
FAMILLES["[warm, proud, deadpan storyteller]"] = (FAMILLES.get("[warm, proud, deadpan storyteller]", "") + " tl_fin_montgolfiere tl_fin_chorale tl_fin_linge tl_fin_inspecteurs tl_fin_tuyau tl_bilan_ok").strip()
# « La pièce » : ce qui arrive sans qu'on l'ait demandé.
FAMILLES["[deadpan, dry, surgeon in the middle of an operation]"] = "piece_ev_vent piece_ev_souffle piece_ev_miroir piece_ev_mouche piece_ev_grillee piece_ev_posee piece_ev_poudre piece_ev_meche piece_ev_mains piece_ev_pari"
# « À l'envers » : une voix chacun, et beaucoup de caractère, puisqu'il faut l'imiter.
for ton, noms in {"[bossy, mischievous, high-pitched]": "vlmamie_mot", "[bored, very slow, low]": "vlvache_mot", "[barking orders, self-important]": "vlgendarme_mot", "[whiny, bratty little kid, high-pitched]": "vlgamin_mot", "[sing-song, church chant, solemn]": "vlcure_mot", "[strong Marseille accent, loud, cheerful]": "vlboulangere_mot",
                  "[strong posh British accent, cheerful]": "vldocteur_mot", "[tipsy, jovial, laughing]": "vltonton_mot", "[overexcited fitness coach, shouting]": "vlcoach_mot", "[nervous, cooing, fast, shady]": "vlpigeon_mot", "[pompous politician, slow, grand speech]": "vlmaire_mot", "[shy, panicked, apologetic]": "vlstagiaire_mot",
                  "[dry, amused]": "verlan_invite chante_remix", "[theatrical, warm game show host]": "bombe_tire", "[mock solemn, proud]": "chante_disque", "[deadpan, dry]": "chante_adieu bombe_colis bombe_gateau bombe_cocotte bombe_canard bombe_jukebox bombe_nain bombe_grille",
                  "[conspiratorial, dry]": "bombe_gaz bombe_jus bombe_sonde bombe_noir bombe_bougeotte bombe_fond", "[startled, excited]": "bombe_tiroir"}.items():
    FAMILLES[ton] = " ".join(filter(None, (FAMILLES.get(ton), noms)))
DE = {famille: dit for dit, noms in FAMILLES.items() for famille in noms.split()}


def intention(nom):
    return SEULES.get(nom) or DE.get(nom.split(".")[0], "")
