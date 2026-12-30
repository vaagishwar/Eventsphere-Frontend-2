import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Search,
  Ticket,
  Users,
  Compass,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { categories } from '../utils/events';

const slides = [
  ['stage', 'Find your next', 'live experience.', 'Discover concerts, comedy, workshops and more.'],
  ['festival', 'Make plans for', 'a night out.', 'Find a concert or comedy show to share with friends.'],
  ['confetti', 'Get together.', 'Learn a skill.', 'Explore workshops, conferences and local events.'],
];

export default function HomePage() {
  const [slide, setSlide] = useState(0);
  const [photo, first, second, description] = slides[slide];
  const changeSlide = (delta) => setSlide((current) => (current + delta + slides.length) % slides.length);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleSearch = (event) => {
    event.preventDefault();
    navigate(searchTerm.trim() ? `/events?search=${encodeURIComponent(searchTerm.trim())}` : '/events');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="wrap flex-1">
        <section
          aria-label="Discover EventSphere"
          aria-roledescription="carousel"
          className="relative isolate flex min-h-[465px] items-end overflow-hidden rounded-3xl bg-[#101014] text-white md:min-h-[clamp(420px,36vw,530px)] md:items-center"
        >
          <img
            className="sticker right-[5%] top-[6%] w-[clamp(4rem,8.2vw,7.5rem)] rotate-12"
            src="/assets/sunny.svg"
            alt=""
          />
          <img
            key={photo}
            src={'/assets/' + photo + '.webp'}
            alt=""
            fetchPriority="high"
            className="reveal absolute top-0 right-0 -z-20 h-4/5 w-full object-cover object-[50%_35%] md:h-full md:w-[62%]"
          />
          <div className="hero-shade absolute inset-0 -z-10" />
          <div className="w-full min-w-0 px-5 pt-32 pb-18 sm:px-10 md:py-16 lg:px-[5.6%]">
            <div aria-live="polite">
              <h1 className="text-[clamp(2rem,8.9vw,3.75rem)] leading-[1.03] font-extrabold tracking-[-.055em] md:text-[clamp(2.8rem,5.05vw,4.75rem)]">
                {first}
                <br />
                <span className="text-[#ff7044]">{second}</span>
              </h1>
              <p className="mt-5 max-w-lg text-balance text-sm text-zinc-200 sm:text-base lg:text-lg">
                {description}
              </p>
            </div>
            <form
              onSubmit={handleSearch}
              role="search"
              className="mt-7 flex max-w-[535px] md:w-[54%] items-center gap-2 rounded-2xl bg-white p-1.5 text-zinc-950 shadow-md focus-within:ring-3 focus-within:ring-flare sm:mt-9 sm:gap-3 sm:p-2"
            >
              <Search className="ml-2 shrink-0 text-zinc-500 sm:ml-3" size={21} />
              <input
                type="search"
                aria-label="Search events"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search events"
                className="min-w-0 flex-1 bg-transparent py-2 text-sm max-[420px]:text-xs placeholder:text-zinc-500 focus:outline-none sm:text-[15px]"
              />
              <button className="press inline-flex items-center gap-2 rounded-xl bg-[#d83c0d] px-3 py-3 text-sm font-semibold text-white hover:bg-[#be3209] sm:px-6 sm:py-3.5">
                Search <ArrowRight size={17} className="hidden sm:block" />
              </button>
            </form>
          </div>
          <div className="absolute right-5 bottom-4 flex items-center gap-2 sm:right-8 sm:bottom-7">
            <div className="mr-3 flex gap-1.5" aria-hidden="true">
              {slides.map(([name], i) => (
                <span
                  key={name}
                  className={`h-1 rounded-full ${i === slide ? 'w-7 bg-flare' : 'w-3 bg-white/60'}`}
                />
              ))}
            </div>
            {[
              [ChevronLeft, -1, 'Previous'],
              [ChevronRight, 1, 'Next'],
            ].map(([Icon, delta, label]) => (
              <button
                key={label}
                aria-label={label + ' slide'}
                onClick={() => changeSlide(delta)}
                className="press grid size-10 place-items-center rounded-full border border-white/50 bg-black/25 backdrop-blur-md hover:bg-white/25"
              >
                <Icon size={20} />
              </button>
            ))}
          </div>
        </section>

        <section className="py-10 lg:py-13">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="section-title">Explore by category</h2>
            <Link to="/events" className="text-link">
              View all events <ArrowRight size={17} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-6 sm:gap-4 lg:grid-cols-5 lg:gap-5">
            {categories.map(([name]) => (
              <Link
                key={name}
                to={'/events?category=' + name}
                className="group relative isolate flex min-h-36 items-end justify-between gap-1 overflow-hidden rounded-2xl bg-zinc-900 p-4 text-white max-[365px]:p-3 max-sm:last:col-span-2 sm:col-span-2 sm:max-lg:aspect-[1.35] sm:max-lg:nth-[n+4]:aspect-[2.08] lg:aspect-[1.25] sm:max-lg:nth-[n+4]:col-span-3 lg:col-span-1 lg:p-5"
              >
                <img
                  src={'/assets/' + name.toLowerCase() + '.webp'}
                  alt=""
                  className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/90 via-black/20 to-transparent" />
                <span className="text-base font-bold tracking-tight max-[365px]:text-sm sm:text-lg xl:text-xl">
                  {name}
                </span>
                <ArrowUpRight className="mb-1 size-5 shrink-0 transition-transform group-hover:-translate-y-1 max-[490px]:hidden" />
              </Link>
            ))}
          </div>
        </section>

        <section id="how" className="border-t border-outline pt-10 pb-16 sm:pb-20">
          <h2 className="section-title">How it works</h2>
          <div className="mt-7 grid gap-7 sm:mt-9 md:grid-cols-3 md:gap-10">
            {[
              [Compass, 'Discover events', 'Sign in to search by event, venue or organizer.'],
              [Ticket, 'Book tickets', 'Choose how many seats you need and pay with Razorpay.'],
              [
                Users,
                'Manage your bookings',
                'Check ticket details and resume pending payments in My bookings.',
              ],
            ].map(([Icon, title, copy]) => (
              <div key={title} className="flex items-start gap-4 md:flex-col md:gap-3">
                <Icon className="mt-0.5 shrink-0 text-brand" size={28} strokeWidth={1.8} />
                <div>
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="mt-2 text-sm text-muted">{copy}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section
          id="organizers"
          className="relative isolate mb-5 rounded-3xl bg-zinc-950 p-7 text-white sm:p-12"
        >
          <img
            src="/assets/pass.svg"
            className="sticker -top-7 right-[7%] w-24 -rotate-12 sm:-top-8 sm:w-36 lg:w-44"
            alt=""
          />
          <img
            src="/assets/festival.webp"
            loading="lazy"
            alt=""
            className="absolute inset-0 -z-20 size-full rounded-3xl object-cover"
          />
          <div className="absolute inset-0 -z-10 rounded-3xl bg-linear-to-r from-black/95 via-black/65 to-black/15" />
          <h2 className="page-title max-sm:pt-3">Bring your event to life.</h2>
          <p className="mt-3 max-w-md text-zinc-200">
            Publish your event, track ticket sales and manage your guest list.
          </p>
          <Link to="/register?role=organizer" className="btn mt-6 max-[365px]:px-3 max-[365px]:text-xs">
            Create an organizer account <ArrowUpRight size={17} />
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
