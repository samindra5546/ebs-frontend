import React, {
  useMemo,
  useState,
  useRef,
  useEffect,
  forwardRef,
  useImperativeHandle
} from 'react';
// import { Controller } from 'react-hook-form';
import useGET from '../../hooks/use-get.hook';
import { useVirtualizer } from '@tanstack/react-virtual';
import { FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { AiOutlineClose } from 'react-icons/ai';
import useClickOutside from '../../hooks/useClickOutside';
import debounce from 'lodash/debounce';
import { BeatLoader } from 'react-spinners';

export const AccCustomMultiselectController = forwardRef(
  (
    {
      // name,
      // control,
      onChangeCustom,
      asyncUrl = null,
      preselectedIds = [],
      isAllPreselected = false,
      propOptions = [],
      dataLabel = 'name',
      dataValue = 'id',
      isLoading = false,
      showDisabledCount = false
    },
    ref
  ) => {
    const { data: { data: apiOptions = [] } = {}, isLoading: optionsLoading } =
      useGET(asyncUrl, null, propOptions ? false : !!asyncUrl);

    const options = propOptions ? propOptions : apiOptions;

    const optionsRef = useRef(null);
    const parentRef = useRef(null);

    const [selectedItems, setSelectedItems] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);

    const filteredOptions = useMemo(() => {
      if (!searchQuery) return options;
      return options.filter((item) =>
        item[dataLabel]?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }, [options, searchQuery]);

    const disabledOptions = useMemo(
      () => filteredOptions.filter((opt) => opt.isDisabled),
      [filteredOptions]
    );

    const rowVirtualizer = useVirtualizer({
      count: filteredOptions?.length ?? 0,
      getScrollElement: () => parentRef.current,
      estimateSize: () => 35,
      overscan: 10
    });

    const isItemDisabled = (item) => !!item?.isDisabled;

    const isItemSelected = (item) =>
      selectedItems.some((i) => i[dataValue] === item[dataValue]);

    const toggleItem = (item) => {
      if (isItemDisabled(item)) return;

      let newSelected;
      if (isItemSelected(item)) {
        newSelected = selectedItems.filter(
          (i) => i[dataValue] !== item[dataValue]
        );
      } else {
        newSelected = [...selectedItems, item];
      }
      setSelectedItems(newSelected);
      onChangeCustom?.(newSelected);
    };

    const handleSelectAll = (e) => {
      const isChecked = e.target.checked;

      const selectableOptions = filteredOptions?.filter(
        (item) => !isItemDisabled(item)
      );

      if (isChecked) {
        setSelectedItems(selectableOptions);
        onChangeCustom?.(selectableOptions);
      } else {
        setSelectedItems([]);
        onChangeCustom?.([]);
      }
    };

    const disabledCount = showDisabledCount
      ? `(disabled: ${disabledOptions?.length})`
      : '';
    const displayLabel =
      selectedItems.length === 0
        ? ''
        : selectedItems.length === options.length
          ? 'All are selected'
          : `${selectedItems.length} selected out of ${options.length} ${disabledCount}`;

    useClickOutside(optionsRef, () => setIsOpen(false));

    const debouncedSearch = useMemo(
      () =>
        debounce((value) => {
          setSearchQuery(value);
        }, 500),
      []
    );

    useImperativeHandle(ref, () => ({
      clearAll
    }));

    const clearAll = () => {
      setSelectedItems([]);
      setInputValue('');
      setSearchQuery('');
      setIsOpen(false);
      onChangeCustom?.([]);
    };

    useEffect(() => {
      return () => {
        debouncedSearch.cancel();
      };
    }, [debouncedSearch]);

    // ------------ pre-selection ------------
    /**
     * Applies `preselectedIds` whenever the REQUESTED preselection changes -
     * not once per mount, and not on every render.
     *
     * This used to be a hard `didInit` latch keyed on `options` alone, which
     * meant a preselection that arrived AFTER the first options render was
     * ignored forever. That is the normal case whenever the options and the
     * preselection come from the same request: the parent re-renders with the
     * new options first, the latch fires against them, and the ids that land a
     * tick later are dropped. Symptom: the control keeps showing the previous
     * record's selection even though the API returned the right data
     * (SupplierReconGLconfig avoided it only because it uses a fully
     * controlled MultiSelect instead of this component).
     *
     * Guarding on the requested selection rather than re-running on every
     * `options` change is what keeps a background refetch from wiping out
     * whatever the user has ticked since: same ids in, nothing happens.
     */
    const lastAppliedRef = useRef(null);

    useEffect(() => {
      if (!options?.length) return;

      // Sorted + stringified so it compares by VALUE - the parent rebuilds
      // this array on every render, so an identity check would re-apply
      // constantly and clobber the user's own edits.
      const requestedKey = JSON.stringify({
        all: !!isAllPreselected,
        ids: [...(preselectedIds ?? [])].map(String).sort()
      });

      if (lastAppliedRef.current === requestedKey) return;

      const selectableOptions = options?.filter((opt) => !opt.isDisabled);
      const preselectedItems = isAllPreselected
        ? selectableOptions
        : selectableOptions.filter((opt) =>
            preselectedIds.includes(opt[dataValue])
          );

      setSelectedItems(preselectedItems);
      onChangeCustom?.(preselectedItems);

      lastAppliedRef.current = requestedKey;
    }, [options, preselectedIds, isAllPreselected]);
    // ------------ pre-selection ------------

    const selectableCount = filteredOptions.filter(
      (item) => !item.isDisabled
    ).length;

    const selectedSelectableCount = selectedItems.filter(
      (item) => !item.isDisabled
    ).length;

    return (
      // <Controller
      //   name={name}
      //   control={control}
      //   render={({ field }) => (
      <div style={{ position: 'relative' }} ref={optionsRef}>
        <div
          key="field"
          className="form-control p-0 ps-2 pe-3 d-flex justify-content-between align-items-center"
          style={
            isOpen
              ? {
                  borderColor: 'var(--focus-highlight)',
                  boxShadow: '0 0 0 0.15rem var(--focus-highlight-ring)'
                }
              : undefined
          }
          onClick={() => {
            if (isLoading) return;
            setIsOpen((prev) => !prev);
          }}>
          {isLoading ? (
            <BeatLoader color="#aaa" size={8} loading={isLoading} />
          ) : (
            <>
              {selectedItems.length === 0 ? (
                <span style={{ color: '#aaa', fontSize: '0.875rem' }}>
                  Select one or more
                </span>
              ) : (
                displayLabel
              )}
            </>
          )}

          {isOpen ? (
            <FaChevronUp color="#aaa" />
          ) : (
            <FaChevronDown color="#aaa" />
          )}
        </div>

        {isOpen && (
          <div
            key="options"
            style={{
              position: 'absolute',
              top: '2.9rem',
              left: 0,
              width: '100%',
              background: 'var(--card-bg)',
              zIndex: 100,
              borderRadius: '0.625rem',
              boxShadow:
                document.body.getAttribute('data-theme-version') === 'dark'
                  ? '0 0 0 0.15rem var(--focus-highlight-ring)'
                  : '0 0 0 1px rgba(0,0,0,0.1), 0 4px 11px rgba(0,0,0,0.1)',
              ...(document.body.getAttribute('data-theme-version') ===
                'dark' && {
                border: '1px solid var(--focus-highlight)'
              })
            }}>
            {/* ------------ search ------------ */}
            <div
              className="d-flex align-items-center justify-content-between ps-2 pe-3"
              style={{
                borderTopRightRadius: '0.6rem',
                borderTopLeftRadius: '0.6rem',
                border: '1px solid var(--rgba-primary-2)',
                borderBottom: '1px solid var(--primary)',
                background: 'var(--rgba-primary-1)'
                // marginTop: '5px'
              }}>
              <input
                type="text"
                placeholder="Search"
                value={inputValue}
                style={{
                  lineHeight: 2.4,
                  background: 'transparent',
                  borderColor: 'transparent',
                  width: '90%',
                  color: 'inherit',
                  outline: 'none'
                }}
                onChange={(e) => {
                  const value = e.target.value;
                  setInputValue(value);
                  debouncedSearch(value);
                }}
              />
              <AiOutlineClose
                color="#aaa"
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  setInputValue('');
                  setSearchQuery('');
                }}
              />
            </div>

            {filteredOptions?.length > 0 ? (
              <div
                ref={parentRef}
                style={{
                  height: 200,
                  overflow: 'auto',
                  border: '1px solid var(--rgba-primary-2)',
                  borderBottomRightRadius: '0.6rem',
                  borderBottomLeftRadius: '0.6rem',
                  position: 'relative'
                }}>
                {/* ------------ select all ------------ */}
                <label
                  htmlFor="selectAll"
                  style={{
                    background:
                      filteredOptions?.length === selectedItems?.length
                        ? 'var(--rgba-primary-1)'
                        : 'transparent',
                    height: '35px',
                    cursor: 'pointer'
                  }}
                  className="d-flex gap-2 align-items-center mb-1">
                  <input
                    type="checkbox"
                    id="selectAll"
                    // checked={filteredOptions?.length === selectedItems?.length}
                    checked={
                      selectableCount > 0 &&
                      selectableCount === selectedSelectableCount
                    }
                    readOnly
                    className="form-check-input"
                    style={{ marginLeft: '10px' }}
                    onChange={handleSelectAll}
                  />

                  <span className="mt-1">
                    {inputValue?.length > 0
                      ? 'Select All (Filtered)'
                      : 'Select All'}
                  </span>
                </label>

                {/* ------------ virtualized options ------------ */}
                <div
                  style={{
                    height: rowVirtualizer.getTotalSize(),
                    position: 'relative'
                  }}>
                  {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                    const item = filteredOptions?.[virtualRow.index];
                    if (!item) return null;

                    // const isChecked = selectedItems.some(
                    //   (i) => i[dataValue] === item[dataValue]
                    // );

                    const isDisabled = isItemDisabled(item);
                    const isChecked = isItemSelected(item);

                    return (
                      <div
                        key={virtualRow.key}
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: virtualRow.size - 5,
                          transform: `translateY(${virtualRow.start}px)`,
                          // padding: '10px 10px 6px 10px',
                          // cursor: 'pointer',
                          cursor: isDisabled ? 'not-allowed' : 'pointer',
                          opacity: isDisabled ? 0.5 : 1,
                          background: isChecked
                            ? 'var(--rgba-primary-1)'
                            : 'transparent'
                        }}
                        onClick={() => {
                          // console.log(field.value);
                          if (isDisabled) return;
                          toggleItem(item);
                          // field.onChange(selectedItems.map((i) => i.id));
                        }}>
                        <div
                          // style={{ border: '1px solid red' }}
                          className="d-flex gap-2 align-items-center mt-1">
                          <input
                            type="checkbox"
                            checked={isChecked || isDisabled}
                            disabled={isDisabled}
                            readOnly
                            style={{ marginLeft: '10px' }}
                            className="form-check-input"
                            id="selectVirtualizedItem"
                          />
                          <div
                            htmlFor="selectVirtualizedItem"
                            className="mt-1"
                            style={{
                              color: isDisabled ? '#999' : 'inherit'
                            }}>
                            {item[dataLabel] ?? ''}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div
                ref={parentRef}
                className="d-flex align-items-center justify-content-center"
                style={{
                  height: 40,
                  overflow: 'auto',
                  border: '1px solid var(--rgba-primary-2)',
                  borderBottomRightRadius: '0.6rem',
                  borderBottomLeftRadius: '0.6rem',
                  position: 'relative',
                  color: 'var(--table-body-text)'
                }}>
                No options
              </div>
            )}
          </div>
        )}
      </div>
      //   )}
      // />
    );
  }
);

AccCustomMultiselectController.displayName = 'AccCustomMultiselectController';
