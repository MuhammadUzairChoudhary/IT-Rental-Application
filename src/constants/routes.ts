export const ROUTES = {
  // Auth routes
  AUTH: {
    INDEX: '/(auth)',
    SIGN_IN: '/(auth)/sign-in',
    REGISTER: '/(auth)/register',
    VERIFY: '/(auth)/verify',
  },

  // Tab routes
  TABS: {
    INDEX: '/(tabs)',
    DISCOVER: '/(tabs)/discover',
    RENTALS: '/(tabs)/rentals',
    INBOX: '/(tabs)/inbox',
    LISTINGS: '/(tabs)/listings',
  },

  // Account and help
  SETTINGS: {
    EDIT_PROFILE: '/settings/edit-profile',
    SAVED: '/settings/saved',
    PAYMENTS: '/settings/payments',
    NOTIFICATIONS: '/settings/notifications',
    LANGUAGE: '/settings/language',
    HELP: '/settings/help',
    DEPOSITS_GUIDE: '/settings/deposits-guide',
    DAMAGE: '/settings/damage',
    RENT_TO_OWN: '/settings/rent-to-own',
    TERMS: '/settings/terms',
    REPORT: '/settings/report',
  },

  // Detail routes
  PROFILE: (id: string) => `/profile/${id}` as const,
  LISTING: (id: string) => `/listing/${id}` as const,
  RENTAL: (id: string) => `/rental/${id}` as const,
  PICKUP_CODE: (rentalId: string) => `/rental/pickup-code/${rentalId}` as const,
  ISSUE: (id: string) => `/issue/${id}` as const,
  CHAT: (rentalId: string) => `/chat/${rentalId}` as const,

  // Owner routes
  OWNER: {
    INDEX: '/owner',
    LISTINGS: '/(tabs)/listings',
    REQUESTS: '/owner/requests',
    SHOP: '/owner/shop',
    NEW_LISTING: '/owner/listing/new',
    EDIT_LISTING: (id: string) => `/owner/listing/${id}` as const,
  },
} as const;

export const TAB_ICONS = {
  discover: 'compass-outline' as const,
  discoverFocused: 'compass' as const,
  rentals: 'briefcase-outline' as const,
  rentalsFocused: 'briefcase' as const,
  inbox: 'chatbubble-outline' as const,
  inboxFocused: 'chatbubble' as const,
  account: 'person-outline' as const,
  accountFocused: 'person' as const,
} as const;
