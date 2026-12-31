/** Cancel, extend and the agreement, as the renter sees them (Figma "08 Final"). */
import React, { useState } from 'react';
import { Share } from 'react-native';
import { Select } from '../addItem/ui';
import { rs } from '../market/ui';
import { Info, Labelled, ModalSheet } from './ModalSheet';
import { agreementNumber, clockOf, addDays, dateRange, extensionCost, notesOf, rentalDays, shortDate } from './view';
import { useUpdateRental } from '../../hooks/useRentals';
import { useToast } from '../../providers/ToastProvider';
import { COPY } from '../../constants/copy';
import type { Rental } from '../../types/rental';
import { colors } from '../../theme/colors';

const CANCEL_REASONS = ['Changed plans', 'Found another option', 'Dates no longer work', 'The price is too high'];

export type RenterSheet = { kind: 'cancel' | 'extend' | 'agreement'; rental: Rental };

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const itemOf = (rental: Rental) => `${rental.listing?.gearItem?.name ?? 'Equipment'} (${plural(rental.quantity ?? 1, 'unit')})`;

export function RenterSheets({ open, onClose }: { open: RenterSheet | null; onClose: () => void }) {
  if (!open) return null;
  const Body = { cancel: Cancel, extend: Extend, agreement: Agreement }[open.kind];
  return <Body key={`${open.kind}-${open.rental.id}`} rental={open.rental} onClose={onClose} />;
}

function useSave(rental: Rental, onClose: () => void) {
  const update = useUpdateRental();
  const { showToast } = useToast();
  return (input: Parameters<typeof update.mutate>[0]['input'], said: string) => {
    onClose();
    update.mutate(
      { id: rental.id, input },
      {
        onSuccess: () => showToast(said, 'success'),
        onError: (error) => showToast(error instanceof Error ? error.message : 'Could not update the rental', 'error'),
      },
    );
  };
}

function Cancel({ rental, onClose }: { rental: Rental; onClose: () => void }) {
  const [reason, setReason] = useState(CANCEL_REASONS[0]!);
  const save = useSave(rental, onClose);
  return (
    <ModalSheet
      visible
      onClose={onClose}
      title={COPY.rental.cancelTitle}
      sub={COPY.rental.cancelBody}
      actions={[
        { label: COPY.rental.keepRental, kind: 'outline', onPress: onClose },
        {
          label: COPY.rental.cancelRental,
          kind: 'danger',
          onPress: () => save({ status: 'cancelled', acceptedTermsSnapshot: { ...notesOf(rental), cancelReason: reason } }, 'Rental cancelled'),
        },
      ]}
    >
      <Info rows={[{ label: 'Item', value: itemOf(rental) }, { label: 'Dates', value: dateRange(rental) }]} />
      <Labelled label="Reason">
        <Select label="Reason" value={reason} options={CANCEL_REASONS} onChange={setReason} />
      </Labelled>
    </ModalSheet>
  );
}

function Extend({ rental, onClose }: { rental: Rental; onClose: () => void }) {
  const [days, setDays] = useState(1);
  const save = useSave(rental, onClose);
  const due = rental.dueDate ?? rental.endDate;
  const time = clockOf(rental.returnWindow, 'end');
  const at = (date: string) => `${shortDate(date)}${time ? ` · ${time}` : ''}`;
  const choices = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ n, text: `${at(addDays(due, n))} (+${plural(n, 'day')})` }));

  return (
    <ModalSheet
      visible
      onClose={onClose}
      title="Extend rental"
      sub="Request extra days subject to shop approval."
      actions={[
        { label: 'Cancel', kind: 'outline', onPress: onClose },
        {
          label: 'Request extension',
          kind: 'primary',
          onPress: () => save({ acceptedTermsSnapshot: { ...notesOf(rental), extendDays: days } }, 'Extension requested'),
        },
      ]}
    >
      <Labelled label="New return date">
        <Select
          label="New return date"
          trailing="calendar"
          value={choices[days - 1]!.text}
          options={choices.map((c) => c.text)}
          onChange={(text) => setDays(choices.find((c) => c.text === text)!.n)}
        />
      </Labelled>
      <Info
        rows={[
          { label: 'Current return', value: at(due) },
          { label: `Additional rent (${plural(days, 'day')} × ${rental.quantity ?? 1})`, value: `+${rs(extensionCost(rental, days))}`, color: colors.accent },
        ]}
        total={{ label: COPY.listing.refundableDeposit, value: `${rs(rental.depositHold)} (kept until return)` }}
      />
    </ModalSheet>
  );
}

function Agreement({ rental, onClose }: { rental: Rental; onClose: () => void }) {
  const { showToast } = useToast();
  const number = agreementNumber(rental);
  const cap = rental.listing?.damageFeeFixed ?? 0;
  const rows = [
    { label: 'Item', value: itemOf(rental) },
    { label: 'Period', value: `${dateRange(rental)} (${plural(rentalDays(rental), 'day')})` },
    { label: 'Rent total', value: rs(rental.rentalCharge + rental.fees) },
    { label: COPY.listing.damageFeeIfDamaged, value: rs(cap) },
  ];
  const total = { label: COPY.listing.refundableDeposit, value: rs(rental.depositHold) };

  const save = () => {
    const message = [`Rent IT rental agreement ${number}`, ...[...rows, total].map((r) => `${r.label}: ${r.value}`)].join('\n');
    Share.share({ message }).catch(() => showToast(COPY.rental.agreementShareError, 'error'));
  };

  return (
    <ModalSheet
      visible
      onClose={onClose}
      title={COPY.rental.agreementTitle}
      sub={`Agreement ${number}. Settle payment in cash or bank transfer.`}
      actions={[
        { label: 'Close', kind: 'outline', onPress: onClose },
        { label: 'Save copy', kind: 'primary', onPress: save },
      ]}
    >
      <Info rows={rows} total={total} />
    </ModalSheet>
  );
}
