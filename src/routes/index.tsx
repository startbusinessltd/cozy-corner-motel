import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import {
  Wifi,
  Waves,
  Car,
  PawPrint,
  Coffee,
  Snowflake,
  BedDouble,
  Bath,
  Tv,
  Wind,
  MapPin,
  Phone,
  Mail,
  Star,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cedar Pine Motel — Restful Stays on the Open Road" },
      {
        name: "description",
        content:
          "Cedar Pine Motel offers warm, modern rooms, free WiFi, pool, parking and pet-friendly stays for road travelers and families.",
      },
      { property: "og:title", content: "Cedar Pine Motel" },
      {
        property: "og:description",
        content: "Warm, modern motel rooms for road travelers and families.",
      },
      {
        property: "og:image",
        content:
          "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80",
      },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Inter:wght@300;400;500;600&display=swap",
      },
    ],
  }),
  component: Index,
});

const rooms = [
  {
    name: "Standard Room",
    price: 89,
    img: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80",
    blurb: "Cozy queen bed, perfect for solo travelers or couples passing through.",
    amenities: ["1 Queen Bed", "Free WiFi", "Smart TV", "AC"],
  },
  {
    name: "Deluxe Room",
    price: 129,
    img: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80",
    blurb: "Spacious two-bed retreat with a sitting nook and premium linens.",
    amenities: ["2 Queen Beds", "Free WiFi", "Smart TV", "Mini Fridge"],
  },
  {
    name: "Pine Suite",
    price: 189,
    img: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
    blurb: "Our largest stay — king bed, lounge area, and a soaking tub.",
    amenities: ["King Bed", "Soaking Tub", "Lounge", "Kitchenette"],
  },
];

const amenities = [
  { icon: Wifi, label: "Free WiFi" },
  { icon: Waves, label: "Outdoor Pool" },
  { icon: Car, label: "Free Parking" },
  { icon: PawPrint, label: "Pet-Friendly" },
  { icon: Coffee, label: "Hot Breakfast" },
  { icon: Snowflake, label: "Air Conditioning" },
  { icon: Tv, label: "Smart TVs" },
  { icon: Bath, label: "Fresh Linens" },
];

const gallery = [
  { src: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80", h: "tall" },
  { src: "https://images.unsplash.com/photo-1455587734955-081b22074882?auto=format&fit=crop&w=1200&q=80", h: "short" },
  { src: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80", h: "short" },
  { src: "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", h: "tall" },
  { src: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80", h: "short" },
  { src: "https://images.unsplash.com/photo-1551776235-dde6d4829808?auto=format&fit=crop&w=1200&q=80", h: "tall" },
  { src: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80", h: "short" },
  { src: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80", h: "short" },
];

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function Index() {
  useReveal();
  const [scrolled, setScrolled] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 4000);
    (e.target as HTMLFormElement).reset();
  };

  return (
    <div className="min-h-screen">
      {/* NAV */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-background/85 backdrop-blur-md border-b border-border shadow-sm"
            : "bg-transparent"
        }`}
      >
        <nav className="max-w-7xl mx-auto px-6 lg:px-10 h-20 flex items-center justify-between">
          <a href="#home" className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-full bg-gold flex items-center justify-center text-gold-foreground font-serif text-lg">
              C
            </span>
            <span
              className={`font-serif text-xl tracking-wide ${
                scrolled ? "text-foreground" : "text-white drop-shadow"
              }`}
            >
              Cedar Pine Motel
            </span>
          </a>
          <ul
            className={`hidden md:flex items-center gap-8 text-sm font-medium ${
              scrolled ? "text-foreground" : "text-white/90"
            }`}
          >
            {[
              ["Rooms", "rooms"],
              ["Amenities", "amenities"],
              ["Gallery", "gallery"],
              ["Contact", "contact"],
            ].map(([label, id]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="relative hover:text-gold transition-colors after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-gold after:transition-all hover:after:w-full"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="#rooms"
            className="px-5 py-2.5 rounded-full bg-gold text-gold-foreground font-medium text-sm hover:brightness-95 hover:-translate-y-0.5 transition-all shadow-md"
          >
            Book Now
          </a>
        </nav>
      </header>

      {/* HERO */}
      <section id="home" className="relative h-screen min-h-[640px] w-full overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1920&q=80"
          alt="Cedar Pine Motel exterior at dusk"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/70" />
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6 text-white">
          <div className="flex items-center gap-1 mb-6 text-gold">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-current" />
            ))}
            <span className="ml-2 text-xs uppercase tracking-[0.2em] text-white/80">
              Highway 41 · Est. 1972
            </span>
          </div>
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-medium text-balance max-w-5xl leading-[1.05]">
            Restful stays on the open road.
          </h1>
          <p className="mt-6 max-w-xl text-base md:text-lg text-white/85 text-balance">
            A warm welcome, a soft pillow, and a strong cup of coffee in the morning —
            everything you need for the long drive ahead.
          </p>
          <div className="mt-10 flex flex-wrap gap-4 justify-center">
            <a
              href="#rooms"
              className="px-8 py-4 rounded-full bg-gold text-gold-foreground font-semibold hover:-translate-y-0.5 hover:brightness-95 transition-all shadow-xl"
            >
              Book Now
            </a>
            <a
              href="#amenities"
              className="px-8 py-4 rounded-full border border-white/40 text-white hover:bg-white/10 transition-all backdrop-blur-sm"
            >
              Explore the Motel
            </a>
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/60 text-xs tracking-widest uppercase animate-pulse">
          Scroll
        </div>
      </section>

      {/* ROOMS */}
      <section id="rooms" className="py-28 px-6 lg:px-10 max-w-7xl mx-auto">
        <div className="text-center mb-16 reveal">
          <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">Rooms & Rates</p>
          <h2 className="text-4xl md:text-5xl font-medium">Pick the room that fits your trip.</h2>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
            Every room comes with fresh linens, fast WiFi, and a quiet night's sleep.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {rooms.map((r) => (
            <article
              key={r.name}
              className="reveal group bg-card rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={r.img}
                  alt={r.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="p-7">
                <div className="flex items-baseline justify-between mb-3">
                  <h3 className="text-2xl font-medium">{r.name}</h3>
                  <p className="text-gold font-semibold">
                    <span className="text-2xl font-serif">${r.price}</span>
                    <span className="text-xs text-muted-foreground">/night</span>
                  </p>
                </div>
                <p className="text-sm text-muted-foreground mb-5">{r.blurb}</p>
                <ul className="flex flex-wrap gap-2 mb-6">
                  {r.amenities.map((a) => (
                    <li
                      key={a}
                      className="text-xs px-3 py-1 rounded-full bg-secondary text-secondary-foreground"
                    >
                      {a}
                    </li>
                  ))}
                </ul>
                <a
                  href="#contact"
                  className="block text-center w-full py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-gold hover:text-gold-foreground transition-colors"
                >
                  Reserve
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* AMENITIES */}
      <section id="amenities" className="py-28 px-6 lg:px-10 bg-secondary/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 reveal">
            <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">Amenities</p>
            <h2 className="text-4xl md:text-5xl font-medium">
              Everything you need, nothing you don't.
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {amenities.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="reveal flex flex-col items-center text-center p-8 bg-card rounded-2xl border border-border hover:border-gold hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-full bg-gold/15 flex items-center justify-center mb-4">
                  <Icon className="w-7 h-7 text-gold" />
                </div>
                <p className="font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section id="gallery" className="py-28 px-6 lg:px-10 max-w-7xl mx-auto">
        <div className="text-center mb-16 reveal">
          <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">Gallery</p>
          <h2 className="text-4xl md:text-5xl font-medium">A look around.</h2>
        </div>
        <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
          {gallery.map((g, i) => (
            <button
              key={i}
              onClick={() => setLightbox(g.src)}
              className={`reveal block w-full overflow-hidden rounded-xl group ${
                g.h === "tall" ? "row-span-2" : ""
              }`}
            >
              <img
                src={g.src}
                alt=""
                className={`w-full object-cover group-hover:scale-105 transition-transform duration-700 ${
                  g.h === "tall" ? "h-[420px]" : "h-[260px]"
                }`}
              />
            </button>
          ))}
        </div>
      </section>

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-6 cursor-zoom-out backdrop-blur-sm"
        >
          <img src={lightbox} alt="" className="max-w-full max-h-full rounded-lg shadow-2xl" />
        </div>
      )}

      {/* CONTACT */}
      <section id="contact" className="py-28 px-6 lg:px-10 bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16">
          <div className="reveal">
            <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">Location & Contact</p>
            <h2 className="text-4xl md:text-5xl font-medium mb-6">Come find us off the highway.</h2>
            <p className="text-primary-foreground/70 mb-10 max-w-md">
              Just two minutes from Exit 14 on Highway 41 — look for the warm glow of our
              vintage neon sign.
            </p>
            <ul className="space-y-5 mb-10">
              <li className="flex items-start gap-4">
                <MapPin className="w-5 h-5 text-gold mt-1 shrink-0" />
                <div>
                  <p className="font-medium">Cedar Pine Motel</p>
                  <p className="text-primary-foreground/70 text-sm">
                    412 Old Highway 41, Pinecrest, MT 59823
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <Phone className="w-5 h-5 text-gold mt-1 shrink-0" />
                <a href="tel:+14065550142" className="hover:text-gold transition-colors">
                  (406) 555-0142
                </a>
              </li>
              <li className="flex items-start gap-4">
                <Mail className="w-5 h-5 text-gold mt-1 shrink-0" />
                <a
                  href="mailto:stay@cedarpinemotel.com"
                  className="hover:text-gold transition-colors"
                >
                  stay@cedarpinemotel.com
                </a>
              </li>
            </ul>
            <div className="rounded-2xl overflow-hidden border border-white/10 h-64">
              <iframe
                title="Map"
                src="https://www.openstreetmap.org/export/embed.html?bbox=-110.5%2C45.5%2C-110.2%2C45.7&layer=mapnik"
                className="w-full h-full"
                loading="lazy"
              />
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="reveal bg-background text-foreground rounded-2xl p-8 md:p-10 shadow-2xl"
          >
            <h3 className="text-2xl font-medium mb-2">Send a message</h3>
            <p className="text-muted-foreground text-sm mb-8">
              Questions about availability, pets, or long stays? Drop us a line.
            </p>
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-medium mb-2 uppercase tracking-wider">
                  Name
                </label>
                <input
                  required
                  className="w-full px-4 py-3 rounded-lg bg-secondary border border-border focus:border-gold focus:ring-2 focus:ring-gold/30 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-2 uppercase tracking-wider">
                  Email
                </label>
                <input
                  type="email"
                  required
                  className="w-full px-4 py-3 rounded-lg bg-secondary border border-border focus:border-gold focus:ring-2 focus:ring-gold/30 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-2 uppercase tracking-wider">
                  Message
                </label>
                <textarea
                  required
                  rows={4}
                  className="w-full px-4 py-3 rounded-lg bg-secondary border border-border focus:border-gold focus:ring-2 focus:ring-gold/30 outline-none transition resize-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-4 rounded-full bg-gold text-gold-foreground font-semibold hover:brightness-95 transition-all shadow-md"
              >
                {sent ? "Thanks — we'll be in touch!" : "Send Message"}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-primary border-t border-white/10 text-primary-foreground/60 text-sm py-8 text-center px-6">
        © {new Date().getFullYear()} Cedar Pine Motel · Pinecrest, Montana
      </footer>
    </div>
  );
}
