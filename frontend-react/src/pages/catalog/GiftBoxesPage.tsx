import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Section } from "../../components/ui/Section";
import { GiftBoxCard } from "../../components/common/GiftBoxCard";
import { mockGiftBoxes } from "../../mock/mockGiftBoxes";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";

// Supported filter values for the gift boxes page.
type OccasionFilter = "all" | "birthday" | "graduation" | "relax";

// Page that displays all premade gift boxes with occasion filters.
export function GiftBoxesPage() {
  // Currently selected occasion filter.
  const [filter, setFilter] = useState<OccasionFilter>("all");

  // Filter gift boxes based on the selected occasion.
  const filtered = useMemo(() => {
    if (filter === "all") return mockGiftBoxes;

    return mockGiftBoxes.filter((b) => {
      const slug = b.slug.toLowerCase();
      if (filter === "birthday") return slug.includes("birthday");
      if (filter === "graduation") return slug.includes("graduation");
      if (filter === "relax") return slug.includes("relax") || slug.includes("self-care");
      return true;
    });
  }, [filter]);

  return (
    <Section>
      <div className="gift-boxes-page">
        <div className="gift-boxes-page__header">
          <div>
            <h1 className="page-title" style={{ marginBottom: 8 }}>Gift boxes</h1>
            <p className="page-subtitle" style={{ marginBottom: 0 }}>
              Browse curated gift boxes and customize them in a few clicks.
            </p>
          </div>

          {/* Shortcut to open the gift creation wizard */}
          <Link to="/create-gift" style={{ textDecoration: "none" }}>
            <Button>Create gift</Button>
          </Link>
        </div>

        <div className="gift-boxes-page__filters">
          {/* Occasion filter buttons */}
          <button
            type="button"
            className={`gift-filter-btn ${filter === "all" ? "gift-filter-btn--active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All
          </button>

          <button
            type="button"
            className={`gift-filter-btn ${filter === "birthday" ? "gift-filter-btn--active" : ""}`}
            onClick={() => setFilter("birthday")}
          >
            Birthday
          </button>

          <button
            type="button"
            className={`gift-filter-btn ${filter === "graduation" ? "gift-filter-btn--active" : ""}`}
            onClick={() => setFilter("graduation")}
          >
            Graduation
          </button>

          <button
            type="button"
            className={`gift-filter-btn ${filter === "relax" ? "gift-filter-btn--active" : ""}`}
            onClick={() => setFilter("relax")}
          >
            Relax &amp; self-care
          </button>

          {/* Result count for the current filter */}
          <span className="gift-boxes-page__results">
            <Badge>{filtered.length} results</Badge>
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="gm-card">
            <h2 style={{ marginTop: 0 }}>No gift boxes found</h2>
            <p className="muted" style={{ marginBottom: 0 }}>
              Try a different filter.
            </p>
          </div>
        ) : (
          <div className="cards-grid gift-boxes-grid">
            {/* Render one card for each filtered gift box */}
            {filtered.map((box) => (
              <GiftBoxCard key={box.slug} box={box} />
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}