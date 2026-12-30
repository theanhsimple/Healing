import type { Metadata } from "next";
import { ListenStats } from "@/components/podcast/listen-stats";
import { Container } from "@/components/ui/container";
import { episodeLabel, publishedEpisodes } from "@/data/podcast";

export const metadata: Metadata = {
  title: "Thống kê lượt nghe",
  robots: { index: false, follow: false },
};

/** Owner-only listening stats. Not linked anywhere; opens with the owner code (?k=). */
export default function ListenStatsPage() {
  const episodes = publishedEpisodes
    .filter((e) => e.audio)
    .map((e) => ({ slug: e.slug, label: episodeLabel(e), title: e.title }));
  return (
    <Container className="pt-14 pb-20 md:pt-20 md:pb-28">
      <p className="eyebrow text-accent">Podcast · Chỉ mình bạn xem</p>
      <h1 className="mt-4 font-display text-display-lg font-medium text-balance">Thống kê lượt nghe</h1>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
        Một lượt nghe được tính khi ai đó nghe ít nhất 30 giây, mỗi thiết bị một lượt cho mỗi tập trong 12 giờ.
        Ẩn danh: không có địa chỉ IP hay vị trí chính xác, vị trí chỉ là quốc gia và múi giờ của máy.
      </p>
      <ListenStats episodes={episodes} />
    </Container>
  );
}
