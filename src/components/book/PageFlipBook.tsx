'use client';

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import { PageFlip, type FlipSetting } from 'page-flip';
import { isPointInPageFlipZone } from '@/src/lib/book-navigation';

export interface PageFlipHandle {
  pageFlip: () => PageFlip | undefined;
}

interface PageFlipBookProps {
  width: number;
  height: number;
  size?: 'fixed' | 'stretch';
  minWidth?: number;
  maxWidth?: number;
  minHeight?: number;
  maxHeight?: number;
  showCover?: boolean;
  usePortrait?: boolean;
  flippingTime?: number;
  maxShadowOpacity?: number;
  mobileScrollSupport?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onFlip?: (event: { data: number }) => void;
  children: React.ReactNode;
}

const PageFlipBook = forwardRef<PageFlipHandle, PageFlipBookProps>(
  function PageFlipBook(
    {
      width,
      height,
      size = 'stretch',
      minWidth = 240,
      maxWidth = 1160,
      minHeight = 317,
      maxHeight = 840,
      showCover = false,
      usePortrait = false,
      flippingTime = 850,
      maxShadowOpacity = 0.45,
      mobileScrollSupport = false,
      className = '',
      style,
      onFlip,
      children,
    },
    ref,
  ) {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const pagesContainerRef = useRef<HTMLDivElement | null>(null);
    const flipRef = useRef<PageFlip | undefined>(undefined);
    const onFlipRef = useRef(onFlip);

    useEffect(() => {
      onFlipRef.current = onFlip;
    }, [onFlip]);

    useImperativeHandle(ref, () => ({
      pageFlip: () => flipRef.current,
    }));

    useEffect(() => {
      const host = hostRef.current;
      const pagesContainer = pagesContainerRef.current;
      if (!host || !pagesContainer) return;

      const pageElements = Array.from(pagesContainer.children).filter(
        (el): el is HTMLElement => el instanceof HTMLElement,
      );
      if (pageElements.length === 0) return;

      const settings: Partial<FlipSetting> = {
        width,
        height,
        size: size as FlipSetting['size'],
        minWidth,
        maxWidth,
        minHeight,
        maxHeight,
        showCover,
        usePortrait,
        flippingTime,
        maxShadowOpacity,
        mobileScrollSupport,
        drawShadow: true,
        autoSize: true,
        useMouseEvents: true,
        showPageCorners: true,
        clickEventForward: true,
      };

      const stage = document.createElement('div');
      stage.style.width = '100%';
      stage.style.height = '100%';
      host.appendChild(stage);

      const blockInteractiveFlip = (ev: Event) => {
        const target = ev.target as HTMLElement | null;
        if (!target) return;

        // Always allow native interaction on buttons, links, inputs, and media
        if (target.closest('button, a, input, textarea, video, iframe')) {
          ev.stopPropagation();
          return;
        }

        // Only pass pointer presses in the outer parchment edges/corners to PageFlip;
        // everywhere else inside the page, stop propagation so PageFlip does not
        // call preventDefault() and users can freely select and copy text.
        const rect = stage.getBoundingClientRect();
        let clientX: number | null = null;
        let clientY: number | null = null;
        if (ev instanceof MouseEvent) {
          clientX = ev.clientX;
          clientY = ev.clientY;
        } else if ('touches' in ev) {
          const touchEvent = ev as TouchEvent;
          if (touchEvent.touches.length > 0) {
            clientX = touchEvent.touches[0].clientX;
            clientY = touchEvent.touches[0].clientY;
          }
        }

        if (clientX !== null && clientY !== null) {
          const inFlipZone = isPointInPageFlipZone(
            clientX - rect.left,
            clientY - rect.top,
            rect.width,
            rect.height,
          );
          if (!inFlipZone) {
            ev.stopPropagation();
          }
        }
      };
      stage.addEventListener('mousedown', blockInteractiveFlip, true);
      stage.addEventListener('touchstart', blockInteractiveFlip, true);

      const instance = new PageFlip(stage, settings);
      flipRef.current = instance;
      instance.loadFromHTML(pageElements);
      instance.on('flip', (e) => {
        onFlipRef.current?.({ data: Number(e.data) });
      });

      return () => {
        stage.removeEventListener('mousedown', blockInteractiveFlip, true);
        stage.removeEventListener('touchstart', blockInteractiveFlip, true);
        try {
          instance.off('flip');
          // Return elements cleanly before destroy removes stage/wrapper nodes
          for (const el of pageElements) {
            el.style.cssText = '';
            el.classList.remove('--left', '--right', '--simple', 'stf__item');
            pagesContainer.appendChild(el);
          }
          instance.destroy();
          if (stage.parentNode === host) {
            host.removeChild(stage);
          }
        } catch {
          // Ignore teardown errors on rapid unmount
        }
        flipRef.current = undefined;
      };
    }, [
      width,
      height,
      size,
      minWidth,
      maxWidth,
      minHeight,
      maxHeight,
      showCover,
      usePortrait,
      flippingTime,
      maxShadowOpacity,
      mobileScrollSupport,
    ]);

    return (
      <div ref={hostRef} className={`h-full w-full ${className}`} style={style}>
        <div ref={pagesContainerRef} className="hidden">
          {children}
        </div>
      </div>
    );
  },
);

export default PageFlipBook;
