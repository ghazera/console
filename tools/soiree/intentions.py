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
    # Le colonel ne parle pas : il commande.
    "[shouting like a drill sergeant]": "col_entre col_secoue col_statue col_retourne col_debout col_coups col_rien col_feuille col_roule col_tourne col_boulettes col_chips col_chacun col_non col_vite col_quiz col_faux col_ordre col_fait col_suite col_mission col_taffe col_perdu",
    "[shouting proudly]": "col_oui col_juste col_gagne",
    "[slow, stoned drill sergeant]": "col_sort",
}
SEULES = {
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
