import React, { useState, useMemo, useEffect } from 'react';

export default function SizeAdvisor({ product, onSelectSize, currentSelectedSize }) {
  const [isOpen, setIsOpen] = useState(true);

  const savedProfile = (() => {
    try {
      const raw = localStorage.getItem('threadco_fit_profile');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const [unitSystem, setUnitSystem] = useState(savedProfile?.unitSystem || 'metric');
  const [height, setHeight] = useState(savedProfile?.height || (unitSystem === 'metric' ? 176 : 69));
  const [weight, setWeight] = useState(savedProfile?.weight || (unitSystem === 'metric' ? 72 : 158));
  const [fitPreference, setFitPreference] = useState(savedProfile?.fitPreference || 'regular');
  const [appliedSize, setAppliedSize] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        'threadco_fit_profile',
        JSON.stringify({ unitSystem, height, weight, fitPreference })
      );
    } catch {
      // ignore
    }
  }, [unitSystem, height, weight, fitPreference]);

  const handleUnitChange = (newUnit) => {
    if (newUnit === unitSystem) return;
    if (newUnit === 'imperial') {
      setHeight(Math.round(height / 2.54));
      setWeight(Math.round(weight * 2.20462));
    } else {
      setHeight(Math.round(height * 2.54));
      setWeight(Math.round(weight / 2.20462));
    }
    setUnitSystem(newUnit);
  };

  const recommendation = useMemo(() => {
    if (!product || !Array.isArray(product.sizes) || product.sizes.length === 0) {
      return null;
    }

    const hCm = unitSystem === 'metric' ? height : height * 2.54;
    const wKg = unitSystem === 'metric' ? weight : weight / 2.20462;

    if (product.sizes.length === 1 && (product.sizes[0] === 'One Size' || product.sizes[0] === 'OS')) {
      return {
        size: product.sizes[0],
        confidence: 100,
        rationale: 'Standard universal fit suitable for all sizes.',
        isOneSize: true,
      };
    }

    if (product.category === 'shoes') {
      const baseShoe = Math.round(36 + (hCm - 150) * 0.22);
      const availableNums = product.sizes.map(Number).filter((n) => !isNaN(n));

      if (availableNums.length > 0) {
        const closest = availableNums.reduce((prev, curr) =>
          Math.abs(curr - baseShoe) < Math.abs(prev - baseShoe) ? curr : prev
        );
        return {
          size: String(closest),
          confidence: 88,
          rationale: `Estimated for your height (${Math.round(hCm)} cm). Shoes fit true to size with standard width.`,
        };
      }
    }

    const heightM = hCm / 100;
    const bmi = wKg / (heightM * heightM);

    let sizeIdx = 2;
    if (bmi < 19.5) sizeIdx = 0;
    else if (bmi < 22) sizeIdx = 1;
    else if (bmi < 25.5) sizeIdx = 2;
    else if (bmi < 28.5) sizeIdx = 3;
    else sizeIdx = 4;

    if (fitPreference === 'slim') {
      sizeIdx = Math.max(0, sizeIdx - 1);
    } else if (fitPreference === 'relaxed') {
      sizeIdx = Math.min(4, sizeIdx + 1);
    }

    const standardTiers = ['XS', 'S', 'M', 'L', 'XL'];
    const targetSizeName = standardTiers[sizeIdx];

    const matchedSize = product.sizes.includes(targetSizeName)
      ? targetSizeName
      : product.sizes[Math.min(sizeIdx, product.sizes.length - 1)];

    const fitLabels = {
      slim: 'tailored, close-to-body look',
      regular: 'classic tailored silhouette',
      relaxed: 'contemporary, laid-back drape',
    };

    return {
      size: matchedSize,
      confidence: fitPreference === 'regular' ? 94 : 89,
      rationale: `Calculated from ${Math.round(wKg)} kg / ${Math.round(hCm)} cm, calibrated for a ${fitLabels[fitPreference]}.`,
    };
  }, [product, height, weight, fitPreference, unitSystem]);

  const handleApplySize = (sizeToApply) => {
    if (onSelectSize) {
      onSelectSize(sizeToApply);
      setAppliedSize(sizeToApply);
      setTimeout(() => setAppliedSize(null), 3000);
    }
  };

  if (!product) return null;

  return (
    <div className="fit-advisor-card" aria-labelledby="fit-advisor-heading">
      <div
        className="fit-advisor__header"
        onClick={() => setIsOpen((prev) => !prev)}
        style={{ cursor: 'pointer' }}
      >
        <span className="fit-advisor__icon" aria-hidden="true">📏</span>
        <div className="fit-advisor__title-wrap">
          <h3 id="fit-advisor-heading" className="fit-advisor__title">Fit &amp; Size Advisor</h3>
          <p className="fit-advisor__subtitle">Interactive Smart Sizing</p>
        </div>
        <span className="fit-advisor__badge">Smart Fit</span>
        <button
          type="button"
          className="fit-advisor__toggle-btn"
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Collapse Fit Advisor' : 'Expand Fit Advisor'}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '1.4rem',
            cursor: 'pointer',
            color: 'var(--color-ink)',
            lineHeight: 1,
            padding: '0 4px',
          }}
        >
          {isOpen ? '−' : '+'}
        </button>
      </div>

      {isOpen && (
        <div className="fit-advisor__body">
          <div className="fit-advisor__controls">
            <div className="fit-advisor__row">
              <div className="fit-advisor__label-row">
                <span>Measurement Units</span>
                <div className="fit-advisor__unit-switch">
                  <button
                    type="button"
                    className={`fit-advisor__unit-btn ${unitSystem === 'metric' ? 'active' : ''}`}
                    onClick={() => handleUnitChange('metric')}
                  >
                    Metric (cm / kg)
                  </button>
                  <button
                    type="button"
                    className={`fit-advisor__unit-btn ${unitSystem === 'imperial' ? 'active' : ''}`}
                    onClick={() => handleUnitChange('imperial')}
                  >
                    Imperial (in / lbs)
                  </button>
                </div>
              </div>
            </div>

            <div className="fit-advisor__row">
              <div className="fit-advisor__label-row">
                <label htmlFor="fit-height-slider">Height</label>
                <span className="fit-advisor__val">
                  {unitSystem === 'metric'
                    ? `${height} cm`
                    : `${Math.floor(height / 12)}' ${height % 12}"`}
                </span>
              </div>
              <input
                type="range"
                id="fit-height-slider"
                min={unitSystem === 'metric' ? 140 : 55}
                max={unitSystem === 'metric' ? 210 : 83}
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="fit-advisor__slider"
              />
            </div>

            <div className="fit-advisor__row">
              <div className="fit-advisor__label-row">
                <label htmlFor="fit-weight-slider">Weight</label>
                <span className="fit-advisor__val">
                  {weight} {unitSystem === 'metric' ? 'kg' : 'lbs'}
                </span>
              </div>
              <input
                type="range"
                id="fit-weight-slider"
                min={unitSystem === 'metric' ? 40 : 88}
                max={unitSystem === 'metric' ? 140 : 308}
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="fit-advisor__slider"
              />
            </div>

            <div className="fit-advisor__row">
              <div className="fit-advisor__label-row">
                <span>Preferred Silhouette</span>
              </div>
              <div className="fit-advisor__chips">
                {['slim', 'regular', 'relaxed'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`fit-advisor__chip ${fitPreference === f ? 'active' : ''}`}
                    onClick={() => setFitPreference(f)}
                  >
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {recommendation && (
            <div className="fit-advisor__result-panel">
              <div className="fit-advisor__result-box">
                <span className="fit-advisor__rec-label">Recommended Size</span>
                <div className="fit-advisor__size-badge">
                  <span>{recommendation.size}</span>
                  <span className="fit-advisor__conf-pill">{recommendation.confidence}% Match</span>
                </div>
                <p className="fit-advisor__reasoning">{recommendation.rationale}</p>
              </div>

              <div>
                <button
                  type="button"
                  className="fit-advisor__apply-btn"
                  onClick={() => handleApplySize(recommendation.size)}
                >
                  {appliedSize === recommendation.size || currentSelectedSize === recommendation.size
                    ? '✓ Size Selected'
                    : `Select Size ${recommendation.size}`}
                </button>
                {(appliedSize === recommendation.size || currentSelectedSize === recommendation.size) && (
                  <div className="fit-advisor__applied-banner">
                    Size {recommendation.size} applied to product
                  </div>
                )}
                <div className="fit-advisor__meta-row">
                  <span className="fit-advisor__meta-item">✓ Saved to profile</span>
                  <span className="fit-advisor__meta-item">• Free 30-day exchanges</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
