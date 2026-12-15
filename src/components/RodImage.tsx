import { useState } from 'react';
import { resolveAssetUrl } from '../utils/scoring';

interface RodImageProps {
  src: string;
  fallbackSrc: string;
  alt: string;
  className?: string;
}

export function RodImage({ src, fallbackSrc, alt, className = '' }: RodImageProps) {
  const [imgSrc, setImgSrc] = useState<string>(() => resolveAssetUrl(src));
  const [failed, setFailed] = useState(false);

  const handleError = () => {
    if (!failed && fallbackSrc && imgSrc !== fallbackSrc) {
      setFailed(true);
      setImgSrc(fallbackSrc);
    }
  };

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={handleError}
      className={className}
    />
  );
}
