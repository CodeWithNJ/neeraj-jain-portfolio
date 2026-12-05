import { Container } from "@/components/layout/Container";
import { profile } from "@/content/profile";

// Placeholder until the home page ticket. The root layout owns <main>; this owns the page's one h1.
export default function Home() {
  return (
    <Container className="py-16">
      <h1 className="font-serif text-h1 font-semibold">{profile.name}</h1>
    </Container>
  );
}
