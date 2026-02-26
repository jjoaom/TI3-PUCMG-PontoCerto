import React, { useEffect, useRef, useState } from "react";
import ProductCard from "./ProductCard";

export default function ProductCarousel({
  products = [],
  autoplay = true,
  autoplayInterval = 4000,
  showArrows = true,
  showDots = true,
}) {
  const [current, setCurrent] = useState(0);
  const [visible, setVisible] = useState(4);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);

  // Responsividade
  useEffect(() => {
    function handleResize() {
      const w = window.innerWidth;
      if (w < 600) setVisible(1);
      else if (w < 900) setVisible(2);
      else if (w < 1200) setVisible(3);
      else setVisible(4);
    }
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Autoplay
  useEffect(() => {
    if (!autoplay || products.length <= visible) return;
    const id = setInterval(() => {
      if (!paused) handleNext();
    }, autoplayInterval);
    return () => clearInterval(id);
  }, [paused, autoplayInterval, autoplay, products.length, visible]);

  const maxIndex = Math.max(0, products.length - visible);

  function handleNext() {
    setCurrent((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }
  function handlePrev() {
    setCurrent((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }

  // Estilos base
  const itemWidthPercent = 100 / Math.max(1, visible);
  const trackStyle = {
    display: "flex",
    width: `${products.length * itemWidthPercent}%`,
    transform: `translateX(-${current * itemWidthPercent}%)`,
    transition: "transform 600ms cubic-bezier(.25,.8,.25,1)",
  };
  const itemStyle = {
    flex: `0 0 ${itemWidthPercent}%`,
    boxSizing: "border-box",
    padding: "0.75rem",
  };

  const arrowBase = {
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    background: "rgba(0,0,0,0.5)",
    color: "#fff",
    border: "none",
    width: 45,
    height: 45,
    borderRadius: "50%",
    cursor: "pointer",
    zIndex: 3,
    fontSize: "1.5rem",
    transition: "background 0.3s ease, transform 0.2s ease",
  };
  const arrowHover = { background: "rgba(0,0,0,0.7)", transform: "scale(1.1)" };
  const arrowStyleLeft = { ...arrowBase, left: 10 };
  const arrowStyleRight = { ...arrowBase, right: 10 };

  const dotStyle = (active) => ({
    width: 12,
    height: 12,
    borderRadius: "50%",
    margin: "0 5px",
    background: active ? "#004aad" : "#ccc",
    border: "none",
    transition: "background 0.3s ease",
  });

  function onTouchStart(e) {
    touchStartX.current = e.touches[0].clientX;
  }
  function onTouchEnd(e) {
    if (!touchStartX.current) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) {
      dx < 0 ? handleNext() : handlePrev();
    }
    touchStartX.current = null;
  }

  if (!products || products.length === 0) return null;

  const dotsCount = Math.max(1, maxIndex + 1);

  return (
    <div
      className="product-carousel position-relative"
      style={{
        width: "100%",
        overflow: "hidden",
        borderRadius: "1rem",
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {showArrows && products.length > visible && (
        <>
          <button
            aria-label="Anterior"
            onClick={handlePrev}
            style={arrowStyleLeft}
            onMouseEnter={(e) => Object.assign(e.target.style, arrowHover)}
            onMouseLeave={(e) => Object.assign(e.target.style, arrowStyleLeft)}
          >
            ‹
          </button>
          <button
            aria-label="Próximo"
            onClick={handleNext}
            style={arrowStyleRight}
            onMouseEnter={(e) => Object.assign(e.target.style, arrowHover)}
            onMouseLeave={(e) => Object.assign(e.target.style, arrowStyleRight)}
          >
            ›
          </button>
        </>
      )}

      <div onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div style={trackStyle}>
          {products.map((p, i) => (
            <div key={p.id ?? i} style={itemStyle}>
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>

      {showDots && products.length > visible && (
        <div style={{ textAlign: "center", marginTop: "1rem" }}>
          {Array.from({ length: dotsCount }).map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              aria-label={`Slide ${i + 1}`}
              style={dotStyle(current === i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
