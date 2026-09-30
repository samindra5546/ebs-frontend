// --- third-party packages ---
import { useEffect, useRef } from 'react';
import { components } from 'react-select';
import { FixedSizeList } from 'react-window';

// ============================================================
// VirtualizedMenuList
// ============================================================
// The single react-select `MenuList` for every virtualising select in the app
// (AccReactSelectInputController, ReactSelectInput - which the common
// FormComponents/ReactSelectInputController wraps - and
// ReactSelectAllInputController). It replaces four hand-copied
// `VirtualizedReactSelectMenu`s that had drifted apart - one of them never
// scrolled to the selected option at all.
//
// Behaviour:
//   - Short lists (<= VIRTUALIZE_ABOVE options) render IN FULL through
//     react-select's own MenuList: every option is in the DOM, so Ctrl+F,
//     screen readers, test tools and react-select's native keyboard scrolling
//     all just work. Virtualising 20 options buys nothing.
//   - Long lists render only the rows in view (react-window).
//   - Opening scrolls to the selected option; arrow keys scroll the list to
//     follow the highlighted one. Both were broken in the old copies.
//
// Per field, pass `virtualize` to the select controller:
//   'auto' (default) - by length, as above
//   false            - always render the full list
//   true             - always virtualise
// react-select keeps unknown props on `selectProps`, which is how it gets here.
// ============================================================

const OPTION_HEIGHT = 35;
const MENU_HEIGHT = 200;
export const VIRTUALIZE_ABOVE = 100;

// Empty (and loading) state. Colour is the themed --text-muted, not Bootstrap's
// `text-light` the old copies used: that is a near-white #f8f9fa, which read as
// 1.05:1 on the white light-mode menu - effectively invisible. --text-muted is
// ~4:1 in light and ~6.6:1 in dark, and is what the Odoo UI already uses for
// muted text.
const EmptyState = () => (
  <div className="p-2 text-center" style={{ color: 'var(--text-muted)' }}>
    <small>No options available</small>
  </div>
);

const VirtualizedMenuList = (props) => {
  const { children, selectProps } = props;
  const listRef = useRef(null);
  // The list's scroll container. Its DOM scrollTop is read directly: it is
  // current the moment react-window scrolls, whereas an onScroll-mirrored copy
  // lags a frame and made a fast burst of ArrowDowns lose the highlight.
  const outerRef = useRef(null);

  // react-select renders NoOptions / Loading as a single element, and options
  // as an array of <Option>s.
  const items = Array.isArray(children) ? children : null;
  const mode = selectProps?.virtualize ?? 'auto';
  // Grouped options render as <Group> elements of varying height; a
  // fixed-row list can't hold those, so they always get the full list.
  const isGrouped = !!items?.some((child) => child?.props?.Heading);
  const shouldVirtualize =
    !!items?.length &&
    !isGrouped &&
    (mode === true || (mode === 'auto' && items.length > VIRTUALIZE_ABOVE));

  // Read the selection and the highlight off react-select's own rendered
  // options rather than re-deriving them from values: react-select already
  // resolved them through getOptionValue, so this is right for any valueKey
  // and for multi-selects. (The old copy in AccReactSelectInputController did
  // `const { value } = getValue()` - getValue() returns an ARRAY, so `value`
  // was always undefined and it never found the selected option.)
  const selectedIndex = items
    ? items.findIndex((child) => child?.props?.isSelected)
    : -1;
  const focusedIndex = items
    ? items.findIndex((child) => child?.props?.isFocused)
    : -1;
  const listHeight = Math.min(
    (items?.length ?? 0) * OPTION_HEIGHT,
    MENU_HEIGHT
  );

  // Keyboard follow. react-select scrolls to the highlighted option through
  // the option's DOM node, which a virtual list never mounts once it is off
  // screen - so ArrowDown used to walk the highlight out of view while the list
  // stayed put, and Enter picked an option the user couldn't see. Scroll only
  // when the highlighted row isn't FULLY visible: hover can only reach visible
  // rows, so it never triggers a jump; a partly-cut bottom row is nudged into
  // view and stays under the cursor.
  useEffect(() => {
    if (!shouldVirtualize || focusedIndex < 0) return undefined;
    const ensureVisible = () => {
      const rowTop = focusedIndex * OPTION_HEIGHT;
      const viewTop = outerRef.current?.scrollTop ?? 0;
      const fullyVisible =
        rowTop >= viewTop && rowTop + OPTION_HEIGHT <= viewTop + listHeight;
      if (!fullyVisible) listRef.current?.scrollToItem(focusedIndex, 'auto');
    };
    ensureVisible();
    // Keys arriving faster than a frame (a held-down arrow can) are batched by
    // react-window, so the check above may run before the previous scroll has
    // landed. Re-check once the frame has painted; each new keypress cancels
    // the pending check, so only the final position is corrected.
    const frame = requestAnimationFrame(ensureVisible);
    return () => cancelAnimationFrame(frame);
  }, [shouldVirtualize, focusedIndex, listHeight]);

  if (!items?.length) return <EmptyState />;

  if (!shouldVirtualize) {
    // Same height cap as the virtual list, and the class that
    // _reset.scss gives its thin scrollbar, so both modes look alike.
    return (
      <components.MenuList
        {...props}
        maxHeight={MENU_HEIGHT}
        className="select__menu__list">
        {children}
      </components.MenuList>
    );
  }

  // Open near the selected option, with a couple of rows of context above it.
  const initialScrollOffset =
    selectedIndex > 0 ? Math.max(0, selectedIndex - 2) * OPTION_HEIGHT : 0;

  // `innerRef` is deliberately NOT attached here. react-select would then also
  // try to scroll to the highlighted option on keyboard moves, from its
  // componentDidUpdate - which runs AFTER the effect above, using an option
  // node that may no longer be mounted - and the two would fight. The effect
  // above is the one owner of scrolling in virtual mode.
  return (
    <FixedSizeList
      ref={listRef}
      outerRef={outerRef}
      className="select__menu__list"
      height={listHeight}
      itemSize={OPTION_HEIGHT}
      itemCount={items.length}
      initialScrollOffset={initialScrollOffset}>
      {({ index, style }) => <div style={style}>{items[index] ?? null}</div>}
    </FixedSizeList>
  );
};

export default VirtualizedMenuList;
