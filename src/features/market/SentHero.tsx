/** The "request sent" celebration, exported from the Figma screen. */
import React from 'react';
import { SvgXml } from 'react-native-svg';
import { z } from '../../theme/scale';
import { colors } from '../../theme/colors';

const HERO = `<svg width="160" height="96" viewBox="0 0 160 96" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="80" cy="48" r="45.25" stroke-width="1.5" stroke={colors.success} stroke-opacity="0.16"/><circle cx="80" cy="48" r="37" fill={colors.successSubtle}/><rect x="52" y="20" width="56" height="56" rx="28" fill={colors.success}/><path d="M72.5 48.5L77.5 53.5L87.5 42.5" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" stroke="white"/><path d="M25.5 18L26.9001 22.0999L31 23.5L26.9001 24.9001L25.5 29L24.0999 24.9001L20 23.5L24.0999 22.0999L25.5 18Z" fill={colors.accent}/><path d="M134 16L135.273 19.7272L139 21L135.273 22.2728L134 26L132.727 22.2728L129 21L132.727 19.7272L134 16Z" fill={colors.success}/><circle cx="17" cy="61" r="3" fill={colors.success}/><circle cx="141.5" cy="63.5" r="3.5" fill={colors.accent}/><circle cx="32.5" cy="78.5" r="2.5" fill={colors.accentSubtle}/><circle cx="127.5" cy="80.5" r="2.5" fill={colors.successSubtle}/></svg>`;

export function SentHero() {
  return <SvgXml xml={HERO} width={z(160)} height={z(96)} />;
}
