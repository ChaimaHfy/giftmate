
import { useParams } from "react-router-dom";
import { mockGiftBoxes } from "../../mock/mockGiftBoxes";
import { GiftBoxCard } from "../../components/common/GiftBoxCard";

// Mapping between route slug values and page titles.
const OCCASION_LABELS: Record<string, string> = {
  birthday: "Birthday gifts",
  graduation: "Graduation gifts",
  relax: "Relax & self-care gifts",
};

// Page that displays premade gift boxes filtered by occasion.
export function GiftsByOccasionPage() {
  // Read the occasion slug from the route parameters.
  const params = useParams<{ occasionSlug: string }>();
  const occasionSlug = params.occasionSlug ?? "";

  // Resolve the page title based on the current occasion slug.
  const title = OCCASION_LABELS[occasionSlug] ?? "Gifts";

  // Filter mock gift boxes to keep only those matching the selected occasion.
  const boxes = mockGiftBoxes.filter(
    (box) => box.occasion === occasionSlug
  );

  return (
    <section>
      <h1 className="page-title">{title}</h1>
      <p className="page-subtitle">
        Curated gift boxes for this occasion. In the future these will come
        from the Catalog & Gift Composer services.
      </p>

      {/* Empty state shown when no gift boxes exist for the selected occasion */}
      {boxes.length === 0 && (
        <p>No boxes available for this occasion yet.</p>
      )}

      {/* Responsive grid of gift box cards */}
      {boxes.length > 0 && (
        <div
          style={{
            display: "grid",
            gap: "1rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          }}
        >
          {boxes.map((box) => (
            <GiftBoxCard
              key={box.id}
              box={box}
              onViewDetails={(b) => {
                // Placeholder callback for future detail handling.
                console.log("View details (mock):", b);
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}