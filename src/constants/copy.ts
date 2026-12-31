/**
 * Centralized user-facing copy organized by feature.
 * Plain, warm, sentence-case wording with consistent vocabulary and template
 * placeholders for future localization.
 */

export const COPY = {
  common: {
    back: 'Back',
    cancel: 'Cancel',
    close: 'Close',
    done: 'Done',
    next: 'Next',
    retry: 'Retry',
    tryAgain: 'Try again',
    clearSearch: 'Clear search',
    clearFilters: 'Clear filters',
    browseItems: 'Browse items',
    browseCategories: 'Browse categories',
    signIn: 'Sign in',
    logOut: 'Log out',
    messageShop: 'Message shop',
    directions: 'Shop directions',
    somethingWentWrong: "Something went wrong. Tap Try again to reload.",
    offlineTitle: "You're offline",
    offlineMessage: 'Connect to Wi-Fi or mobile data, then tap Retry.',
    loadErrorTitle: "Couldn't load items",
    loadErrorMessage: 'Check your connection and try again.',
  },

  auth: {
    verifyEmail: 'Verify email',
    verifyCode: 'Verify the code we sent you',
    phonePrompt: 'Enter your phone number',
    phoneHelper: 'We use your phone number to send your sign-in code and rental updates.',
    codeHelper: (phone: string) => `Enter the 6-digit code we sent to ${phone}.`,
    signInToRent: 'Sign in to rent or list items.',
  },

  search: {
    placeholder: 'Search laptops, projectors…',
    noResultsTitle: 'No items match your filters.',
    noResultsDescription: 'Try another word or clear your filters.',
  },

  listing: {
    rentLabel: 'Rent',
    buyLabel: 'Buy',
    rentOnly: 'Rent only',
    rentCredit: 'Rent credit',
    rentCreditApplies: 'Rent credit applies',
    requestToRent: 'Request to rent',
    requestToBuy: 'Request to buy',
    editItem: 'Edit item',
    notAvailable: 'Not available',
    dueAtPickup: 'Due at pickup',
    refundableDeposit: 'Refundable deposit',
    damageFeeIfDamaged: 'Damage fee (if damaged)',
    verifiedAtShop: 'Verified at shop',
    conditionLabel: 'Condition',
  },

  rental: {
    emptyActiveTitle: 'No active rentals yet.',
    emptyActiveDesc: 'Confirmed rentals and return dates appear here.',
    emptyRequestsTitle: 'No open requests.',
    emptyRequestsDesc: 'Requests waiting for a shop to reply appear here.',
    emptyPastTitle: 'No past rentals yet.',
    emptyPastDesc: 'Finished, cancelled, and bought items appear here.',
    requestSentTitle: 'Request sent!',
    requestSentBody: 'The shop will review your dates and reply soon.',
    cancelTitle: 'Cancel this rental?',
    cancelBody: 'Your refundable deposit will not be charged.',
    keepRental: 'Keep rental',
    cancelRental: 'Cancel rental',
    agreementTitle: 'Rental agreement',
    agreementShareError: "Couldn't share the agreement. Try again.",
    pickupCodeTitle: 'Pickup code',
    pickupCodeHint: 'Show at counter with your CNIC',
    buyInstead: 'Buy instead',
    conditionCheck: 'Condition check',
  },

  owner: {
    myItemsTitle: 'Your items',
    makeVisible: 'Make it visible',
    saveForLater: 'Save for later',
    confirmPickup: 'Confirm pickup',
    cnicTitle: 'Copy of CNIC collected',
    cnicNote: 'Check the original ID and keep a copy so you know who is renting.',
    depositCollected: 'Refundable deposit collected',
    rentCollected: 'Rent collected',
    dueAtPickup: 'Due at pickup',
    emptyRequests: 'When someone asks to rent your item, it appears here.',
    emptyActive: 'Accepted and ongoing rentals appear here.',
    emptyPast: 'Finished, declined, and cancelled rentals appear here.',
  },

  addItem: {
    whatAreYouListing: 'What are you listing?',
    photosHint: 'Add at least 2 photos so renters can see the item condition.',
    publishedTitle: 'Your item is visible!',
    publishedBody: (area: string) => `Renters in ${area} can now find and request it.`,
    draftSavedToast: 'Saved on your device. Open Add item anytime to finish.',
    requestNewItem: 'Request a new item',
  },

  inbox: {
    emptyTitle: 'No messages yet.',
    emptyDesc: 'When you request an item or a shop replies, chats appear here.',
    emptyLenders: 'No messages from shops yet.',
    emptyRenters: 'No messages from renters yet.',
    emptySearchTitle: 'No matching chats.',
    emptySearchDesc: 'Try a different shop or item name.',
  },

  specs: {
    plainLabels: {
      ram: 'RAM (memory)',
      storage: 'Storage (SSD/HDD)',
      cpu: 'Processor (CPU)',
      gpu: 'Graphics card (GPU)',
    },
    tips: {
      batteryHealth: 'How much charge the battery still holds compared to new.',
      refreshRate: 'How smoothly the screen updates motion (higher Hz feels smoother).',
      brightness: 'How bright the projector shines (higher lumens work better in lit rooms).',
    } as Record<string, string>,
  },

  listingStates: {
    available: 'Available',
    rented: 'Rented',
    draft: 'Saved, not visible yet',
    unlisted: 'Hidden',
  },

  rentalStatuses: {
    request_sent: 'Waiting for the shop to reply',
    counter_offer: 'Shop sent a new price',
    confirmed: 'Confirmed · Ready for pickup',
    picked_up: 'Picked up',
    active: 'Currently rented',
    overdue: 'Overdue · Please return',
    returned: 'Returned · Checking condition',
    checked: 'Condition checked',
    completed: 'Completed · Deposit returned',
    declined: 'Declined by shop',
    cancelled: 'Cancelled',
    converted_to_purchase: 'Bought with rent credit',
  },

  notifications: {
    format: (item: string, status: string, nextStep: string) =>
      `${item}: ${status}. ${nextStep}`.slice(0, 90),
  },
} as const;
