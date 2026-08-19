import * as yup from 'yup';

import {
  dimensionFieldName,
  findDuplicateMappingRows
} from './dimensionItemMapping.helpers';

export const DUPLICATE_MAPPING_MESSAGE =
  'The same dimension combination cannot be mapped twice';

const duplicateMessage = (duplicateRowNumbers = []) =>
  `${DUPLICATE_MAPPING_MESSAGE} — check row ${duplicateRowNumbers.join(', ')}`;

/**
 * The dimension columns are only known at runtime (they come from company
 * setup), so the schema is BUILT per dimension list rather than declared
 * statically.
 *
 * Two rules:
 *  1. per row - the root dimension is required, and a chain may not have gaps
 *     (no picking a City without its Department). A row may still stop early:
 *     the API models a partially mapped branch as a node with `children: []`.
 *  2. across rows - the full combination must be unique.
 */
export const buildDimensionMappingSchema = (dimensionFields = []) =>
  yup.object().shape({
    mappingRows: yup
      .array()
      .of(
        yup
          .object()
          .test(
            'chain-has-no-gaps',
            'Invalid mapping row',
            function validateChain(row = {}) {
              if (!dimensionFields.length) return true;

              const selections = dimensionFields.map(
                (dimension) => row?.[dimensionFieldName(dimension?.id)] || null
              );

              // Root level is mandatory - an all-empty row is still invalid,
              // because a row exists only to express a mapping.
              if (!selections[0]) {
                const rootDimension = dimensionFields[0];
                return this.createError({
                  path: `${this.path}.${dimensionFieldName(rootDimension?.id)}`,
                  message: `${rootDimension?.label ?? 'Dimension'} is required`
                });
              }

              // Once a level is empty every deeper level must be empty too.
              const firstEmpty = selections.findIndex((value) => !value);
              if (firstEmpty === -1) return true;

              const gapIndex = selections.findIndex(
                (value, index) => index > firstEmpty && Boolean(value)
              );
              if (gapIndex === -1) return true;

              const missingDimension = dimensionFields[firstEmpty];
              return this.createError({
                path: `${this.path}.${dimensionFieldName(missingDimension?.id)}`,
                message: `${missingDimension?.label ?? 'Dimension'} is required`
              });
            }
          )
      )
      .min(1, 'At least one mapping is required')
      .test(
        'unique-combination',
        DUPLICATE_MAPPING_MESSAGE,
        function validateUnique(rows = []) {
          const duplicates = findDuplicateMappingRows(rows, dimensionFields);

          if (!duplicates.length) return true;

          return this.createError({
            path: this.path,
            message: duplicateMessage(duplicates)
          });
        }
      )
  });
