/**
 * Product on a requisition detail row - the ONE place that knows the shape of
 * the product data the backend sends.
 *
 * `GET api/Product/Search` on the ACCOUNTING service (sample confirmed
 * 2026-11-19, when it was still on the requisition service - same shape
 * assumed after the move):
 *   { statusCode, message, data: { totalRecords, currentPageNumber, pageSize,
 *     totalPages, hasNextPage, hasPreviousPage,
 *     data: [{ id, productName, sku, description }] } }
 *
 * The detail row's Item Description IS the product picker. Form fields per row:
 *  - `itemDescription` - the picked product's `productName` (sent, as before);
 *  - `productId`       - the picked product's `id` (sent; nullable uuid in the
 *                        add/update DTOs);
 *  - `productLabel`    - what the picker shows, "Name (sku)", so the sku stays
 *                        visible after a pick. UI only;
 *  - `productSearch`   - text typed since the last pick, '' while the field
 *                        shows a picked product. UI only; drives the search
 *                        and the "pick from the list" rule.
 * The UI-only keys are stripped from the payload (the DTOs are
 * additionalProperties: false).
 */

// Swagger: Keyword is 1-100 characters, PageSize 1-50.
export const PRODUCT_KEYWORD_MAX_LENGTH = 100;
export const PRODUCT_SEARCH_PAGE_SIZE = 20;

/** "Cup holder (cup_holder)" - the name alone when there is no sku. */
export const productDisplayName = (productName, sku) => {
  const name = (productName ?? '').toString().trim();
  const code = (sku ?? '').toString().trim();
  return name && code ? `${name} (${code})` : name;
};

/**
 * Search response -> options for the shared `AutoComplete`. `displayName` is
 * both the line it lists (dataLabel) and the value it stores and shows
 * (dataValue), and it is what the list filters on, so typing part of the name
 * or the sku both match. Unique as long as skus are, so a pick never resolves
 * to another product that shares the name.
 */
export const toProductOptions = (response) => {
  const rows = response?.data?.data;
  if (!Array.isArray(rows)) return [];

  return rows
    .map((row) => ({
      id: row?.id ?? null,
      productName: row?.productName ?? '',
      sku: row?.sku ?? '',
      // Carried for callers that fill a Specification from the product (the
      // RFQ items table); requisition-creation does not read it.
      description: row?.description ?? '',
      // Stock on hand, sent by Product/Search when a WarehouseId is given
      // (stock issue shows it read-only).
      availableQty: row?.availableQty ?? '',
      displayName: productDisplayName(row?.productName, row?.sku)
    }))
    .filter((option) => option.id && option.displayName);
};
