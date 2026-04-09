import { Link } from "react-router-dom";
import { Section } from "../components/ui/Section";
import { Button } from "../components/ui/Button";
import { GiftBoxCard } from "../components/common/GiftBoxCard";
import { mockGiftBoxes } from "../mock/mockGiftBoxes";
import { HeroCarousel, type HeroSlide } from "../components/home/HeroCarousel";

// Hero carousel
const heroSlides: HeroSlide[] = [
  {
    src: "https://images.unsplash.com/photo-1660033572241-4943ab055dd3?auto=format&fit=crop&fm=jpg&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&ixlib=rb-4.1.0&q=60&w=3000",
    alt: "Open curated gift box with visible lifestyle products",
  },
  {
    src: "https://images.unsplash.com/photo-1700107648836-3722459adb2c?auto=format&fit=crop&fm=jpg&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&ixlib=rb-4.1.0&q=60&w=3000",
    alt: "Minimal self-care gift box with products inside",
  },
  {
  src: "https://images.pexels.com/photos/17555293/pexels-photo-17555293.jpeg?cs=srgb&dl=pexels-rahibyaqubov-17555293.jpg&fm=jpg",
  alt: "Open spa gift box with visible products inside",
  },
];

export function HomePage() {
  const featured = mockGiftBoxes.slice(0, 3);

  const partners = [
    "Acme Co.",
    "Studio Nova",
    "Bloom & Co.",
    "Urban Lab",
    "Northwind",
    "GiftMate Pro",
  ];

  return (
    <>
      {/* Hero */}
      <Section>
        <div className="home-hero home-hero--dark">
          <div className="home-hero__grid">
            <div className="home-hero__content">
              <p className="home-eyebrow">Choose the box, items & card</p>

              <h1 className="home-hero__title">Create a gift that feels personal.</h1>

              <p className="home-hero__subtitle">
                Build a curated gift box in minutes — premade inspirations or fully custom.
              </p>

              <div className="home-hero__actions">
                <Link to="/create-gift" style={{ textDecoration: "none" }}>
                  <Button type="button">Build a box</Button>
                </Link>

                <Link to="/gift-boxes" style={{ textDecoration: "none" }}>
                  <Button variant="secondary" type="button">
                    Shop premade
                  </Button>
                </Link>
              </div>

              <div className="home-hero__stats">
                <div className="home-hero__stat">
                  <div className="home-hero__statValue">24h</div>
                  <div className="home-hero__statLabel">Fast checkout</div>
                </div>

                <div className="home-hero__stat">
                  <div className="home-hero__statValue">€50+</div>
                  <div className="home-hero__statLabel">Free shipping</div>
                </div>

                <div className="home-hero__stat">
                  <div className="home-hero__statValue">100%</div>
                  <div className="home-hero__statLabel">Personalized</div>
                </div>
              </div>
            </div>

            <div className="home-hero__media">
              <HeroCarousel slides={heroSlides} intervalMs={4500} />
            </div>
          </div>
        </div>
      </Section>

      {/* Premade */}
      <Section>
        <div className="home-band home-band--light">
          <div className="home-row">
            <div>
              <p className="home-eyebrow">Need some inspiration?</p>
              <h2 className="home-h2">Premade gift boxes</h2>
              <p className="home-sectionText">
                Ready-to-ship ideas with a premium look and a simple shopping flow.
              </p>
            </div>

            <Link to="/gift-boxes" style={{ textDecoration: "none" }}>
              <Button variant="secondary" type="button">
                See all
              </Button>
            </Link>
          </div>

          <div className="cards-grid" style={{ marginTop: 18 }}>
            {featured.map((box) => (
              <GiftBoxCard key={box.slug} box={box} />
            ))}
          </div>
        </div>
      </Section>

      {/* Story section: Why + How it works */}
      <Section>
        <div className="home-story home-story--dark">
          <div className="home-story__top">
            <div className="home-story__intro">
              <p className="home-eyebrow">Why GiftMate</p>
              <h2 className="home-h2">A richer gifting experience</h2>
              <p className="home-sectionText home-sectionText--light">
                Elegant visuals, thoughtful selections and a flow that feels premium from start to checkout.
              </p>

              <div className="home-hero__actions">
                <Link to="/create-gift" style={{ textDecoration: "none" }}>
                  <Button type="button">Start building</Button>
                </Link>

                <Link to="/gift-boxes" style={{ textDecoration: "none" }}>
                  <Button variant="secondary" type="button">
                    Explore boxes
                  </Button>
                </Link>
              </div>
            </div>

            <div className="home-whyGrid">
              <div className="home-whyCard">
                <div className="home-whyCard__title">Curated items</div>
                <div className="home-whyCard__text">
                  Pick from selections that work together in one elegant box.
                </div>
              </div>

              <div className="home-whyCard">
                <div className="home-whyCard__title">Made to impress</div>
                <div className="home-whyCard__text">
                  A stronger visual identity with warm, premium presentation.
                </div>
              </div>

              <div className="home-whyCard">
                <div className="home-whyCard__title">Quick & easy</div>
                <div className="home-whyCard__text">
                  Build your gift in a few clicks without losing the personal touch.
                </div>
              </div>
            </div>
          </div>

          <div className="home-story__stepsBlock">
            <p className="home-eyebrow">How it works</p>
            <h3 className="home-story__miniTitle">Three simple steps</h3>

            <div className="home-stepsGrid">
              <div className="home-stepCard">
                <div className="home-step__number">01</div>
                <div className="home-step__title">Choose your path</div>
                <div className="home-step__text">
                  Start with a premade gift box or open the custom builder.
                </div>
              </div>

              <div className="home-stepCard">
                <div className="home-step__number">02</div>
                <div className="home-step__title">Select items</div>
                <div className="home-step__text">
                  Add products that match the occasion, mood and budget.
                </div>
              </div>

              <div className="home-stepCard">
                <div className="home-step__number">03</div>
                <div className="home-step__title">Send a thoughtful gift</div>
                <div className="home-step__text">
                  Review your box, checkout quickly and make it feel personal.
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Corporate */}
      <Section>
        <div className="home-corporate home-corporate--burgundy">
          <div className="home-corporate__grid">
            <div className="home-corporate__content">
              <p className="home-eyebrow">Need gifts in big batches?</p>
              <h2 className="home-h2">Corporate gifts & special projects</h2>
              <p className="home-sectionText home-sectionText--light">
                Perfect for teams, onboarding, events and client appreciation — with a more premium business feel.
              </p>

              <div className="home-hero__actions">
                <Link to="/gift-boxes" style={{ textDecoration: "none" }}>
                  <Button type="button">Explore options</Button>
                </Link>

                <a href="mailto:support@giftmate.com" style={{ textDecoration: "none" }}>
                  <Button variant="secondary" type="button">
                    Contact us
                  </Button>
                </a>
              </div>
            </div>

            <div className="home-corporate__card">
              <div className="home-corporate__cardTitle">Best for</div>

              <div className="home-corporate__list">
                <div className="home-corporate__item">
                  <span className="home-corporate__dot" />
                  <div>
                    <div className="home-corporate__itemTitle">Custom branding</div>
                    <div className="home-corporate__itemText">
                      Add logo notes and curated themes.
                    </div>
                  </div>
                </div>

                <div className="home-corporate__item">
                  <span className="home-corporate__dot" />
                  <div>
                    <div className="home-corporate__itemTitle">Volume friendly</div>
                    <div className="home-corporate__itemText">
                      Designed for small or big batches.
                    </div>
                  </div>
                </div>

                <div className="home-corporate__item">
                  <span className="home-corporate__dot" />
                  <div>
                    <div className="home-corporate__itemTitle">Fast coordination</div>
                    <div className="home-corporate__itemText">
                      Simple brief → quick proposal.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Partners */}
      <Section>
        <div className="home-band home-band--partners">
          <div className="home-sectionHead">
            <p className="home-eyebrow">Our partners</p>
            <h2 className="home-h2">Trusted by teams and creators</h2>
            <p className="home-sectionText">
              A few names that fit the GiftMate spirit.
            </p>
          </div>

          <div className="home-partners">
            {partners.map((partner) => (
              <div key={partner} className="home-partnerPill">
                {partner}
              </div>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}