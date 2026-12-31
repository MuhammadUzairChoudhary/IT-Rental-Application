/**
 * The rules that can stop a rental request: the renter having an item out, the
 * owner renting themselves, an unavailable listing, the stock count and past
 * dates. Off while the app is being tested; set `enforce` to true to bring them back.
 */
export const rentalRules = { enforce: false };
