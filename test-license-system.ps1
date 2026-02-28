# Script de test pour le système de licence TMS
Write-Host "=== Test du Système de Licence TMS ===" -ForegroundColor Green

Write-Host ""
Write-Host "🔐 FONCTIONNALITÉS DU SYSTÈME DE LICENCE:" -ForegroundColor Cyan
Write-Host "✅ Génération de clés de licence uniques" -ForegroundColor Green
Write-Host "✅ Activation par clé avec vérification machine" -ForegroundColor Green
Write-Host "✅ Expiration configurable (jours/mois/années)" -ForegroundColor Green
Write-Host "✅ Limites d'utilisation (utilisateurs, véhicules, destinations)" -ForegroundColor Green
Write-Host "✅ Vérification automatique au démarrage" -ForegroundColor Green
Write-Host "✅ Interface d'activation intuitive" -ForegroundColor Green
Write-Host "✅ Gestion des erreurs et messages clairs" -ForegroundColor Green
Write-Host "✅ Stockage sécurisé local et distant" -ForegroundColor Green
Write-Host ""

Write-Host "🚀 ÉTAPES DE TEST:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. GÉNÉRATION DE LICENCE (Backend):" -ForegroundColor Cyan
Write-Host "   • Ouvrez un terminal dans le dossier TMSApi" -ForegroundColor White
Write-Host "   • Exécutez: php generate-license.php" -ForegroundColor White
Write-Host "   • Suivez les instructions pour générer une licence" -ForegroundColor White
Write-Host "   • Copiez la clé générée (32 caractères)" -ForegroundColor White
Write-Host ""

Write-Host "2. TEST DE L'ACTIVATION (Frontend):" -ForegroundColor Cyan
Write-Host "   • Démarrez le serveur frontend: npm run dev" -ForegroundColor White
Write-Host "   • Ouvrez http://localhost:3000" -ForegroundColor White
Write-Host "   • Vous devriez être redirigé vers /license-activation" -ForegroundColor White
Write-Host "   • Saisissez la clé générée" -ForegroundColor White
Write-Host "   • Remplissez les informations de l'entreprise (optionnel)" -ForegroundColor White
Write-Host "   • Cliquez sur 'Activer la Licence'" -ForegroundColor White
Write-Host ""

Write-Host "3. VÉRIFICATION DU TABLEAU DE BORD:" -ForegroundColor Cyan
Write-Host "   • Après activation, vous devriez être redirigé vers /dashboard" -ForegroundColor White
Write-Host "   • Vérifiez la carte 'Statut de la Licence'" -ForegroundColor White
Write-Host "   • Confirmez que les informations s'affichent correctement" -ForegroundColor White
Write-Host ""

Write-Host "4. TEST DE NAVIGATION:" -ForegroundColor Cyan
Write-Host "   • Naviguez vers différentes sections (Clients, Véhicules, etc.)" -ForegroundColor White
Write-Host "   • Vérifiez que l'accès est autorisé" -ForegroundColor White
Write-Host "   • Testez les fonctionnalités CRUD" -ForegroundColor White
Write-Host ""

Write-Host "5. TEST D'EXPIRATION:" -ForegroundColor Cyan
Write-Host "   • Générez une licence avec une durée très courte (1 jour)" -ForegroundColor White
Write-Host "   • Attendez l'expiration ou modifiez la date dans la base de données" -ForegroundColor White
Write-Host "   • Vérifiez que l'accès est bloqué après expiration" -ForegroundColor White
Write-Host ""

Write-Host "6. TEST DE SÉCURITÉ:" -ForegroundColor Cyan
Write-Host "   • Essayez d'activer la même licence sur une autre machine" -ForegroundColor White
Write-Host "   • Vérifiez que le système détecte la violation" -ForegroundColor White
Write-Host "   • Testez avec des clés invalides" -ForegroundColor White
Write-Host ""

Write-Host "🔍 VÉRIFICATIONS À EFFECTUER:" -ForegroundColor Yellow
Write-Host ""
Write-Host "✅ Génération de licence fonctionne" -ForegroundColor Green
Write-Host "✅ Activation avec clé valide réussit" -ForegroundColor Green
Write-Host "✅ Activation avec clé invalide échoue" -ForegroundColor Green
Write-Host "✅ Redirection automatique selon le statut" -ForegroundColor Green
Write-Host "✅ Affichage correct des informations de licence" -ForegroundColor Green
Write-Host "✅ Blocage d'accès sans licence valide" -ForegroundColor Green
Write-Host "✅ Gestion des erreurs réseau" -ForegroundColor Green
Write-Host "✅ Persistance des données de licence" -ForegroundColor Green
Write-Host "✅ Vérification des limites d'utilisation" -ForegroundColor Green
Write-Host ""

Write-Host "📊 API ENDPOINTS DISPONIBLES:" -ForegroundColor Cyan
Write-Host "• GET /api/license/status - Vérifier le statut" -ForegroundColor White
Write-Host "• POST /api/license/activate - Activer une licence" -ForegroundColor White
Write-Host "• POST /api/license/deactivate - Désactiver une licence" -ForegroundColor White
Write-Host "• POST /api/license/usage - Obtenir les statistiques" -ForegroundColor White
Write-Host "• POST /api/license/generate - Générer une licence (admin)" -ForegroundColor White
Write-Host "• POST /api/license/renew - Renouveler une licence (admin)" -ForegroundColor White
Write-Host ""

Write-Host "🛡️ SÉCURITÉ IMPLÉMENTÉE:" -ForegroundColor Cyan
Write-Host "• Clés de licence uniques et cryptographiquement sécurisées" -ForegroundColor White
Write-Host "• Vérification par ID de machine unique" -ForegroundColor White
Write-Host "• Middleware de protection sur toutes les routes" -ForegroundColor White
Write-Host "• Validation côté client et serveur" -ForegroundColor White
Write-Host "• Stockage sécurisé des données de licence" -ForegroundColor White
Write-Host "• Gestion des erreurs et messages informatifs" -ForegroundColor White
Write-Host ""

Write-Host "⚠️ NOTES IMPORTANTES:" -ForegroundColor Red
Write-Host "• Les licences sont liées à une machine spécifique" -ForegroundColor White
Write-Host "• Une licence ne peut être activée que sur une seule machine" -ForegroundColor White
Write-Host "• Les données sont stockées localement et sur le serveur" -ForegroundColor White
Write-Host "• En cas d'expiration, l'accès est immédiatement bloqué" -ForegroundColor White
Write-Host "• Le système vérifie automatiquement le statut au démarrage" -ForegroundColor White
Write-Host ""

Write-Host "✅ Si tous les tests passent, le système de licence est fonctionnel !" -ForegroundColor Green
Write-Host ""
Write-Host "Appuyez sur une touche pour continuer..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")















