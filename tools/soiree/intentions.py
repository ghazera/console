"""Comment Marcel et le colonel disent chaque réplique : une indication de jeu, entre crochets, que la
voix suit sans la lire. Elle n'est jamais affichée. Une réplique précise l'emporte sur sa famille."""

FAMILLES = {
    "[theatrical, warm showman]": "ouverture_verre ouverture_eau telepathie shaker plateau mime nous monstre dessin memory soleil zapping bruiteur clown photo louche detecteur coussin gobe signes chante cartes nenuphars lifting guimauve machine roue labyrinthe louvre",
    "[mischievously]": "attente rire flan prout envers regard sourire melange quitte quoi lot_vous vent censure_appel cherche repere clip accelere flop gage_annonce",
    "[relaxed, dreamy]": "ouverture_nuage nuage_1 lot_rien",
    "[stoned, slow and dreamy]": "nuage_2 nuage_3 rouge fin_nuage",
    "[softly, calm]": "souffle pause chute accord",
    "[tenderly]": "mot petit num_bleu prenom clic bilan adieu",
    "[tipsy, cheerful]": "verre_1 toux",
    "[drunk, slurring]": "verre_2 verre_3 cravate",
    "[playful]": "question grande pensee qui fait bizarre theme chiffre tete eau_1 eau_2 eau_3 miam encore echange double decret chauve prenom_ok prenom_deux telephone colonel num_age num_marcel num_sure num_everest nom apres_mino",
    "[amused, confiding]": "suite reponse blague aveu poeme",
    "[panicked]": "bombe presse vite gros mange buffet flambe flambe tire_moi jackpot",
    "[commanding, crisp]": "signe_oui signe_non picto teinte sauf chacun",
    "[gloating]": "piege oeil_non lot_gage perdu quitte_non quoicoubeh carton_rouge",
    "[impressed]": "resiste garde oeil devine paire pareil reussi_shaker gagne tourne desamorce buffet_oui dore lifte",
    "[disappointed]": "marbre tourne_non different devine_non buffet_non machine_rien lifte_non crame quoi_non clip_panne refus_camera refus_micro",
    "[shocked]": "doigt censure_oui oeuf explose faute casse triple beurk lot_marcel lot_mino saute",
    "[shouting, excited]": "carton lot_tous lot_double lot_prout couronne ri vague machine_encore derniere apagnan plouf",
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
    # Le colonel ne parle pas : il commande.
    "[shouting like a drill sergeant]": "col_entre col_secoue col_statue col_retourne col_debout col_coups col_rien col_feuille col_roule col_tourne col_boulettes col_chips col_chacun col_non col_vite col_quiz col_faux col_ordre col_fait col_suite col_mission col_taffe col_perdu",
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
    "col_mission.10": "[calm, emotional drill sergeant]",
}
DE = {famille: dit for dit, noms in FAMILLES.items() for famille in noms.split()}


def intention(nom):
    return SEULES.get(nom) or DE.get(nom.split(".")[0], "")
