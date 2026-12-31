/** Which pages the stack has to draw, including ones still sliding away. */
import React, { useEffect, useReducer, useRef } from 'react';
import { StackRouter, useNavigationBuilder } from "expo-router/react-navigation";

export const DURATION = 380;

export type PageOptions = { presentation?: 'transparentModal'; background?: string };
type Page = { node: React.ReactNode; options: PageOptions };

export function usePages({ children, screenOptions, screenLayout, initialRouteName }: any) {
  const { state, descriptors, navigation, NavigationContent } = useNavigationBuilder(StackRouter, {
    children,
    screenOptions,
    screenLayout,
    initialRouteName,
  });

  const live = state.routes.map((route) => route.key);
  const pages = useRef(new Map<string, Page>());
  const before = useRef(live);
  const first = useRef(new Set(live));
  const [, redraw] = useReducer((n: number) => n + 1, 0);

  // A page that replaces another has nothing to reveal, so the old one just goes.
  const replaced = live.some((key) => !before.current.includes(key));
  for (const key of [...pages.current.keys()]) {
    if (replaced && !live.includes(key)) pages.current.delete(key);
  }
  for (const route of state.routes) {
    const descriptor = descriptors[route.key]!;
    pages.current.set(route.key, { node: descriptor.render(), options: descriptor.options as PageOptions });
  }
  const leaving = [...pages.current.keys()].filter((key) => !live.includes(key));

  // Pages that were closed stay drawn until they have slid away.
  const gone = leaving.join(' ');
  useEffect(() => {
    before.current = live;
    if (!gone) return;
    const timer = setTimeout(() => {
      for (const key of gone.split(' ')) pages.current.delete(key);
      redraw();
    }, DURATION);
    return () => clearTimeout(timer);
  });

  const solid = (key: string) => pages.current.get(key)?.options.presentation !== 'transparentModal';

  return {
    NavigationContent,
    navigation,
    pages: [...live, ...leaving].map((key) => {
      const { node, options } = pages.current.get(key)!;
      const closing = !live.includes(key);
      return {
        key,
        node,
        background: options.background,
        sheet: options.presentation === 'transparentModal',
        closing,
        entering: !first.current.has(key),
        /** How many full pages lie on top of this one. */
        above: closing ? 0 : live.slice(live.indexOf(key) + 1).filter(solid).length,
        top: key === live[live.length - 1],
      };
    }),
  };
}
