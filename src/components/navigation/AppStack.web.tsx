/**
 * The page stack in the browser, moving like an iPhone: a new page slides over
 * the old one, and going back slides it off to the right while the page below
 * drifts back into place.
 *
 * The movement is plain CSS on `transform`, so the browser runs it on its own
 * compositor and it stays smooth while the next page is still being built.
 */
import React from 'react';
import { createNavigatorFactory } from "expo-router/react-navigation";
import { withLayoutContext } from 'expo-router';
import { DURATION, usePages } from './pages';
import { colors } from '../../theme/colors';
import { elevation } from '../../theme/elevation';

const EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
/** How far the page underneath is pushed to the left. */
const UNDER = '-28%';

if (typeof document !== 'undefined' && document.head) {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes page-in { from { transform: translate3d(100%, 0, 0); } }
    @keyframes page-fade { from { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
      [data-page] { animation: none !important; transition: none !important; }
    }`;
  document.head.appendChild(style);
}

function WebStack(props: any) {
  const { NavigationContent, pages } = usePages(props);

  return (
    <NavigationContent>
      <div style={{ position: 'relative', flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>
        {pages.map(({ key, node, background, sheet, closing, entering, above }) => {
          return (
            <div
              key={key}
              data-page=""
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                background: sheet ? 'transparent' : background,
                transform: `translate3d(${closing && !sheet ? '100%' : above ? UNDER : '0'}, 0, 0)`,
                opacity: closing && sheet ? 0 : 1,
                transition: `transform ${DURATION}ms ${EASE}, opacity 200ms ease`,
                animation: entering
                  ? sheet
                    ? 'page-fade 200ms ease backwards'
                    : `page-in ${DURATION}ms ${EASE} backwards`
                  : undefined,
                ...(sheet ? undefined : (elevation.level2 as React.CSSProperties)),
                visibility: above > 1 ? 'hidden' : 'visible',
                pointerEvents: closing ? 'none' : 'auto',
              }}
            >
              {node}
              <div
                data-page=""
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: colors.textPrimary,
                  opacity: above ? 0.1 : 0,
                  transition: `opacity ${DURATION}ms ${EASE}`,
                  pointerEvents: 'none',
                }}
              />
            </div>
          );
        })}
      </div>
    </NavigationContent>
  );
}

export const Stack = withLayoutContext(createNavigatorFactory(WebStack)().Navigator);

export const pageOptions = (background: string) => ({ background });

/** A screen that draws its own sheet over the page below. */
export const sheetOptions = { presentation: 'transparentModal' as const };
