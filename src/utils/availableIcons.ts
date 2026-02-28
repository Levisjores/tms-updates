/**
 * Liste des icônes disponibles dans Heroicons v24 outline
 * Pour éviter les erreurs d'importation
 */

export const availableIcons = {
  // Navigation et interface
  'HomeIcon': 'Accueil',
  'UserIcon': 'Utilisateur',
  'UsersIcon': 'Utilisateurs',
  'UserGroupIcon': 'Groupe d\'utilisateurs',
  'CogIcon': 'Paramètres',
  'MenuIcon': 'Menu',
  'Bars3Icon': 'Menu hamburger',
  'XMarkIcon': 'Fermer',
  'PlusIcon': 'Ajouter',
  'MinusIcon': 'Retirer',
  'CheckIcon': 'Valider',
  'ExclamationTriangleIcon': 'Attention',
  
  // Transport et véhicules
  'TruckIcon': 'Camion/Véhicule',
  'CarIcon': 'Voiture',
  'MapPinIcon': 'Localisation/Destination',
  'GlobeAltIcon': 'Monde',
  
  // Calendrier et temps
  'CalendarDaysIcon': 'Calendrier',
  'ClockIcon': 'Horloge',
  'CalendarIcon': 'Date',
  
  // Documents et tickets
  'TicketIcon': 'Ticket',
  'DocumentTextIcon': 'Document',
  'ClipboardDocumentListIcon': 'Liste',
  'DocumentIcon': 'Document',
  
  // Argent et commerce
  'CurrencyDollarIcon': 'Argent',
  'CreditCardIcon': 'Carte de crédit',
  'BanknotesIcon': 'Billets',
  
  // Communication
  'PhoneIcon': 'Téléphone',
  'EnvelopeIcon': 'Email',
  'ChatBubbleLeftRightIcon': 'Message',
  
  // Actions
  'PencilIcon': 'Modifier',
  'TrashIcon': 'Supprimer',
  'EyeIcon': 'Voir',
  'ArrowPathIcon': 'Actualiser',
  'ArrowRightIcon': 'Flèche droite',
  'ArrowLeftIcon': 'Flèche gauche',
  'ChevronUpIcon': 'Flèche haut',
  'ChevronDownIcon': 'Flèche bas',
  'ChevronUpDownIcon': 'Tri',
  
  // Statuts et états
  'CheckCircleIcon': 'Succès',
  'XCircleIcon': 'Erreur',
  'ExclamationCircleIcon': 'Attention',
  'InformationCircleIcon': 'Information',
  
  // Objets et cadeaux
  'GiftIcon': 'Cadeau',
  'CubeIcon': 'Cube/Manutention',
  'BoxIcon': 'Boîte',
  
  // Recherche et filtres
  'MagnifyingGlassIcon': 'Recherche',
  'FunnelIcon': 'Filtre',
  'AdjustmentsHorizontalIcon': 'Paramètres',
  
  // Sécurité
  'LockClosedIcon': 'Verrouillé',
  'LockOpenIcon': 'Déverrouillé',
  'ShieldCheckIcon': 'Sécurisé',
  
  // Statistiques
  'ChartBarIcon': 'Graphique en barres',
  'ChartPieIcon': 'Graphique en secteurs',
  'PresentationChartLineIcon': 'Graphique linéaire'
};

/**
 * Vérifier si une icône est disponible
 */
export const isIconAvailable = (iconName: string): boolean => {
  return iconName in availableIcons;
};

/**
 * Obtenir la description d'une icône
 */
export const getIconDescription = (iconName: string): string => {
  return availableIcons[iconName as keyof typeof availableIcons] || 'Icône inconnue';
};

/**
 * Liste des icônes recommandées pour différents contextes
 */
export const recommendedIcons = {
  // Transport
  transport: ['TruckIcon', 'CarIcon', 'MapPinIcon'],
  
  // Utilisateurs
  users: ['UserIcon', 'UsersIcon', 'UserGroupIcon'],
  
  // Navigation
  navigation: ['HomeIcon', 'MenuIcon', 'Bars3Icon'],
  
  // Actions
  actions: ['PencilIcon', 'TrashIcon', 'EyeIcon', 'PlusIcon'],
  
  // Documents
  documents: ['DocumentIcon', 'TicketIcon', 'ClipboardDocumentListIcon'],
  
  // Temps
  time: ['CalendarDaysIcon', 'ClockIcon', 'CalendarIcon'],
  
  // Statuts
  status: ['CheckCircleIcon', 'XCircleIcon', 'ExclamationCircleIcon']
};

// Export global pour accès depuis la console
if (typeof window !== 'undefined') {
  (window as any).availableIcons = {
    availableIcons,
    isIconAvailable,
    getIconDescription,
    recommendedIcons
  };
}

