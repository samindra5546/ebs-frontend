import { MdEdit, MdRemoveRedEye } from 'react-icons/md';
import Select from 'react-select';

import ReactPagination from '@/flight/components/SharedLayouts/ReactPagination';
import TableNoDataFound from '@accounting/components/common/TableNoDataFound';

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100, 500, 1000].map((value) => ({
  value,
  label: String(value)
}));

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

const toAmount = (value) => Number(value ?? 0).toFixed(2);

const ProductThumb = ({ product }) => {
  const size = '2.5rem';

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
        fontSize: '1.05rem',
        fontWeight: 600,
        lineHeight: 1
      }}>
      {firstLetter(product?.productName) || '?'}
    </div>
  );
};

const TileRow = ({ label, children }) => (
  <div className="d-flex justify-content-between gap-2 small">
    <span className="text-muted">{label}</span>
    <span className="fw-semibold text-end" style={{ overflowWrap: 'anywhere' }}>
      {children}
    </span>
  </div>
);

const ActionIcon = ({ title, color, onClick, children }) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    onClick={onClick}
    className="border-0 bg-transparent p-0 d-flex align-items-center"
    style={{ color, lineHeight: 1, cursor: 'pointer' }}>
    {children}
  </button>
);

const ProductTile = ({ product, onEdit, onView, canEdit }) => (
  <div className="card h-100 mb-0 border">
    <div className="card-body p-3 d-flex flex-column gap-2">
      <div className="d-flex gap-2 align-items-start">
        <ProductThumb product={product} />

        <div style={{ minWidth: 0, flex: '1 1 auto' }}>
          {/* Product names run long, so wrap rather than truncate. */}
          <div className="fw-semibold" style={{ overflowWrap: 'anywhere' }}>
            {product?.productName ?? '-'}
          </div>

          {product?.sku && (
            <div className="text-muted small">[{product.sku}]</div>
          )}
        </div>

        <div className="d-flex gap-2 flex-shrink-0">
          <ActionIcon
            title="View"
            color="var(--primary)"
            onClick={() => onView?.(product)}>
            <MdRemoveRedEye size={16} />
          </ActionIcon>

          {canEdit && (
            <ActionIcon
              title="Edit"
              color="var(--warning)"
              onClick={() => onEdit?.(product)}>
              <MdEdit size={16} />
            </ActionIcon>
          )}
        </div>
      </div>

      <div className="d-flex flex-column gap-1 mt-1">
        <TileRow label="On hand">
          {toAmount(product?.onHandQty)} {product?.uomName ?? ''}
        </TileRow>
        <TileRow label="Available">{toAmount(product?.availableQty)}</TileRow>
        <TileRow label="Sale price">{toAmount(product?.salePrice)}</TileRow>
      </div>
    </div>
  </div>
);

const ProductTiles = ({
  products = [],
  isLoading,
  page,
  setPage,
  size,
  setSize,
  totalPages,
  onEdit,
  onView,
  canEdit = false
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
            <ProductTile
              product={product}
              onEdit={onEdit}
              onView={onView}
              canEdit={canEdit}
            />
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
