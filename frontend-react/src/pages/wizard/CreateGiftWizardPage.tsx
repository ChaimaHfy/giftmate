import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  suggestGiftBox,
  type GiftWizardPayload,
  type GiftBoxSuggestion,
} from "../../services/api/wizardApi";
import { mockGiftBoxes } from "../../mock/mockGiftBoxes";
import { mockProducts } from "../../mock/mockProducts";
import { Section } from "../../components/ui/Section";
import { Card, CardBody } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

// Page used to generate a suggested gift box based on user preferences.
export function CreateGiftWizardPage() {
  // Form state for the wizard inputs.
  const [occasion, setOccasion] = useState("birthday");
  const [recipientType, setRecipientType] = useState("friend");
  const [budget, setBudget] = useState(30);
  const [interests, setInterests] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Read preselected box slug from URL (?box=...)
  const preselectedSlug = searchParams.get("box") ?? "";

  // Find the premade box selected from the URL, if present.
  const preselectedBox = useMemo(() => {
    if (!preselectedSlug) return null;
    return mockGiftBoxes.find((b) => b.slug === preselectedSlug) ?? null;
  }, [preselectedSlug]);

  // Resolve all products included in the preselected gift box.
  const preselectedProducts = useMemo(() => {
    if (!preselectedBox) return [];
    return mockProducts.filter((p) => preselectedBox.productIds.includes(p.id));
  }, [preselectedBox]);

  useEffect(() => {
    // Prefill wizard fields from the chosen box (if any)
    if (!preselectedBox) return;

    const slug = preselectedBox.slug.toLowerCase();

    // Infer the occasion from the selected box slug.
    if (slug.includes("birthday")) setOccasion("birthday");
    else if (slug.includes("anniversary")) setOccasion("anniversary");
    else if (slug.includes("relax") || slug.includes("self-care")) setOccasion("relax");
    else setOccasion("thankyou");

    // Use the selected box price as the initial suggested budget.
    setBudget(Math.round(preselectedBox.price));

    // Infer interests from the products inside the selected box.
    const inferred = new Set<string>();
    for (const p of preselectedProducts) {
      const name = p.name.toLowerCase();
      if (name.includes("tea")) inferred.add("tea");
      if (name.includes("candle")) inferred.add("candle");
      if (name.includes("relax") || name.includes("wellness")) inferred.add("relax");
    }
    setInterests(Array.from(inferred));
  }, [preselectedBox, preselectedProducts]);

  // Toggle interest in the list (add/remove)
  function toggleInterest(value: string) {
    setInterests((prev) =>
      prev.includes(value) ? prev.filter((i) => i !== value) : [...prev, value],
    );
  }

  // Submit the wizard form and request a gift box suggestion from the backend.
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload: GiftWizardPayload = {
      occasion,
      recipientType,
      budget: Number(budget),
      interests,
    };

    try {
      const suggestion: GiftBoxSuggestion = await suggestGiftBox(payload);
      // Navigate to the suggestion page and pass the generated result through router state.
      navigate("/suggested-box", { state: { suggestion } });
    } catch (err: any) {
      console.error("Error generating gift box:", err);
      setError(err.response?.data?.message ?? "Failed to generate a suggested gift box");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Section>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: 8 }}>Create your gift</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            Choose the occasion, recipient and budget.
          </p>
        </div>

        {/* Show contextual info when the wizard starts from a preselected gift box */}
        {preselectedBox && (
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <Badge variant="accent">Customizing: {preselectedBox.name}</Badge>
            <Link to={`/gift-boxes/${preselectedBox.slug}`} style={{ textDecoration: "none" }}>
              <Button variant="secondary" type="button">Back to box</Button>
            </Link>
          </div>
        )}
      </div>

      {/* Display request errors above the form */}
      {error && <p style={{ color: "red", marginTop: 12 }}>{error}</p>}

      <div style={{ marginTop: 18 }}>
        <Card>
          <CardBody>
            <form onSubmit={handleSubmit}>
              {/* Occasion */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontWeight: 700, marginBottom: 6 }}>
                  Occasion
                </label>
                <select className="input" value={occasion} onChange={(e) => setOccasion(e.target.value)}>
                  <option value="birthday">Birthday</option>
                  <option value="anniversary">Anniversary</option>
                  <option value="relax">Relax</option>
                  <option value="thankyou">Thank you</option>
                </select>
              </div>

              {/* Recipient */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontWeight: 700, marginBottom: 6 }}>
                  Recipient
                </label>
                <select className="input" value={recipientType} onChange={(e) => setRecipientType(e.target.value)}>
                  <option value="friend">Friend</option>
                  <option value="partner">Partner</option>
                  <option value="family">Family</option>
                  <option value="colleague">Colleague</option>
                </select>
              </div>

              {/* Budget */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontWeight: 700, marginBottom: 6 }}>
                  Budget (€)
                </label>
                <Input
                  type="number"
                  min={10}
                  max={200}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  required
                />
              </div>

              {/* Interests */}
              <fieldset style={{ border: "1px solid var(--gm-border)", borderRadius: 12, padding: 12, margin: 0 }}>
                <legend style={{ padding: "0 8px", fontWeight: 800 }}>Interests</legend>

                <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
                  <input
                    type="checkbox"
                    checked={interests.includes("tea")}
                    onChange={() => toggleInterest("tea")}
                  />
                  Tea & infusions
                </label>

                <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
                  <input
                    type="checkbox"
                    checked={interests.includes("candle")}
                    onChange={() => toggleInterest("candle")}
                  />
                  Candles & home scent
                </label>

                <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
                  <input
                    type="checkbox"
                    checked={interests.includes("relax")}
                    onChange={() => toggleInterest("relax")}
                  />
                  Relax & wellness
                </label>
              </fieldset>

              <div style={{ marginTop: 16 }}>
                <Button type="submit" disabled={loading}>
                  {loading ? "Generating suggestion..." : "Generate gift box"}
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      </div>
    </Section>
  );
}