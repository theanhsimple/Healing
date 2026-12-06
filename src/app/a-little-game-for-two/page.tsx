import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { HeroIllustration } from "@/components/game/hero-illustration";
import { JourneyApp } from "@/components/game/journey-app";

export const metadata: Metadata = {
  title: "A Little Game for Two",
  description: "20 Days. 20 Little Moments. One Journey Together.",
  robots: { index: false, follow: false },
};

export default function LittleGamePage() {
  return (
    <main id="main" tabIndex={-1} className="game-light flex-1 bg-game-ivory outline-none">
      <Container className="grid items-center gap-10 pt-10 pb-12 md:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-20 lg:pb-20">
        <div className="animate-on-load">
          <p className="eyebrow text-accent">Little Postcard · Interactive Experience</p>
          <h1 className="mt-4 font-display text-display-xl font-medium text-balance">A Little Game for Two</h1>
          <p className="mt-3 font-display text-xl italic text-muted md:text-2xl">
            20 Days. 20 Little Moments. One Journey Together.
          </p>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-pretty">
            20 ngày với những câu hỏi nhỏ, câu chuyện đẹp và khoảng lặng dành riêng cho em. Để có lúc được chậm
            lại, hiểu mình hơn và nhận ra rằng giữa những bộn bề, bản thân cũng xứng đáng được yêu thương.
          </p>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-pretty">Một điều nhỏ sẽ mở ra vào 22:00 mỗi tối.</p>
          <p className="mt-5 text-sm text-muted">
            Ending: <span className="text-foreground">Christmas Eve · 24.12.2026</span>
          </p>
          <a
            href="#daily-mission"
            className="mt-8 inline-flex h-12 items-center rounded-sm bg-foreground px-6 text-[0.9375rem] font-medium text-surface transition-colors hover:bg-foreground/85"
          >
            Mở nhiệm vụ hôm nay
          </a>
        </div>
        <div className="animate-on-load overflow-hidden rounded-3xl shadow-[0_24px_48px_-28px_rgb(41_40_36/0.35)] [animation-delay:120ms]">
          <HeroIllustration className="block h-auto w-full" />
        </div>
      </Container>

      <section id="journey" aria-label="Hành trình" className="scroll-mt-(--header-height) pb-20 md:pb-28">
        <Container>
          <JourneyApp />
        </Container>
      </section>
    </main>
  );
}
