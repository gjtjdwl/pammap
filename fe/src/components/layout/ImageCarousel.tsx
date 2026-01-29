'use client';

import { useState } from 'react';
import { useKeenSlider } from 'keen-slider/react';
import 'keen-slider/keen-slider.min.css';

interface ImageCarouselProps {
  images: string[];
}

export default function ImageCarousel({ images }: ImageCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const [sliderRef, instanceRef] = useKeenSlider<HTMLDivElement>({
    // 무한 루프
    loop: true,
    slideChanged(slider) {
      setCurrentSlide(slider.track.details.rel);
    },
    created() {
      setLoaded(true);
    },
  });

  return (
    <div className="relative h-[240px] overflow-hidden">
      {/* 슬라이더 */}
      <div ref={sliderRef} className="keen-slider h-full">
        {images.map((src, idx) => (
          <div key={idx} className="keen-slider__slide">
            <img src={src} alt={`carousel-image-${idx}`} className="w-full h-full object-cover" />
          </div>
        ))}
      </div>

      {/* 화살표 */}
      {loaded && instanceRef.current && (
        <>
          <Arrow
            left
            onClick={(e) => {
              e.stopPropagation();
              instanceRef.current?.prev();
            }}
          />

          <Arrow
            onClick={(e) => {
              e.stopPropagation();
              instanceRef.current?.next();
            }}
          />
        </>
      )}

      {/* 점 */}
      {loaded && instanceRef.current && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {[...Array(instanceRef.current.track.details.slides.length).keys()].map((idx) => (
            <button
              key={idx}
              onClick={() => instanceRef.current?.moveToIdx(idx)}
              className={`w-2 h-2 rounded-full ${
                currentSlide === idx ? 'bg-white' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// 화살표
function Arrow({
  left,
  onClick,
}: {
  left?: boolean;
  onClick: (e: React.MouseEvent<SVGSVGElement>) => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`absolute top-1/2 -translate-y-1/2 z-10
        ${left ? 'left-2' : 'right-2'}
        w-9 h-9 rounded-full
        bg-black/30 hover:bg-black/50
        flex items-center justify-center
        cursor-pointer transition`}
    >
      <svg
        className="w-4 h-4 fill-white/80"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        aria-label={left ? '이전 이미지' : '다음 이미지'}
      >
        {left ? (
          <path d="M16.67 0l2.83 2.829-9.339 9.175 9.339 9.167-2.83 2.829-12.17-11.996z" />
        ) : (
          <path d="M5 3l3.057-3 11.943 12-11.943 12-3.057-3 9-9z" />
        )}
      </svg>
    </div>
  );
}
