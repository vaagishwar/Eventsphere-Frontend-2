import { Link } from 'react-router-dom';

export default function Brand() {
  return (
    <Link
      to="/"
      className="inline-flex shrink-0 items-center gap-2 text-xl font-extrabold tracking-[-.055em] sm:text-2xl"
    >
      <img src="/sphere.svg" alt="" className="size-8 sm:size-9" />
      EventSphere
    </Link>
  );
}
