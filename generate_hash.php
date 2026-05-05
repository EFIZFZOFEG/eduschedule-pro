<?php
$mdp = "isge2026";
$hash = password_hash($mdp, PASSWORD_BCRYPT);
echo "Hash pour '$mdp' : $hash\n";
echo "\nSQL à exécuter dans phpMyAdmin :\n";
echo "UPDATE utilisateurs SET mot_de_passe_hash = '$hash' WHERE 1=1;\n";
