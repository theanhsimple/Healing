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
      <Container className="grid items-center gap-8 pt-8 pb-6 md:pt-14 md:pb-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-20 lg:pb-16">
        <div className="animate-on-load">
          <h1 className="font-display text-display-lg font-medium text-balance md:text-display-xl">A Little Game for Two</h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-pretty">
            20 ngày với những câu hỏi nhỏ, câu chuyện đẹp và khoảng lặng dành riêng cho em. Để có lúc được chậm
            lại, hiểu mình hơn và nhận ra rằng giữa những bộn bề, bản thân cũng xứng đáng được yêu thương.
          </p>
          <ul className="mt-5 flex max-w-lg flex-col gap-2 text-sm text-muted">
            <li className="flex gap-2.5">
              <span aria-hidden className="text-accent">✦</span>Một điều nhỏ sẽ mở ra vào 22:00 mỗi tối.
            </li>
            <li className="flex gap-2.5">
              <span aria-hidden className="text-accent">✦</span>Trả lời theo cách em thích: viết vài chữ, chọn emoji hay gửi một bài hát.
            </li>
            <li className="flex gap-2.5">
              <span aria-hidden className="text-accent">✦</span>Lỡ ngày nào cũng không sao, em làm bù lúc nào cũng được.
            </li>
          </ul>
        </div>
        <div className="animate-on-load hidden overflow-hidden rounded-3xl shadow-[0_24px_48px_-28px_rgb(41_40_36/0.35)] [animation-delay:120ms] lg:block">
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
