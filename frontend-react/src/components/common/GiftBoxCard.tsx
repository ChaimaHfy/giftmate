import type { MockGiftBox } from "../../mock/mockGiftBoxes";
import { Link } from "react-router-dom";
import { Card, CardBody } from "../ui/Card";
import { Button } from "../ui/Button";
import { getGiftBoxImage } from "../../utils/giftBoxImages";

// Props accepted by the GiftBoxCard component.
type GiftBoxCardProps = {
  // Gift box data to display inside the card.
  box: MockGiftBox;
  // Optional callback for handling a details action externally.
  onViewDetails?: (box: MockGiftBox) => void;
};

// Reusable card component used to display a single gift box preview.
export function GiftBoxCard({ box }: GiftBoxCardProps) {
  // Resolve the image source for the current gift box.
  const imageSrc = getGiftBoxImage(box);

  return (
    <Card className="gift-box-card">
      {/* Gift box image section */}
      <div className="gift-box-card__imageWrap">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={box.name}
            className="gift-box-card__image"
          />
        ) : (
          // Fallback shown when no image is available
          <div className="gift-box-card__imageFallback">No image</div>
        )}
      </div>

      <CardBody className="gift-box-card__body">
        {/* Top section with box name and formatted price */}
        <div className="gift-box-card__top">
          <h3 className="gift-box-card__title">{box.name}</h3>
          <div className="gift-box-card__price">€ {box.price.toFixed(2)}</div>
        </div>

        {/* Short preview description of the gift box */}
        <p className="gift-box-card__description">{box.shortDescription}</p>

        {/* Action area with link to the gift box details page */}
        <div className="gift-box-card__actions">
          <Link to={`/gift-boxes/${box.slug}`} style={{ textDecoration: "none" }}>
            <Button>View details</Button>
          </Link>
        </div>
      </CardBody>
    </Card>
  );
}