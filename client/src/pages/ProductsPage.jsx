import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useProducts } from '../context/ProductsContext';
import ProductCard from '../components/common/ProductCard';
import { COLOR_SWATCHES, CATEGORY_LABELS } from '../data/products';

const PRICE_RANGES = [
  { id: 'under-50', label: 'Under $50', test: (p) => p < 50 },
  { id: '50-100', label: '$50 - $100', test: (p) => p >= 50 && p <= 100 },
  { id: '100-200', label: '$100 - $200', test: (p) => p > 100 && p <= 200 },
  { id: 'over-200', label: 'Over $200', test: (p) => p > 200 },
];

export default function ProductsPage() {
  const { products } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [selectedCategories, setSelectedCategories] = useState(new Set());
  const [selectedBrands, setSelectedBrands] = useState(new Set());
  const [selectedPriceRanges, setSelectedPriceRanges] = useState(new Set());
  const [selectedSizes, setSelectedSizes] = useState(new Set());
  const [selectedColors, setSelectedColors] = useState(new Set());
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState('featured');
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Sync mobile drawer state to body class
  useEffect(() => {
    if (isMobileFiltersOpen) {
      document.body.classList.add('filters-open');
    } else {
      document.body.classList.remove('filters-open');
    }
    return () => {
      document.body.classList.remove('filters-open');
    };
  }, [isMobileFiltersOpen]);

  // Sync from URL params
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    setSelectedCategories(categoryParam ? new Set([categoryParam]) : new Set());
    const qParam = searchParams.get('q');
    setSearch(qParam || '');
  }, [searchParams]);

  const uniqueCategories = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);
  const uniqueBrands = useMemo(() => [...new Set(products.map((p) => p.brand))].sort(), [products]);
  const uniqueSizes = useMemo(() => [...new Set(products.flatMap((p) => p.sizes || []))], [products]);
  const uniqueColors = useMemo(() => [...new Set(products.flatMap((p) => p.colors || []))], [products]);

  const toggleInSet = (setter, value) => {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  };

  const toggleCategory = (cat) => {
    const next = new Set(selectedCategories);
    if (next.has(cat)) next.delete(cat);
    else next.add(cat);
    setSelectedCategories(next);

    const nextParams = new URLSearchParams(searchParams);
    if (next.size === 1) {
      nextParams.set('category', [...next][0]);
    } else {
      nextParams.delete('category');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const clearAllFilters = () => {
    setSearch('');
    setSelectedCategories(new Set());
    setSelectedBrands(new Set());
    setSelectedPriceRanges(new Set());
    setSelectedSizes(new Set());
    setSelectedColors(new Set());
    setMinRating(0);
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      if (search) {
        const needle = search.toLowerCase();
        const haystack = `${product.name} ${product.brand}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }

      if (selectedCategories.size > 0 && !selectedCategories.has(product.category)) {
        return false;
      }

      if (selectedBrands.size > 0 && !selectedBrands.has(product.brand)) {
        return false;
      }

      if (selectedPriceRanges.size > 0) {
        const matchesAny = [...selectedPriceRanges].some((rangeId) => {
          const range = PRICE_RANGES.find((r) => r.id === rangeId);
          return range && range.test(product.price);
        });
        if (!matchesAny) return false;
      }

      if (selectedSizes.size > 0) {
        const matchesSize = (product.sizes || []).some((s) => selectedSizes.has(s));
        if (!matchesSize) return false;
      }

      if (selectedColors.size > 0) {
        const matchesColor = (product.colors || []).some((c) => selectedColors.has(c));
        if (!matchesColor) return false;
      }

      if (minRating > 0 && product.rating < minRating) {
        return false;
      }

      return true;
    });

    const sorted = [...result];
    switch (sort) {
      case 'price-low':
        return sorted.sort((a, b) => a.price - b.price);
      case 'price-high':
        return sorted.sort((a, b) => b.price - a.price);
      case 'rating':
        return sorted.sort((a, b) => b.rating - a.rating);
      case 'newest':
        return sorted.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));
      default:
        return sorted;
    }
  }, [
    products,
    search,
    selectedCategories,
    selectedBrands,
    selectedPriceRanges,
    selectedSizes,
    selectedColors,
    minRating,
    sort,
  ]);

  const activeChips = [];
  selectedCategories.forEach((v) =>
    activeChips.push({
      group: 'category',
      value: v,
      label: CATEGORY_LABELS[v] || v,
      onRemove: () => toggleCategory(v),
    })
  );
  selectedBrands.forEach((v) =>
    activeChips.push({
      group: 'brand',
      value: v,
      label: v,
      onRemove: () => toggleInSet(setSelectedBrands, v),
    })
  );
  selectedPriceRanges.forEach((v) => {
    const r = PRICE_RANGES.find((item) => item.id === v);
    activeChips.push({
      group: 'price',
      value: v,
      label: r ? r.label : v,
      onRemove: () => toggleInSet(setSelectedPriceRanges, v),
    });
  });
  selectedSizes.forEach((v) =>
    activeChips.push({
      group: 'size',
      value: v,
      label: `Size ${v}`,
      onRemove: () => toggleInSet(setSelectedSizes, v),
    })
  );
  selectedColors.forEach((v) =>
    activeChips.push({
      group: 'color',
      value: v,
      label: v,
      onRemove: () => toggleInSet(setSelectedColors, v),
    })
  );
  if (minRating > 0) {
    activeChips.push({
      group: 'rating',
      value: minRating,
      label: `${minRating}★ & up`,
      onRemove: () => setMinRating(0),
    });
  }

  return (
    <main>
      {/* Mobile Backdrop */}
      <div
        id="filters-backdrop"
        className="filters-backdrop"
        onClick={() => setIsMobileFiltersOpen(false)}
      />

      {/* PAGE HEADER / BREADCRUMB */}
      <div className="container page-header">
        <p className="breadcrumb">
          <Link to="/">Home</Link> / <span>Shop All</span>
        </p>
        <h1>Shop all products</h1>
      </div>

      {/* CATALOGUE LAYOUT: filter sidebar + product grid */}
      <div className="container catalogue-layout">
        {/* ---------------- FILTER SIDEBAR ---------------- */}
        <aside className="filters" id="filters-panel" aria-label="Product filters">
          <div className="filters__header">
            <h2>Filters</h2>
            <button
              type="button"
              id="clear-filters"
              className="filters__clear"
              onClick={clearAllFilters}
            >
              Clear all
            </button>
          </div>

          {/* Close button on mobile */}
          <button
            type="button"
            id="close-filters"
            className="btn btn--outline btn--sm"
            style={{ display: isMobileFiltersOpen ? 'block' : 'none', marginBottom: 'var(--space-sm)' }}
            onClick={() => setIsMobileFiltersOpen(false)}
          >
            Close
          </button>

          {/* Search filter */}
          <div className="filter-group">
            <p className="filter-group__title">Search</p>
            <input
              type="search"
              id="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search in catalogue..."
              style={{
                width: '100%',
                padding: '0.45rem',
                border: '1px solid var(--color-line-strong)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
              }}
            />
          </div>

          {/* Category */}
          <div className="filter-group">
            <p className="filter-group__title">Category</p>
            <div id="filter-category">
              {uniqueCategories.map((cat) => {
                const count = products.filter((p) => p.category === cat).length;
                return (
                  <label key={cat} className="filter-option">
                    <input
                      type="checkbox"
                      checked={selectedCategories.has(cat)}
                      onChange={() => toggleCategory(cat)}
                    />
                    <span>{CATEGORY_LABELS[cat] || cat}</span>
                    <span className="count">{count}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Price */}
          <div className="filter-group">
            <p className="filter-group__title">Price</p>
            <div id="filter-price">
              {PRICE_RANGES.map((range) => {
                const count = products.filter((p) => range.test(p.price)).length;
                return (
                  <label key={range.id} className="filter-option">
                    <input
                      type="checkbox"
                      checked={selectedPriceRanges.has(range.id)}
                      onChange={() => toggleInSet(setSelectedPriceRanges, range.id)}
                    />
                    <span>{range.label}</span>
                    <span className="count">{count}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Size */}
          <div className="filter-group">
            <p className="filter-group__title">Size</p>
            <div id="filter-size" className="size-chips">
              {uniqueSizes.map((size) => {
                const isSelected = selectedSizes.has(size);
                return (
                  <button
                    key={size}
                    type="button"
                    className={`size-chip ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => toggleInSet(setSelectedSizes, size)}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color */}
          <div className="filter-group">
            <p className="filter-group__title">Color</p>
            <div id="filter-color" className="color-swatches">
              {uniqueColors.map((color) => {
                const isSelected = selectedColors.has(color);
                const hex = COLOR_SWATCHES[color] || '#ccc';
                return (
                  <button
                    key={color}
                    type="button"
                    className={`color-swatch ${isSelected ? 'is-selected' : ''}`}
                    style={{ backgroundColor: hex }}
                    onClick={() => toggleInSet(setSelectedColors, color)}
                    aria-label={color}
                    title={color}
                  />
                );
              })}
            </div>
          </div>

          {/* Brand */}
          <div className="filter-group">
            <p className="filter-group__title">Brand</p>
            <div id="filter-brand">
              {uniqueBrands.map((brand) => {
                const count = products.filter((p) => p.brand === brand).length;
                return (
                  <label key={brand} className="filter-option">
                    <input
                      type="checkbox"
                      checked={selectedBrands.has(brand)}
                      onChange={() => toggleInSet(setSelectedBrands, brand)}
                    />
                    <span>{brand}</span>
                    <span className="count">{count}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Customer Rating */}
          <div className="filter-group">
            <p className="filter-group__title">Customer rating</p>
            <label className="filter-option">
              <input
                type="radio"
                name="rating"
                checked={minRating === 0}
                onChange={() => setMinRating(0)}
              />
              <span>Any rating</span>
            </label>
            <label className="filter-option">
              <input
                type="radio"
                name="rating"
                checked={minRating === 4}
                onChange={() => setMinRating(4)}
              />
              <span>4★ &amp; up</span>
            </label>
            <label className="filter-option">
              <input
                type="radio"
                name="rating"
                checked={minRating === 3}
                onChange={() => setMinRating(3)}
              />
              <span>3★ &amp; up</span>
            </label>
          </div>
        </aside>

        {/* ---------------- RESULTS AREA ---------------- */}
        <section className="catalogue-results" aria-label="Products">
          <div className="toolbar">
            <button
              type="button"
              className="btn btn--outline btn--sm toolbar__filter-toggle"
              id="filter-toggle"
              aria-expanded={isMobileFiltersOpen}
              onClick={() => setIsMobileFiltersOpen(true)}
            >
              Filters
            </button>

            <p className="toolbar__count" id="result-count" aria-live="polite">
              {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'}
            </p>

            <div className="toolbar__sort">
              <label htmlFor="sort-select">Sort by</label>
              <select
                id="sort-select"
                className="select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: Low to high</option>
                <option value="price-high">Price: High to low</option>
                <option value="rating">Highest rated</option>
                <option value="newest">New arrivals</option>
              </select>
            </div>
          </div>

          {/* Removable chips for currently active filters */}
          {activeChips.length > 0 && (
            <div className="active-filters" id="active-filters" aria-label="Active filters">
              {activeChips.map((chip, idx) => (
                <span key={idx} className="active-filter-chip">
                  {chip.label}
                  <button
                    type="button"
                    onClick={chip.onRemove}
                    aria-label={`Remove filter ${chip.label}`}
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* The product grid itself */}
          {filteredProducts.length > 0 ? (
            <div className="product-grid" id="product-grid">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="empty-state" id="empty-state">
              <div className="empty-state__icon">🔍</div>
              <h3>No products found</h3>
              <p>Try clearing some filters or searching for something else.</p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={clearAllFilters}
              >
                Clear all filters
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
