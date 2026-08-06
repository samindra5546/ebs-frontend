import Select from 'react-select';

import ReactPagination from '@/flight/components/SharedLayouts/ReactPagination';
import TableNoDataFound from '@accounting/components/common/TableNoDataFound';

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100, 500, 1000].map((value) => ({
  value,
  label: String(value)
}));

/**
 * Deterministic per-product colour for the letter avatar, so the same product
 * always gets the same swatch instead of flickering between renders.
 */
const AVATAR_COLORS = [
  '#8e44ad',
  '#2980b9',
  '#16a085',
  '#27ae60',
  '#d35400',
  '#c0392b',
  '#7f8c8d',
  '#b7791f'
];

const avatarColor = (seed = '') => {
  let hash = 0;
  for (const char of String(seed)) hash = (hash + char.charCodeAt(0)) % 997;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

const firstLetter = (name = '') => String(name).trim().charAt(0).toUpperCase();

/** Image when the product has one, otherwise a coloured initial. */
const ProductThumb = ({ product }) => {
  const size = '3.25rem';

  if (product?.imageUrl) {
    return (
      <img
        src={product.imageUrl}
        alt={product?.productName ?? 'Product'}
        style={{
          width: size,
          height: size,
          objectFit: 'contain',
          flexShrink: 0,
          borderRadius: '0.375rem'
        }}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: '50%',
        background: avatarColor(product?.sku || product?.productName),
        color: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.35rem',
        fontWeight: 600,
        lineHeight: 1
      }}>
      {firstLetter(product?.productName) || '?'}
    </div>
  );
};

const ProductTile = ({ product, onOpen }) => (
  <button
    type="button"
    onClick={() => onOpen?.(product)}
    className="card h-100 w-100 text-start p-3 border"
    style={{ background: 'var(--card-bg)', cursor: 'pointer' }}>
    <div className="d-flex gap-3 align-items-start">
      <ProductThumb product={product} />

      <div style={{ minWidth: 0, flex: '1 1 auto' }}>
        {/* Product names run long, so wrap rather than truncate. */}
        <div className="fw-semibold" style={{ overflowWrap: 'anywhere' }}>
          {product?.productName ?? '-'}
        </div>

        {product?.sku && (
          <div className="text-muted small mt-1">[{product.sku}]</div>
        )}

        <div className="small mt-1">
          On hand: {Number(product?.onHandQty ?? 0).toFixed(2)}{' '}
          {product?.uomName ?? ''}
        </div>
      </div>
    </div>
  </button>
);

const ProductTiles = ({
  products = [],
  isLoading,
  page,
  setPage,
  size,
  setSize,
  totalPages,
  onOpen
}) => {
  if (isLoading) {
    return <div className="text-center py-5 text-muted">Loading...</div>;
  }

  if (!products.length) return <TableNoDataFound />;

  return (
    <>
      <div className="row g-3">
        {products.map((product) => (
          <div
            className="col-12 col-sm-6 col-lg-4 col-xl-3"
            key={product?.id ?? product?.sku}>
            <ProductTile product={product} onOpen={onOpen} />
          </div>
        ))}
      </div>

      {/* Same page-size + pager pair CommonTable renders, since this view
          replaces the table but the list is still server-paginated. */}
      <div className="d-flex gap-2 justify-content-between align-items-center pt-4">
        <div style={{ minWidth: '5.5rem' }}>
          <Select
            classNamePrefix="select"
            isSearchable={false}
            menuPlacement="auto"
            options={PAGE_SIZE_OPTIONS}
            value={{ value: Number(size), label: String(size) }}
            onChange={(option) => {
              setSize(option.value);
              setPage(1);
            }}
            styles={{ menu: (base) => ({ ...base, zIndex: 9999 }) }}
          />
        </div>

        <ReactPagination
          currentPage={page}
          setCurrentPage={setPage}
          totalPages={totalPages}
        />
      </div>
    </>
  );
};

export default ProductTiles;
