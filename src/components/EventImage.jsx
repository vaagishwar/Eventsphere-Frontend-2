export default function EventImage({ src, className = 'size-full object-cover' }) {
  return (
    <img
      className={className}
      src={src || '/assets/confetti.webp'}
      alt=""
      loading="lazy"
      onError={(e) => {
        if (e.currentTarget.getAttribute('src') !== '/assets/confetti.webp')
          e.currentTarget.src = '/assets/confetti.webp';
      }}
    />
  );
}
