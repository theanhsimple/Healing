import type { Metadata } from "next";
import { NewChapterApp } from "@/components/new-chapter/new-chapter-app";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "A New Chapter 2027",
  description: "Một lời chúc nhỏ dành cho em, trước khi hai đứa bước sang một năm mới.",
  robots: { index: false, follow: false },
};

/** Special Episode: A New Chapter 2027 — not linked from the menus; opens at 00:00 on 01.01.2027 (UTC+7). */
export default function NewChapterPage() {
  return (
    <main id="main" tabIndex={-1} className="game-light flex-1 bg-game-ivory outline-none">
      <Container className="relative py-12 md:py-20">
        <NewChapterApp />
      </Container>
    </main>
  );
}
