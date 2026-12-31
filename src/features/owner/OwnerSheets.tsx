/** What the shop confirms in a sheet: handover, decline, return, damage and deposit (Figma "08 Final"). */
import React, { useState } from 'react';
import { Image, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Tap as Pressable } from '../../components/motion';
import { Select } from '../addItem/ui';
import { Icon } from '../market/Icon';
import { rs } from '../market/ui';
import { MoneyBreakdown } from '../../components/ui/MoneyBreakdown';
import { COPY } from '../../constants/copy';
import { font, ob } from '../onboarding/ui';
import { Checks, Info, Labelled, ModalSheet, Switch } from '../rentals/ModalSheet';
import { clockOf, daysBetween, daysLate, notesOf, pickupCode, shortDate, toDate } from '../rentals/view';
import { ownerMoney } from './stages';
import { useToast } from '../../providers/ToastProvider';
import { createStyles, z } from '../../theme/scale';
import type { Rental } from '../../types/rental';
import { colors } from '../../theme/colors';

const ink = colors.textPrimary;
const slate = colors.textSecondary;
const line = colors.divider;

const DECLINE_REASONS = ['The rate is too low.', 'Already booked for those dates', 'Item needs repair', 'Dates do not work for us', 'Could not verify the renter'];
const DAMAGE_TYPES = ['Minor screen scuff', 'Cracked screen', 'Body dent or scratch', 'Broken port or hinge', 'Missing accessory or charger', 'Does not power on', 'Other damage'];
const METHODS = ['Cash returned at counter', 'Bank transfer'];

interface Props {
  visible: boolean;
  rental: Rental;
  onClose: () => void;
}

export function PickupCodeSheet({ visible, rental, onClose, onConfirm }: Props & { onConfirm: () => void }) {
  const { showToast } = useToast();
  const [code, setCode] = useState('');
  const [done, setDone] = useState<string[]>([]);
  const money = ownerMoney(rental);

  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title="Enter pickup code"
      actions={[
        { label: COPY.common.cancel, kind: 'outline', onPress: onClose },
        {
          label: COPY.owner.confirmPickup,
          kind: 'primary',
          onPress: () => {
            if (code !== pickupCode(rental)) return showToast('That code does not match', 'error');
            if (done.length < 3) return showToast('Collect the copy of CNIC, deposit, and rent first', 'info');
            onConfirm();
          },
        },
      ]}
    >
      <View>
        <View style={s.digits}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={s.digit}>
              <Text style={s.digitText}>{code[i] ?? ''}</Text>
            </View>
          ))}
        </View>
        {/* The boxes show what is typed into this field, which lies over them. */}
        <TextInput
          value={code}
          onChangeText={(text) => setCode(text.replace(/\D/g, '').slice(0, 4))}
          keyboardType="number-pad"
          accessibilityLabel="Pickup code"
          caretHidden
          style={s.hidden}
        />
      </View>
      <MoneyBreakdown
        rentLabel="Rent total"
        rentTotal={money.rent}
        depositAmount={money.deposit}
        damageFee={rental.listing?.damageFeeFixed ?? 0}
        totalLabel={COPY.owner.dueAtPickup}
        totalDue={money.rent + money.deposit}
      />
      <Checks
        items={[
          { key: 'cnic', title: COPY.owner.cnicTitle, note: COPY.owner.cnicNote },
          { key: 'deposit', title: COPY.owner.depositCollected, note: `${rs(money.deposit)} · Cash at counter` },
          { key: 'rent', title: COPY.owner.rentCollected, note: `${rs(money.rent)} · Cash or bank transfer` },
        ]}
        done={done}
        onToggle={(key) => setDone((list) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]))}
      />
    </ModalSheet>
  );
}

export function DeclineSheet({ visible, onClose, onDecline }: Omit<Props, 'rental'> & { onDecline: (reason: string) => void }) {
  const [reason, setReason] = useState(DECLINE_REASONS[0]!);
  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title="Decline request?"
      actions={[
        { label: 'Back', kind: 'outline', onPress: onClose },
        { label: 'Decline request', kind: 'danger', onPress: () => onDecline(reason) },
      ]}
    >
      <Labelled label="Reason">
        <Select label="Reason" value={reason} options={DECLINE_REASONS} onChange={setReason} />
      </Labelled>
    </ModalSheet>
  );
}

export function ReturnSheet({ visible, rental, onClose, onReport, onConfirm }: Props & { onReport: () => void; onConfirm: () => void }) {
  const { showToast } = useToast();
  const [complete, setComplete] = useState(true);
  const [undamaged, setUndamaged] = useState(true);
  const now = new Date();
  const units = rental.quantity ?? 1;
  const late = daysLate(rental, now);
  const early = daysBetween(now, toDate(rental.dueDate ?? rental.endDate));
  const when = late ? `${late} day${late === 1 ? '' : 's'} late` : early > 0 ? `${early} day${early === 1 ? '' : 's'} early` : 'On time';
  const clock = clockOf(`${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`, 'start');

  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title="Confirm item return"
      sub="Verify all units and accessories before completing inspection."
      actions={[
        { label: 'Report damage', kind: 'outline', onPress: onReport },
        {
          label: 'Confirm return',
          kind: 'primary',
          onPress: () => {
            if (!complete || !undamaged) return showToast('Use Report damage for what is missing or damaged', 'info');
            onConfirm();
          },
        },
      ]}
    >
      <Info
        rows={[
          { label: 'Return time', value: `${shortDate(now.toISOString())} · ${clock} (${when})` },
          { label: 'Units returned', value: `${units} of ${units} unit${units === 1 ? '' : 's'}` },
        ]}
      />
      <Switch label="All accessories & charger included" on={complete} onToggle={() => setComplete((v) => !v)} />
      <Switch label="No new damage found" on={undamaged} onToggle={() => setUndamaged((v) => !v)} />
    </ModalSheet>
  );
}

export function DamageSheet({ visible, rental, onClose, onLog }: Props & { onLog: (damage: { fee: number; note: string; photos: string[] }) => void }) {
  const { showToast } = useToast();
  // The most that can be kept: the agreed damage cap, else the deposit held.
  const cap = Math.round((rental.listing?.damageFeeFixed || rental.depositHold) / 100);
  const [type, setType] = useState(DAMAGE_TYPES[0]!);
  const [amount, setAmount] = useState('');
  const [photos, setPhotos] = useState<string[]>(() => notesOf(rental).damagePhotos ?? []);

  const addPhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
      if (!result.canceled) setPhotos((now) => [...now, ...result.assets.map((a) => a.uri)].slice(0, 4));
    } catch {
      showToast('Could not open your photos', 'error');
    }
  };

  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title="Report damage"
      actions={[
        { label: 'Cancel', kind: 'outline', onPress: onClose },
        {
          label: 'Log damage fee',
          kind: 'primary',
          onPress: () => {
            if (!Number(amount)) return showToast('Enter the amount to deduct', 'info');
            onLog({ fee: Number(amount) * 100, note: type, photos });
          },
        },
      ]}
    >
      <Labelled label="Damage type">
        <Select label="Damage type" value={type} options={DAMAGE_TYPES} onChange={setType} />
      </Labelled>
      <Labelled label="Deduction amount">
        <View style={s.money}>
          <Text style={s.moneyText}>Rs.</Text>
          <TextInput
            value={amount ? Number(amount).toLocaleString('en-US') : ''}
            onChangeText={(text) => setAmount(String(Math.min(cap, Number(text.replace(/\D/g, '')) || 0) || ''))}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor={ob.placeholder}
            accessibilityLabel="Deduction amount"
            style={[s.moneyText, s.moneyInput]}
          />
          <Text style={s.max}>{`Max ${rs(cap * 100)}`}</Text>
        </View>
      </Labelled>
      {photos.length ? (
        <View style={{ flexDirection: 'row', gap: z(8) }}>
          {photos.map((uri, i) => (
            <Pressable key={uri} style={s.photo} onPress={() => setPhotos((now) => now.filter((_, at) => at !== i))} accessibilityRole="button" accessibilityLabel={`Remove damage photo ${i + 1}`}>
              <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            </Pressable>
          ))}
        </View>
      ) : null}
      <Pressable style={s.add} onPress={addPhoto} accessibilityRole="button" accessibilityLabel="Add damage photo">
        <Icon name="plus" box={16} color={ink} />
        <Text style={s.addText}>Add damage photo</Text>
      </Pressable>
    </ModalSheet>
  );
}

export function ReleaseSheet({ visible, rental, onClose, onRelease }: Props & { onRelease: (method: string) => void }) {
  const [method, setMethod] = useState(METHODS[0]!);
  const money = ownerMoney(rental);
  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title="Release deposit"
      actions={[
        { label: 'Cancel', kind: 'outline', onPress: onClose },
        { label: 'Confirm release', kind: 'primary', onPress: () => onRelease(method) },
      ]}
    >
      <Info
        rows={[
          { label: 'Deposit held', value: rs(money.deposit) },
          ...(money.late ? [{ label: 'Late fee', value: rs(money.late) }] : []),
          { label: 'Damage deduction', value: rs(money.damage) },
        ]}
        total={{ label: 'Deposit to return', value: rs(money.refund), color: colors.success }}
      />
      <Labelled label="Settlement method">
        <Select label="Settlement method" value={method} options={METHODS} onChange={setMethod} />
      </Labelled>
    </ModalSheet>
  );
}

const s = createStyles({
  digits: { flexDirection: 'row', gap: 10 },
  digit: { flex: 1, height: 52, borderRadius: 14, borderWidth: 1, borderColor: line, backgroundColor: colors.surfaceSunken, alignItems: 'center', justifyContent: 'center' },
  digitText: { fontFamily: font.bold, fontSize: 20, color: ink },
  hidden: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, opacity: 0.011 },
  money: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 46, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: line, backgroundColor: colors.surface },
  moneyText: { fontFamily: font.regular, fontSize: 14, color: ink },
  moneyInput: { flex: 1, minWidth: 0, padding: 0, ...({ outlineStyle: 'none' } as object) },
  max: { fontFamily: font.regular, fontSize: 12, color: slate },
  photo: { width: 56, height: 56, borderRadius: 12, overflow: 'hidden' },
  add: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 42, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: line },
  addText: { fontFamily: font.medium, fontSize: 13, color: colors.accent },
});
