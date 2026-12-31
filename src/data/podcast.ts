/**
 * "Những điều nhỏ bé — The Little Postcard Project" podcast.
 *
 * Real content (not mock data): concept, 12-episode schedule and the
 * episode 01 narration, taken verbatim from the project's planning
 * conversation (sound / pacing cues and planned timecodes removed). Planning notes, production notes and anything addressed
 * to a specific listener are deliberately not published here.
 * Poster: generated with ChatGPT for this project.
 */
import { asset } from "@/lib/asset";

/** A part of the episode as read aloud — narration only, no production cues. */
export interface ScriptSection {
  label: string;
  paragraphs: string[];
}

export interface PodcastEpisode {
  /** 1, 2, 3 … for the season; a decimal (3.1) is a bonus episode that sits after its parent. */
  number: number;
  /** Short label for bonus episodes, e.g. "Sunday Extra". */
  badge?: string;
  /** A special outside the numbered run: shown as "Tập đặc biệt", never with a number. */
  special?: boolean;
  /** An episode told as a short film instead of an audio track (the film itself is kept in private storage). */
  film?: { poster: string; durationSeconds: number };
  slug: string;
  title: string;
  tagline?: string;
  /** ISO date, Vietnam time */
  airDate: string;
  durationLabel: string;
  /** "published" episodes have a page; "upcoming" are listed only. */
  status: "published" | "upcoming";
  theme?: string;
  keyMessage?: string;
  poster?: { src: string; alt: string; width: number; height: number };
  /** Mixed episode audio (voice + music bed), see scripts/mix-podcast.sh. */
  audio?: { src: string; durationSeconds: number };
  script?: ScriptSection[];
}

export const podcastSeries = {
  title: "Những điều nhỏ bé",
  englishTitle: "The Little Postcard Project",
  description:
    "Những tấm bưu thiếp bằng âm thanh. Mỗi tập mở ra một không gian nhỏ về thiên nhiên, âm nhạc, nghệ thuật, những chuyến đi chưa thực hiện và những điều đáng mong chờ trong tuần mới.",
  intro:
    "Một nơi để đi chậm lại, nghe một câu chuyện, ngắm nhìn thế giới qua một góc khác và nhặt nhạnh vài điều dễ thương trong cuộc sống. Không có bài học nào quá lớn lao — chỉ là những câu chuyện nhỏ, những giai điệu đẹp và đôi khi là một chuyến đi mà chúng ta chưa kịp thực hiện.",
  schedule: "Thứ Ba · Thứ Năm · Chủ Nhật",
  run: "12 tập · 24/11 – 20/12/2026",
  episodeLength: "5–7 phút mỗi tập",
} as const;

/** Splits a passage into paragraphs on blank lines. */
function passage(raw: string): string[] {
  return raw
    .trim()
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

const episode01Script: ScriptSection[] = [
  {
    label: "Mở đầu",
    paragraphs: passage(`

Chào em.

Chào mừng em đến với Những điều nhỏ bé.

Đây là nơi chúng ta dành ra một chút thời gian để đi chậm lại, nghe một câu chuyện, ngắm nhìn thế giới qua một góc khác và nhặt nhạnh vài điều dễ thương trong cuộc sống.

Không có bài học nào quá lớn lao ở đây cả.

Chỉ là những câu chuyện nhỏ, những giai điệu đẹp và đôi khi là một chuyến đi mà chúng ta chưa kịp thực hiện.

Và hôm nay, anh muốn kể em nghe một câu chuyện về nghệ thuật.

Một câu chuyện có tên là...

Nghệ thuật không nghĩ quá nhiều.

`),
  },
  {
    label: "Câu chuyện",
    paragraphs: passage(`
Ngày xửa ngày xưa, trong một con phố nhỏ có một người họa sĩ sống cùng một chú mèo lười và rất nhiều chậu cây xanh.

Căn nhà của anh không rộng lắm, nhưng có một ô cửa sổ rất đẹp. Mỗi buổi sáng, ánh nắng thường len qua rèm cửa, rơi xuống sàn nhà và chiếu lên chiếc giá vẽ đặt cạnh cửa sổ.

Người họa sĩ có một thói quen khá kỳ lạ.

Mỗi sáng, anh đều thức dậy, pha một tách cà phê, kéo ghế ngồi trước tấm canvas trắng và... suy nghĩ.

Anh suy nghĩ xem hôm nay nên vẽ gì.

Nếu vẽ phong cảnh, anh muốn bức tranh phải thật đẹp.

Nếu vẽ chân dung, anh muốn từng đường nét phải thật hoàn hảo.

Nếu vẽ một bông hoa, anh lại lo rằng màu sắc mình chọn không đủ tinh tế.

Thế là ngày này qua ngày khác, tấm canvas vẫn trắng tinh.

Có hôm anh ngồi trước nó ba tiếng đồng hồ mà chẳng vẽ nổi một nét.

Chú mèo nằm bên cạnh, thỉnh thoảng ngáp một cái rồi ngủ tiếp. Có lẽ nó cũng chẳng hiểu tại sao con người lại có thể dành cả buổi sáng chỉ để nhìn một tấm vải trắng.

Một ngày nọ, người bạn thân ghé thăm.

Thấy anh vẫn đang ngồi trầm ngâm trước giá vẽ, người bạn hỏi:

"Này, cậu định vẽ gì thế?"

Người họa sĩ trả lời:

"Tớ cũng chưa biết. Tớ đang nghĩ xem nên vẽ gì để thật đẹp."

Người bạn nhìn tấm canvas rồi nhìn anh, sau đó bật cười:

"Hay là cậu thử vẽ một thứ gì đó trước khi nghĩ xem nó có đẹp hay không?"

Người họa sĩ im lặng một lúc.

Câu nói ấy nghe có vẻ đơn giản đến mức buồn cười.

Nhưng sáng hôm sau, anh quyết định thử.

Anh cầm cọ, nhúng vào màu vàng và đặt một nét thật nhẹ lên tấm canvas.

Chỉ một vệt vàng.

Anh nhìn nó một lúc rồi mỉm cười.

Sau đó, anh vẽ thêm một chiếc lá xanh, một ô cửa sổ, vài đám mây và một chú chim đang đậu trên mái nhà đối diện.

Bức tranh chẳng có chủ đề gì đặc biệt.

Màu sắc cũng chẳng theo một quy tắc nào.

Nhưng lần đầu tiên sau rất lâu, anh cảm thấy vui khi ngồi trước giá vẽ.

Anh nhận ra mình đã dành quá nhiều thời gian để tưởng tượng về một bức tranh hoàn hảo đến mức quên mất niềm vui của việc vẽ.

Và có lẽ, điều thú vị nhất của nghệ thuật không nằm ở việc tạo ra một kiệt tác.

Đôi khi, nó chỉ đơn giản là được tự do tạo ra một thứ gì đó bằng chính cảm xúc của mình.

`),
  },
  {
    label: "Suy ngẫm",
    paragraphs: passage(`
Anh nghĩ cuộc sống của chúng ta đôi khi cũng giống như tấm canvas của người họa sĩ ấy.

Có những ngày mình suy nghĩ quá nhiều về những điều chưa xảy ra.

Tự hỏi liệu mình đã làm đúng chưa, liệu lựa chọn hôm nay có tốt không, liệu tương lai sẽ đi về đâu.

Có những lúc mình nhìn cuộc sống của người khác rồi vô thức đem bản thân ra so sánh.

Thấy ai đó đang tiến về phía trước thật nhanh, mình lại tự hỏi tại sao bản thân vẫn còn ở đây.

Rồi mình cố gắng lên kế hoạch cho mọi thứ, muốn mọi chuyện phải diễn ra đúng như những gì đã hình dung.

Nhưng cuộc sống đâu phải lúc nào cũng vận hành theo một bản phác thảo.

Có những điều đẹp đẽ chỉ xuất hiện khi mình không cố gắng sắp xếp chúng.

Như một buổi chiều tình cờ gặp được một quán cà phê dễ thương.

Một bản nhạc cũ bất chợt vang lên đúng lúc mình cần nghe.

Một chuyến xe đi qua con đường có hàng cây đang thay lá.

Hay đơn giản là một ngày thức dậy, thấy trời rất xanh và tự nhiên cảm thấy hôm nay thật đáng yêu.

Anh nghĩ mình không nhất thiết phải biến mỗi ngày thành một hành trình chinh phục điều gì đó.

Không phải ngày nào cũng cần có thành tựu đáng kể.

Đôi khi, mình chỉ cần cho phép bản thân tận hưởng một vài điều nhỏ bé.

Nghe một bản nhạc mình thích.

Ngắm một bông hoa đang nở.

Mua một bó hoa nhỏ về đặt cạnh cửa sổ.

Hoặc dành buổi tối để chẳng cần giải quyết thêm điều gì.

Bởi vì cuộc sống không chỉ được tạo nên từ những cột mốc lớn lao.

Nó còn được tạo nên từ hàng nghìn khoảnh khắc nhỏ mà đôi khi mình vô tình đi qua quá nhanh.

Và có lẽ, chúng ta cũng nên học cách đối xử với cuộc sống giống như người họa sĩ kia.

Đừng đợi đến khi có một ý tưởng thật hoàn hảo mới bắt đầu.

Đừng đợi đến khi mọi thứ thật ổn mới cho phép mình vui.

Cứ thử một chút, trải nghiệm một chút, đôi khi làm những điều chẳng có mục đích gì đặc biệt.

Biết đâu, chính những điều tưởng chừng ngẫu nhiên ấy lại tạo nên một bức tranh rất đẹp.
`),
  },
  {
    label: "Lời kết",
    paragraphs: passage(`

À, và nếu hôm nay em vẫn còn vài điều chưa giải quyết xong, cũng chẳng sao đâu.

Ngày mai mặt trời vẫn sẽ mọc, những chiếc lá vẫn tiếp tục xanh, và thế giới vẫn còn rất nhiều điều thú vị đang chờ mình khám phá.

Đừng vội biến mỗi ngày thành một bài kiểm tra xem mình đã sống tốt đến đâu.

Thỉnh thoảng, hãy cứ sống như một người đang vẽ tranh.

Chọn một màu mình thích, vẽ một nét mình muốn và tận hưởng khoảng thời gian mình đang có.

Anh hy vọng em sẽ tìm thấy niềm vui trong những điều thật bình thường.

Và nếu có thể, hãy dành cho mình một chút thời gian để làm điều gì đó chỉ vì em thích.

Không cần lý do.

Không cần phải thật giỏi.

Cũng không cần ai công nhận.

Chỉ cần em thấy vui là được.


Cảm ơn em đã dành thời gian lắng nghe câu chuyện hôm nay.

Hẹn gặp lại em trong tấm bưu thiếp tiếp theo, vào thứ Năm nhé.

Chúc em có một buổi tối thật dịu dàng.

`),
  },
];

const upcoming = (
  number: number,
  slug: string,
  title: string,
  airDate: string,
  tagline?: string,
): PodcastEpisode => ({ number, slug, title, airDate, tagline, durationLabel: "5–7 phút", status: "upcoming" });

const episode02Script: ScriptSection[] = [
  {
    label: "Mở đầu",
    paragraphs: passage(`
Chào em.

Hôm nay, anh muốn kể em nghe một câu chuyện hơi kỳ lạ một chút.

Một câu chuyện xảy ra ở nơi rất xa chúng ta, trên bầu trời rộng lớn.

Ở đó có hai người bạn.

Một người thích xuất hiện thật rực rỡ, khiến mọi thứ trở nên sáng bừng.

Người còn lại thì thích sự yên tĩnh, thường chỉ bước ra khi thế giới đã bắt đầu nghỉ ngơi.

Họ rất khác nhau.

Và điều thú vị là... họ chưa bao giờ thực sự có thời gian ngồi xuống trò chuyện với nhau.

Cho đến một ngày nọ.
`),
  },
  {
    label: "Câu chuyện",
    paragraphs: passage(`
Trên bầu trời có một quy tắc rất kỳ lạ.

Mặt Trời chỉ được làm việc vào ban ngày.

Còn Mặt Trăng thì chỉ được xuất hiện vào ban đêm.

Hai người thay phiên nhau, giống như một chiếc đồng hồ khổng lồ của vũ trụ.

Mặt Trời rất tự hào về công việc của mình.

Mỗi sáng, anh thức dậy, vươn vai một cái thật dài rồi bắt đầu chiếu sáng khắp nơi.

Anh làm những bông hoa thức giấc, giúp những chú chim tìm đường bay, hong khô những giọt sương còn đọng trên lá.

Anh thích nhìn thấy mọi thứ chuyển động.

Thích những con đường đông đúc, những cánh đồng vàng, những ô cửa sổ mở ra đón ánh sáng.

Mặt Trời thường nghĩ:

"Thật tuyệt khi mình có thể khiến cả thế giới trở nên sống động như thế này."

Mặt Trăng thì hoàn toàn ngược lại.

Cô thích những khoảng lặng.

Thích nhìn những mái nhà đã tắt đèn, những con đường vắng người và những ô cửa sổ nhỏ còn sáng trong đêm.

Cô không cần làm mọi thứ rực rỡ.

Chỉ cần một chút ánh sáng dịu dàng để những người đang đi muộn có thể nhìn thấy con đường phía trước.

Mặt Trăng thường nghĩ:

"Thật tuyệt khi thế giới có thể nghỉ ngơi một chút."

Vì quá khác nhau nên hai người chưa bao giờ hiểu rõ công việc của nhau.

Mặt Trời cho rằng Mặt Trăng hơi lười biếng.

Còn Mặt Trăng nghĩ Mặt Trời có vẻ quá ồn ào.

Một hôm, trong lúc Mặt Trời chuẩn bị đi ngủ và Mặt Trăng đang chờ đến lượt mình xuất hiện, cả hai tình cờ gặp nhau ở một khoảng trời rất xa.

Mặt Trời nhìn Mặt Trăng rồi hỏi:

"Em làm gì cả đêm vậy? Có phải chỉ đứng đó ngắm sao không?"

Mặt Trăng bật cười.

"Thế còn anh? Anh có biết mọi người cảm thấy thế nào khi trời nắng quá lâu không?"

Mặt Trời hơi ngạc nhiên.

Anh chưa từng nghĩ đến điều đó.

Mặt Trăng kể rằng có những người thích đi dạo dưới ánh trăng, có những người ngồi bên cửa sổ nghe nhạc, và cũng có những người chỉ thực sự cảm thấy bình yên khi màn đêm buông xuống.

Mặt Trời lắng nghe.

Anh kể cho Mặt Trăng nghe về những đứa trẻ thích chạy trên bãi cỏ, những người nông dân chờ ánh nắng để làm việc, và những buổi sáng mà chỉ cần một tia nắng nhỏ cũng đủ khiến ai đó mỉm cười.

Lần đầu tiên, cả hai nhận ra công việc của mình đều có ý nghĩa.

Chỉ là mỗi người mang đến một điều khác nhau.

Mặt Trời nghĩ một lúc rồi nói:

"Vậy ra không phải ai cũng thích ánh sáng giống anh."

Mặt Trăng mỉm cười:

"Và cũng không phải ai cũng muốn sống trong bóng tối giống em."

Hai người nhìn nhau.

Rồi cùng bật cười.

Từ hôm đó, Mặt Trời không còn nghĩ Mặt Trăng lười biếng nữa.

Còn Mặt Trăng cũng không thấy Mặt Trời quá ồn ào.

Họ hiểu rằng thế giới cần cả những ngày rực rỡ và những đêm yên tĩnh.

Và rằng, đôi khi, điều đẹp nhất không phải là trở thành người giống nhau.

Mà là biết dành một khoảng trời cho sự khác biệt của người kia.
`),
  },
  {
    label: "Suy ngẫm",
    paragraphs: passage(`
Anh nghĩ câu chuyện này cũng giống như những mối quan hệ trong cuộc sống.

Có những người thích nói chuyện thật nhiều.

Có những người cần một khoảng lặng trước khi chia sẻ điều gì đó.

Có người thích đi thật xa, khám phá những nơi chưa từng đến.

Có người chỉ muốn ở trong một căn phòng nhỏ, nghe bản nhạc quen thuộc và tận hưởng buổi tối của mình.

Đôi khi, vì không hiểu sự khác biệt ấy, chúng ta dễ nghĩ rằng người kia không quan tâm.

Một người im lặng, người còn lại nghĩ rằng mình đang bị bỏ quên.

Một người cần thời gian riêng, người còn lại lại cảm thấy khoảng cách đang lớn dần.

Nhưng có lẽ, không phải lúc nào sự khác biệt cũng là dấu hiệu của việc xa nhau.

Đôi khi, nó chỉ đơn giản là cách mỗi người cảm nhận và sống với thế giới.

Anh nghĩ điều quan trọng không phải là cố gắng khiến người kia trở nên giống mình.

Mà là học cách hiểu điều gì khiến họ cảm thấy dễ chịu.

Nếu một người thích ánh nắng, hãy cùng họ đi dạo vào buổi sáng.

Nếu một người thích màn đêm, có thể ngồi bên cạnh họ một lúc, nghe một bản nhạc thật nhẹ.

Không cần phải làm mọi thứ giống nhau.

Chỉ cần đủ tò mò để tìm hiểu thế giới của nhau.

Và đủ dịu dàng để không bắt người kia phải thay đổi chỉ vì họ khác mình.

Bởi vì có những mối quan hệ đẹp không phải vì hai người luôn ở cạnh nhau.

Mà vì dù mỗi người có một nhịp sống riêng, họ vẫn biết rằng mình được trân trọng.
`),
  },
  {
    label: "Lời kết",
    paragraphs: passage(`
Nếu hôm nay em gặp một người có cách nghĩ khác mình, có lẽ em có thể thử nhìn thế giới từ phía họ một chút.

Biết đâu, điều khiến em thấy khó hiểu lại là điều rất tự nhiên đối với họ.

Và biết đâu, khi hiểu thêm một chút, mình sẽ thấy thế giới rộng hơn rất nhiều.

Anh mong em luôn có những người khiến em cảm thấy được là chính mình.

Những người không cần em phải rực rỡ mỗi ngày.

Cũng không cần em phải luôn vui vẻ hay luôn mạnh mẽ.

Những người có thể ngồi cạnh em trong một buổi tối yên tĩnh, chẳng cần nói gì nhiều, nhưng vẫn khiến em cảm thấy dễ chịu.

Cảm ơn em đã lắng nghe câu chuyện hôm nay.

Hẹn gặp em trong tấm bưu thiếp tiếp theo, vào Chủ nhật nhé.

Chúc em một đêm thật bình yên.
`),
  },
];

const episode03Script: ScriptSection[] = [
  {
    label: "Mở đầu",
    paragraphs: passage(`
Nếu có một ngày được gửi đến tận cửa nhà em…

Một ngày không có lịch trình.

Không có cuộc hẹn phải nhớ.

Không có điều gì cần hoàn thành trước khi mặt trời lặn.

Em nghĩ ngày ấy sẽ trông như thế nào?

Có lẽ nó sẽ bắt đầu bằng một buổi sáng có nắng.

Một vệt nắng rất dài, nằm trên sàn nhà như thể ai đó vừa vô tình đánh rơi một dải lụa vàng.

Ngoài cửa sổ, bầu trời xanh đến mức những đám mây trông giống như đang trôi chậm hơn mọi ngày.

Và chiếc đồng hồ…

Hôm nay, chiếc đồng hồ có vẻ hơi lười.

Kim phút cứ đi được một đoạn lại dừng lại ngắm trời.

Kim giờ thì chẳng vội vàng gì.

Còn kim giây, sau khi chạy quanh mặt số suốt cả tuần, quyết định nghỉ một vòng.

Thế là ngày Chủ nhật bắt đầu.

Không bằng tiếng chuông báo thức.

Mà bằng một khoảng nắng rất nhẹ.
`),
  },
  {
    label: "Buổi sáng",
    paragraphs: passage(`
Buổi sáng ấy có mùi bánh mì mới nướng.

Có tiếng nước chảy trong căn bếp.

Có một tách cà phê đặt cạnh cửa sổ, khói bay lên thành những hình thù kỳ lạ.

Lúc đầu, khói trông giống một chiếc thuyền.

Rồi giống một con cá.

Cuối cùng, nó biến thành một đám mây nhỏ và tan mất.

Nếu nhìn đủ lâu, có lẽ em sẽ thấy cả bầu trời đang nằm gọn trong tách cà phê của mình.

Một chiếc lá ngoài ban công khẽ rung.

Một chú chim đậu trên dây điện, nghiêng đầu nhìn xuống phố.

Không biết nó đang tìm gì.

Có thể là một hạt bánh.

Cũng có thể chỉ đang xem hôm nay thế giới có gì mới.

Ở một nơi nào đó, một chiếc xe buýt vừa rời bến.

Một người đi ngang qua con đường quen thuộc.

Một cửa tiệm kéo cánh cửa sắt lên, để ánh sáng tràn vào bên trong.

Mọi thứ vẫn đang diễn ra.

Chỉ là không có gì thúc giục em phải chạy theo.
`),
  },
  {
    label: "Hành trình nhỏ",
    paragraphs: passage(`
Đến gần trưa, ngày Chủ nhật bắt đầu có những điều hơi kỳ lạ.

Một chiếc lá vàng rơi xuống mặt đường.

Nó không rơi thẳng xuống.

Nó xoay một vòng.

Rồi thêm một vòng nữa.

Sau đó, gió đẩy nó đi qua ba viên gạch, dừng lại trước một chiếc giày, rồi tiếp tục hành trình như thể đang có một chuyến đi rất quan trọng.

Có lẽ chiếc lá đang đến một nơi mà nó chưa từng biết.

Một nơi có những chiếc lá khác.

Một nơi có ánh nắng đẹp hơn.

Hoặc đơn giản, nó chỉ muốn đi thêm một đoạn.

Ở phía bên kia con phố, một đám mây trôi qua mái nhà.

Bóng của nó chạy trên mặt đất, lướt qua hàng cây, qua một chiếc ghế đá, qua bức tường màu trắng.

Trong vài giây, cả con phố như được phủ một lớp bóng mát mềm mại.

Rồi đám mây đi mất.

Nắng lại trở về.

Có những điều chỉ xuất hiện trong một khoảnh khắc rất ngắn.

Nếu không nhìn thấy, chúng ta cũng chẳng biết mình đã bỏ lỡ điều gì.

Nhưng nếu tình cờ bắt gặp…

Thì cũng giống như vừa nhận được một món quà nhỏ.

Không có giấy gói.

Không có lời chúc.

Chỉ là một khoảnh khắc đẹp, tự nhiên đến rồi tự nhiên đi.
`),
  },
  {
    label: "Buổi chiều",
    paragraphs: passage(`
Buổi chiều là khoảng thời gian mà ngày Chủ nhật trở nên dịu dàng nhất.

Ánh nắng bắt đầu chuyển màu.

Những chiếc bóng dài hơn.

Tiếng phố xá cũng nhỏ lại một chút.

Có thể em đang nằm trên ghế sofa.

Một cuốn sách mở ở trang giữa.

Một bản nhạc đang phát đến đoạn điệp khúc.

Và rồi, chẳng hiểu vì sao, em ngủ quên.

Giấc ngủ ấy không dài.

Chỉ đủ để khi tỉnh dậy, em thấy căn phòng đã đổi màu.

Ánh sáng vàng hơn.

Không khí mát hơn.

Và bài hát vẫn đang tiếp tục, nhưng đã sang một bài khác.

Có lẽ đó là một trong những cảm giác dễ chịu nhất của ngày nghỉ.

Khi em không cần phải nhớ mình đã ngủ bao lâu.

Không cần phải tiếc vì thời gian trôi qua.

Bởi trong khoảnh khắc ấy, thời gian không phải thứ cần được sử dụng cho thật hiệu quả.

Nó chỉ đơn giản là đang ở đó.

Giống như ánh nắng.

Giống như tiếng nhạc.

Giống như một buổi chiều không có kế hoạch, nhưng vẫn đầy những điều nhỏ bé.
`),
  },
  {
    label: "Buổi tối",
    paragraphs: passage(`
Rồi ngày Chủ nhật bắt đầu khép lại.

Bầu trời chuyển sang màu cam nhạt.

Những ô cửa sổ lần lượt sáng đèn.

Một vài chiếc xe chạy qua con đường đã quen.

Ở đâu đó, có tiếng bát đũa chạm nhau trong căn bếp.

Có mùi thức ăn nóng.

Có một bài hát cũ vang lên từ căn phòng bên cạnh.

Ngày hôm ấy chẳng có điều gì quá đặc biệt.

Không có chuyến đi xa.

Không có một thành tựu lớn.

Không có câu chuyện nào đủ dài để kể lại với tất cả mọi người.

Nhưng nếu gom những khoảnh khắc nhỏ trong ngày lại…

Một vệt nắng buổi sáng.

Một tách cà phê.

Chiếc lá vàng trên đường.

Một giấc ngủ trưa.

Và ánh đèn vừa bật lên khi trời tối.

Có lẽ chúng sẽ tạo thành một tấm bưu thiếp rất đẹp.

Một tấm bưu thiếp không cần viết quá nhiều chữ.

Chỉ cần ở góc dưới cùng, có một dòng nhỏ:

“Ngày Chủ nhật, trời đẹp.”
`),
  },
  {
    label: "Lời kết",
    paragraphs: passage(`
Có những ngày chúng ta sẽ nhớ rất lâu.

Những ngày có một điều gì đó lớn lao xảy ra.

Một chuyến đi đáng nhớ.

Một cuộc gặp gỡ đặc biệt.

Một cột mốc mà mình đã chờ đợi từ rất lâu.

Nhưng cũng có những ngày chẳng có gì để đánh dấu.

Chúng đi qua rất nhẹ.

Nhẹ đến mức đôi khi ta không nhận ra mình đã có một ngày dễ chịu.

Và có lẽ, không phải ngày nào cũng cần trở thành một câu chuyện thật lớn.

Đôi khi, chỉ cần có nắng.

Có một điều gì đó ngon lành để ăn.

Có một bài hát khiến mình muốn nghe thêm lần nữa.

Có một buổi chiều được trôi qua theo cách riêng của nó.

Thế là đủ để ngày hôm ấy trở nên đáng nhớ.

Nếu hôm nay em chưa làm được điều gì đặc biệt…

Thì cũng không sao.

Có thể em đã có một ngày rất đẹp.

Chỉ là vẻ đẹp ấy không nằm ở điều gì lớn lao.

Nó nằm trong những khoảnh khắc nhỏ mà em đã đi qua.

Và nếu ngày mai lại bắt đầu với thật nhiều việc phải làm…

Mong rằng em vẫn nhớ đến một chiếc lá vàng đang xoay trong gió.

Một vệt nắng nằm trên sàn nhà.

Và một ngày Chủ nhật đã từng chậm rãi đến thế.

Chúc em một buổi tối thật dễ chịu.

Hẹn gặp em ở chiếc postcard tiếp theo.

A little pause. A little piece of you.
`),
  },
];

const episode031Script: ScriptSection[] = [
  {
    label: "Mở đầu",
    paragraphs: passage(`
Có một con phố mà mỗi tối, khi trời vừa tối, những ngọn đèn trong nhà sẽ lần lượt sáng lên.

Đèn ở tiệm bánh.

Đèn trong căn phòng có chiếc đàn piano.

Đèn trên ban công nơi người ta thường trồng những chậu hoa nhỏ.

Và ở cuối con phố, có một ô cửa sổ luôn sáng muộn hơn tất cả.

Không ai biết vì sao.

Người đi ngang qua chỉ thấy ánh đèn vàng dịu dàng nằm sau lớp rèm mỏng, giống như một ngôi sao nhỏ đã chọn ở lại mặt đất.

Cho đến một tối, người ta nhận ra…

Ngọn đèn ấy không sáng nữa.
`),
  },
  {
    label: "Câu chuyện",
    paragraphs: passage(`
Tối hôm đó, con phố có vẻ tối hơn thường lệ.

Tiệm bánh đã đóng cửa.

Căn phòng có chiếc đàn piano cũng tắt đèn.

Những chậu hoa trên ban công nằm im trong bóng tối.

Chỉ còn ô cửa sổ cuối phố, nơi ánh đèn đã không còn xuất hiện.

Một vài người đi ngang chậm lại.

Có người nhìn lên.

Có người tự hỏi liệu trong căn nhà ấy có chuyện gì không.

Nhưng chẳng ai biết phải làm gì.

Đêm tiếp tục trôi.

Gió thổi qua những mái nhà.

Một chiếc lá khô lăn trên vỉa hè.

Rồi từ phía bên kia con phố, có một ngọn đèn nhỏ được bật lên.

Không phải ở ô cửa sổ cuối phố.

Mà ở căn nhà đối diện.

Một lúc sau, thêm một ngọn đèn nữa sáng lên.

Rồi thêm một ngọn.

Chẳng ai hẹn trước.

Chẳng ai bảo ai.

Nhưng từng ô cửa sổ trên con phố bắt đầu sáng lên, như thể những vì sao đang lần lượt thức dậy.

Ánh sáng không đủ mạnh để xua hết bóng tối.

Nhưng nó đủ để con phố không còn cô đơn.

Sáng hôm sau, ô cửa sổ cuối phố vẫn đóng.

Đến chiều, một cánh cửa mở ra.

Một chậu hoa nhỏ được đặt bên bậc thềm.

Và tối hôm ấy, ngọn đèn vàng lại sáng.

Không ai hỏi vì sao nó đã tắt.

Không ai hỏi chuyện gì đã xảy ra.

Những ô cửa sổ khác cũng không tắt đi.

Chúng cứ sáng như vậy, thêm một lúc lâu.
`),
  },
  {
    label: "Suy ngẫm",
    paragraphs: passage(`
Có lẽ, đôi khi chúng ta không cần một ai đó đến và làm mọi chuyện trở nên tốt đẹp ngay lập tức.

Có những ngày, điều dễ chịu nhất chỉ là biết rằng ngoài kia vẫn có một ánh đèn đang sáng.

Một người nhớ đến mình.

Một tin nhắn đến đúng lúc.

Một lời hỏi thăm không cần phải trả lời ngay.

Hay chỉ là cảm giác rằng, dù hôm nay mình hơi lặng im, thế giới vẫn dành cho mình một chỗ nhỏ.

Không phải mọi ánh sáng đều cần phải thật rực rỡ.

Có những ánh sáng chỉ cần đủ dịu dàng để người khác biết rằng…

Họ không phải đi qua đêm tối một mình.
`),
  },
  {
    label: "Lời kết",
    paragraphs: passage(`
Nếu tối nay em đang ở trong một căn phòng yên tĩnh,

Mong rằng có một ngọn đèn nhỏ khiến em thấy dễ chịu.

Có thể là ánh đèn trên bàn.

Có thể là ánh sáng từ màn hình điện thoại.

Hoặc có thể là một người đang nghĩ đến em, dù không nói ra thành lời.

Và nếu em tình cờ trở thành ngọn đèn của ai đó,

Mong rằng em cũng nhớ giữ lại một chút ánh sáng cho chính mình.

Chúc em một tối Chủ nhật bình yên.

Một đêm không cần quá nhiều điều xảy ra.

Chỉ cần có một nơi để trở về,

Và một ánh sáng nhỏ vẫn chờ em ở đó.

Hẹn gặp em ở chiếc postcard tiếp theo.

A little pause. A little piece of you.
`),
  },
];

const episode04Script: ScriptSection[] = [
  {
    label: "Mở đầu",
    paragraphs: passage(`
Có một cơn mưa nhỏ ghé qua khu vườn vào cuối buổi chiều.

Mưa không lớn.

Chỉ đủ làm những chiếc lá xanh hơn một chút, làm mặt đường lấp lánh, và để lại vài vũng nước trong veo dưới hiên nhà.

Ở góc sân, có một chiếc thuyền giấy nằm cạnh chậu hoa.

Chiếc thuyền được gấp từ một trang giấy màu kem.

Trên thân thuyền có một dòng chữ viết bằng bút chì:

Chúc bạn có một chuyến đi thật vui.

Không ai biết chiếc thuyền ấy được gấp từ khi nào.

Nhưng khi những giọt mưa cuối cùng rơi xuống, nó khẽ trôi đi.
`),
  },
  {
    label: "Câu chuyện",
    paragraphs: passage(`
Chiếc thuyền giấy bắt đầu chuyến đi của mình từ một vũng nước nhỏ bên cạnh bậc thềm.

Nước đưa nó đi qua những viên gạch đỏ.

Qua một chiếc lá bàng vừa rụng.

Rồi chậm rãi trôi vào khu vườn.

Ở đó, chiếc thuyền gặp một chiếc lá xanh đang nằm trên mặt nước.

Chiếc lá hỏi:

“Bạn đi đâu vậy?”

Chiếc thuyền đáp:

“Mình cũng chưa biết nữa.”

Chiếc lá khẽ xoay một vòng.

“Vậy thì đi cùng mình một đoạn nhé.”

Thế là chiếc thuyền tiếp tục trôi.

Nước trong khu vườn rất hiền.

Nó không đưa chiếc thuyền đi quá nhanh.

Thỉnh thoảng, một cơn gió nhẹ thổi qua, làm chiếc thuyền nghiêng sang bên này rồi lại bên kia.

Những giọt nước đọng trên thành thuyền lấp lánh như những viên ngọc nhỏ.

Ở cuối khu vườn, có một chiếc cầu gỗ.

Dưới cầu, nước chảy qua một khe đá hẹp.

Chiếc thuyền giấy hơi mắc lại.

Nó đứng yên một lúc, không biết phải làm thế nào.

Rồi một chiếc lá khác trôi đến.

Chiếc lá chạm nhẹ vào mạn thuyền.

Chiếc thuyền xoay một vòng.

Và thế là nó đi qua được.

Phía bên kia chiếc cầu, khu vườn mở ra một khoảng trời rộng hơn.

Mưa đã tạnh.

Những đám mây màu xám nhạt đang trôi về phía xa.

Trên mặt nước, ánh chiều còn sót lại nằm thành những vệt vàng dài.

Chiếc thuyền giấy trôi qua một bụi hoa nhỏ.

Một con chuồn chuồn đậu xuống chiếc lá bên cạnh.

Nó có đôi cánh trong suốt, mỏng như hai mảnh kính.

Chiếc thuyền muốn hỏi con chuồn chuồn rằng phía trước còn bao xa.

Nhưng con chuồn chuồn đã bay đi mất.

Chỉ để lại một vòng tròn rất nhỏ trên mặt nước.

Một lúc sau, chiếc thuyền đến một hồ nước.

Hồ nằm giữa khu vườn, dưới một cây liễu già.

Nước ở đây rộng và yên.

Chiếc thuyền giấy không còn trôi nhanh nữa.

Nó cứ nằm trên mặt hồ, nhẹ nhàng đung đưa theo những gợn sóng.

Bầu trời phản chiếu xuống nước.

Một đám mây trắng đi ngang qua.

Chiếc thuyền nhìn thấy bóng mình bên dưới.

Nó có một chiếc bóng dài, hơi méo, nhưng rất đẹp.

Rồi trời tối dần.

Những ngọn đèn trong khu vườn lần lượt sáng lên.

Một chiếc đèn bên cửa sổ.

Một chiếc đèn ở lối đi.

Và một chiếc đèn nhỏ gần bờ hồ.

Ánh sáng rơi xuống mặt nước, chạm vào chiếc thuyền giấy.

Chiếc thuyền không biết mình đã đi xa đến đâu.

Nó cũng không biết ngày mai sẽ trôi về hướng nào.

Nhưng đêm ấy, mặt hồ rất yên.

Và chiếc thuyền được nằm dưới bầu trời đầy sao.

Sáng hôm sau, người chăm vườn đi dọc bờ hồ.

Ông nhìn thấy chiếc thuyền giấy đang nằm cạnh một chiếc lá sen.

Ông nhẹ nhàng nhặt nó lên.

Thân thuyền đã hơi mềm.

Một góc giấy bị cong.

Nhưng dòng chữ bằng bút chì vẫn còn đọc được.

Chúc bạn có một chuyến đi thật vui.

Người chăm vườn mỉm cười.

Ông đặt chiếc thuyền lên chiếc bàn gỗ dưới mái hiên, bên cạnh một bình hoa nhỏ.

Nắng buổi sáng đi qua khu vườn.

Một con chim sẻ đậu xuống hàng rào.

Và ở đâu đó, một cơn mưa khác đang bắt đầu hình thành trên những đám mây xa.
`),
  },
  {
    label: "Suy ngẫm",
    paragraphs: passage(`
Có những chuyến đi rất nhỏ.

Nhỏ đến mức chẳng ai nghĩ rằng chúng là một chuyến đi.

Một chiếc thuyền giấy trôi qua khu vườn.

Một chiếc lá đi theo dòng nước.

Một cơn mưa ghé qua mái nhà rồi lại rời đi.

Nhưng trong những điều bé xíu ấy, vẫn có cả một bầu trời.

Có những cuộc gặp gỡ chỉ kéo dài vài phút.

Có những nơi mình chỉ đi qua một lần.

Và có những buổi chiều, dù chẳng có gì đặc biệt xảy ra, vẫn khiến mình nhớ mãi.

Có lẽ vì thế mà đôi khi, những điều đẹp nhất không cần phải ở lại thật lâu.

Chỉ cần chúng đã từng ghé qua.
`),
  },
  {
    label: "Lời kết",
    paragraphs: passage(`
Nếu hôm nay em có một ngày hơi dài,

Mong rằng tối nay em sẽ có một khoảng thời gian thật dễ chịu.

Có thể là một bản nhạc nhỏ.

Một cốc nước ấm.

Hay vài phút ngồi bên cửa sổ, nhìn trời chuyển màu.

Và nếu ngoài kia có một cơn mưa,

Mong em sẽ nghe thấy tiếng mưa thật khẽ.

Như một chiếc thuyền giấy đang đi qua khu vườn.

Không vội vàng.

Không cần biết mình sẽ đến đâu.

Chỉ nhẹ nhàng trôi qua một buổi chiều.

Chúc em ngủ ngon.

Hẹn gặp em ở chiếc postcard tiếp theo.

A little pause. A little piece of you.
`),
  },
];

const episode05Script: ScriptSection[] = [
  {
    label: "Mở đầu",
    paragraphs: passage(`
Ở cuối một con phố nhỏ,

có một tiệm may chỉ mở cửa vào những ngày có gió.

Trước cửa tiệm treo một chiếc chuông bằng thủy tinh.

Mỗi khi gió ghé qua,

chuông lại ngân lên một tiếng rất khẽ.

Người trong phố kể rằng,

ông chủ tiệm có thể may được mọi thứ dành cho gió.

Áo cho những cơn gió mùa xuân,

khăn cho những cơn gió lạnh đầu đông,

và cả những chiếc túi nhỏ

để gió mang theo hương hoa đi khắp nơi.

Nhưng có một cơn gió nhỏ,

đã đi qua tiệm rất nhiều lần

mà chưa bao giờ dừng lại.

Cho đến một ngày…
`),
  },
  {
    label: "Cơn gió không biết mệt",
    paragraphs: passage(`
Cơn gió ấy sống ở một khu vườn nằm phía sau ngọn đồi.

Mỗi sáng, nó đánh thức những bông hoa còn đang ngủ.

Nó lướt qua mặt hồ,

làm những gợn nước nhỏ xíu chạy đuổi nhau.

Nó ghé bên cửa sổ của một căn nhà,

khẽ lay tấm rèm trắng để nắng có thể tràn vào.

Ai cũng thích cơn gió nhỏ.

Những bông hoa thích nó vì nó luôn đến đúng lúc.

Những chú chim thích nó vì nó giúp những chuyến bay trở nên nhẹ nhàng.

Còn những chiếc lá già thích nó

vì mỗi lần nó ghé qua,

chúng lại có dịp nhảy một điệu cuối cùng trước khi rời cành.

Cơn gió cũng vui vì điều đó.

Nó thích nhìn mọi thứ chuyển động khi mình đi qua.

Vì thế, dù đôi khi đã rất muộn,

nó vẫn cố ghé thêm một khu vườn,

thêm một mái hiên,

thêm một ô cửa sổ sáng đèn.

Nó nghĩ rằng,

chỉ cần mình còn có thể mang đến một chút dễ chịu cho ai đó,

thì chuyến đi của mình vẫn chưa nên kết thúc.
`),
  },
  {
    label: "Một chiều rất dài",
    paragraphs: passage(`
Rồi một ngày, mùa hè đến.

Nắng nóng hơn.

Mặt hồ cũng thôi gợn sóng.

Những bông hoa trong khu vườn bắt đầu cúi đầu vì khát.

Cơn gió nhỏ đi qua từng luống hoa,

cố gắng mang đến chút mát lành.

Nó đi qua cánh đồng,

rồi vượt qua con phố,

rồi lại quay về khu vườn.

Cả ngày hôm ấy,

nó gần như không ngừng nghỉ.

Đến chiều, khi đi ngang tiệm may cuối phố,

cơn gió bỗng nghe thấy tiếng chuông thủy tinh.

Nó dừng lại.

Qua ô cửa sổ,

người thợ may già đang ngồi bên chiếc bàn gỗ.

Trên bàn có rất nhiều cuộn vải.

Ông nhìn ra ngoài và mỉm cười.

“Cháu vào nghỉ một chút không?”

Cơn gió khẽ lay tấm rèm.

Nó muốn vào lắm.

Nhưng ở phía bên kia ngọn đồi,

những bông hoa vẫn đang chờ một làn gió mát.

Thế là nó lại đi.

Người thợ may nhìn theo.

Ông không gọi thêm lần nào nữa.

Chỉ lặng lẽ để cửa tiệm mở.
`),
  },
  {
    label: "Đêm cơn gió không thể thổi",
    paragraphs: passage(`
Đêm hôm ấy, một cơn bão bất ngờ kéo đến.

Mây đen phủ kín bầu trời.

Mưa trút xuống khu vườn.

Những cành cây nghiêng ngả,

những bông hoa nhỏ co mình dưới những chiếc lá.

Cơn gió nhỏ cố gắng chạy khắp khu vườn.

Nó muốn đỡ lấy một cành hoa đang gãy.

Muốn giữ lại chiếc tổ chim trên cây.

Muốn che cho những mầm non vừa nhú khỏi mặt đất.

Nhưng cơn bão quá lớn.

Mỗi lần nó cố bay lên,

một luồng gió mạnh lại đẩy nó ngược về phía sau.

Nó cố thêm lần nữa.

Rồi thêm lần nữa.

Cho đến khi nó gần như chẳng thể chuyển động.

Giữa tiếng mưa rơi,

cơn gió nhìn thấy một bông hoa nhỏ đang nằm sát mặt đất.

Đó là bông hoa nó vẫn thường ghé thăm mỗi sáng.

Bông hoa khẽ rung lên.

“Gió ơi…”

Cơn gió cố tiến lại gần.

Nhưng nó không thể.

Lần đầu tiên trong đời,

nó muốn làm một điều gì đó

mà chẳng thể làm được.

Nó nằm im bên gốc cây.

Mưa vẫn rơi.

Khu vườn tối đen.

Và cơn gió nhỏ cảm thấy mình thật vô dụng.

Nó đã đi qua biết bao nhiêu nơi,

đã mang theo biết bao nhiêu điều dễ chịu,

vậy mà đến lúc khu vườn cần mình nhất,

nó lại chẳng thể giúp được gì.

Nó khép mình lại.

Không còn cố bay nữa.
`),
  },
  {
    label: "Cánh cửa để mở",
    paragraphs: passage(`
Không biết bao lâu sau,

giữa màn mưa,

cơn gió nghe thấy một tiếng chuông rất quen.

Leng keng…

Leng keng…

Đó là tiếng chuông thủy tinh của tiệm may cuối phố.

Người thợ may già đang đứng dưới mái hiên.

Ông cầm một chiếc đèn nhỏ,

tay còn lại giữ chặt cánh cửa đang bị gió bão đẩy vào.

“Ở đây rồi,” ông gọi.

“Vào đây nào.”

Cơn gió nhỏ cố gắng nhấc mình lên.

Nó bay được một đoạn,

rồi lại rơi xuống.

Người thợ may bước ra thêm vài bước,

dùng hai bàn tay che chắn cho nó.

Ông không hỏi chuyện gì đã xảy ra.

Cũng không hỏi tại sao nó lại kiệt sức đến vậy.

Ông chỉ nhẹ nhàng đưa nó vào trong.

Căn tiệm ấm áp.

Có một ấm trà đang tỏa hơi.

Có chiếc ghế bành cạnh cửa sổ.

Và có một tấm khăn mềm được đặt sẵn trên bàn.

Người thợ may đóng bớt cửa sổ,

để cơn gió không phải chống chọi với những luồng khí lạnh.

Ông ngồi xuống bên cạnh.

Một lúc lâu, cả hai không nói gì.

Rồi cơn gió khẽ thì thầm:

“Cháu xin lỗi…”

Người thợ may ngẩng lên.

“Vì chuyện gì?”

“Cháu đã không thể giúp khu vườn.”

Ông nhìn cơn gió nhỏ.

“Có phải ngày nào cháu cũng đi qua rất nhiều nơi không?”

Cơn gió gật đầu.

“Có phải cháu thường cố ở lại thêm một chút, dù đã mệt?”

Cơn gió lại gật đầu.

Người thợ may mỉm cười.

“Vậy đêm nay, cứ ở đây nhé. Khu vườn sẽ đợi được cháu.”

Ông đứng dậy,

lấy từ ngăn kéo một mảnh vải màu kem.

Đó là mảnh vải ông đã giữ từ rất lâu,

mềm như hơi ấm của nắng sớm.

Ông bắt đầu may.

Không vội vàng.

Không đo đạc quá nhiều.

Chỉ từng đường kim nhỏ,

đều đặn và cẩn thận.

Cơn gió nằm bên cửa sổ,

nhìn ánh đèn vàng đổ xuống mặt bàn.

Lần đầu tiên,

nó không phải đi đâu cả.

Không cần đánh thức ai.

Không cần mang theo điều gì.

Và cũng không cần cố gắng để trở nên hữu ích.

Nó chỉ cần nằm yên ở đó.
`),
  },
  {
    label: "Chiếc áo màu nắng sớm",
    paragraphs: passage(`
Sáng hôm sau, cơn bão đã đi qua.

Ánh nắng đầu tiên chạm vào cửa kính.

Người thợ may đặt lên bàn một chiếc áo nhỏ.

Chiếc áo có màu kem nhạt,

được may từ loại vải mềm nhất trong tiệm.

Nó không có nút áo,

không có cổ áo,

chỉ có một đường viền nhỏ được thêu bằng chỉ vàng.

“Ông may cho cháu sao?”

Cơn gió hỏi.

Người thợ may gật đầu.

“Để những hôm cháu mệt, có thể ghé đây.”

Cơn gió khẽ chạm vào chiếc áo.

Nó cảm nhận được hơi ấm của bàn tay người thợ,

cảm nhận được mùi gỗ cũ,

mùi trà còn vương trong căn phòng.

“Cháu có thể mặc nó khi đi qua những nơi xa,” ông nói.

“Hoặc chẳng cần đi đâu cả.”

Cơn gió im lặng một lúc.

Rồi nó khẽ bay lên.

Chiếc áo lay động theo từng chuyển động nhỏ.

Nó không làm cơn gió mạnh hơn.

Cũng không khiến nó bay nhanh hơn.

Nhưng thật lạ,

cơn gió cảm thấy mình nhẹ nhõm.

Trước khi rời tiệm,

nó quay lại nhìn người thợ may.

“Ngày mai cháu lại ghé nhé?”

Người thợ may cười.

“Cửa vẫn ở đây mà.”
`),
  },
  {
    label: "Lời kết",
    paragraphs: passage(`
Từ hôm ấy,

cơn gió nhỏ vẫn đi qua những khu vườn,

những mái hiên

và những ô cửa sổ sáng đèn.

Nó vẫn thích đánh thức những bông hoa,

vẫn thích làm mặt hồ gợn sóng,

vẫn thích mang hương thơm đi thật xa.

Chỉ có một điều khác trước.

Đôi khi, khi cảm thấy mệt,

nó sẽ ghé tiệm may cuối phố.

Chiếc chuông thủy tinh lại ngân lên.

Cánh cửa lại được mở.

Và người thợ may già vẫn ngồi bên khung cửa sổ,

như thể ông đã biết trước rằng hôm nay sẽ có một vị khách nhỏ ghé thăm.

Có những ngày,

chúng ta cũng giống như cơn gió ấy.

Đi qua rất nhiều nơi,

mang theo rất nhiều điều tốt đẹp,

luôn muốn dành cho những người xung quanh những gì dịu dàng nhất.

Nhưng em biết không,

không phải lúc nào em cũng cần mang đến niềm vui cho người khác.

Đôi khi, em cũng cần được ai đó chở che.

Em cũng có thể yếu lòng,

có thể mệt mỏi,

và vẫn được mọi người dịu dàng thương mến.

Bởi đôi khi,

em chỉ cần được ở bên những người thương mình,

mà không phải cố gắng thêm điều gì.

Vì có những lúc,

điều em cần nhất chỉ là một vòng tay đủ ấm,

và một người sẵn lòng ở lại.

Vậy nên, nếu hôm nay em đã đi qua một ngày thật dài,

hãy cho mình được nghỉ ngơi một chút nhé.

Không cần vội vàng trở lại.

Không cần phải cố gắng thêm.

Cứ để mọi thứ chậm lại,

như cách cơn gió nhỏ nằm bên khung cửa sổ,

nghe tiếng chuông thủy tinh ngân lên trong một buổi sáng bình yên.

Mong rằng ở đâu đó trong cuộc đời,

em luôn có một nơi để trở về,

một người để tựa vào,

và một vòng tay đủ ấm để em biết rằng:

Dù hôm nay em có thế nào, em vẫn luôn được thương yêu.

Chúc em một buổi tối thật bình yên.

Hẹn gặp em ở tấm bưu thiếp tiếp theo.
`),
  },
];

const episode06Script: ScriptSection[] = [
  {
    label: "Mở đầu",
    paragraphs: passage(`
Có bao giờ em tìm thấy một cuốn lịch cũ,

rồi bất chợt nhận ra trong đó có rất nhiều điều mình từng hứa sẽ làm?

Một cuộc gọi.

Một chuyến về nhà.

Một buổi chiều dành cho ai đó.

Tất cả đều được ghi lại rất cẩn thận.

Chỉ có điều…

những lời hẹn ấy chưa bao giờ trở thành hiện thực.
`),
  },
  {
    label: "Câu chuyện",
    paragraphs: passage(`
An tìm thấy cuốn lịch cũ vào một chiều chủ nhật.

Cậu đang dọn lại chiếc bàn làm việc đã lâu không được sắp xếp.

Giữa những tập giấy và vài cuốn sổ cũ, cuốn lịch nằm im dưới một chồng tài liệu.

Bìa lịch đã hơi cong.

Một vài trang giấy ngả màu vàng.

An mở thử.

Trang đầu tiên có một dòng chữ viết bằng mực xanh:

“Cuối tuần này, về ăn cơm với mẹ.”

Bên cạnh là một dấu gạch nhỏ.

An nhớ ra hôm ấy mình đã có một buổi họp đột xuất.

Cậu tự nhủ sẽ về vào tuần sau.

An lật sang trang khác.

“Gọi cho Nam. Lâu rồi chưa hỏi thăm.”

Rồi một trang nữa.

“Ghé lại quán cà phê cũ.”

“Đưa mẹ đi mua cây mới.”

“Dành một buổi chiều nghỉ ngơi.”

Những dòng chữ nối tiếp nhau.

Có những lời hẹn được chuyển từ tuần này sang tuần khác.

Có những việc được viết lại đến lần thứ ba, thứ tư.

An bật cười.

Cậu không nhớ mình đã từng ghi nhiều điều đến thế.

Nhưng càng lật, nụ cười trên môi An càng chậm lại.

Ở gần cuối cuốn lịch, cậu nhìn thấy một dòng chữ khác.

“Chiều thứ bảy, về ăn cơm với mẹ.”

Phía dưới, bằng một nét chữ mềm và hơi nghiêng, có dòng ghi chú nhỏ:

“Mẹ chờ con nhé.”

An nhận ra đó là chữ của mẹ.

Cậu ngồi yên rất lâu.

An nhớ buổi chiều hôm ấy.

Mẹ đã gọi điện hỏi cậu có về không.

Cậu trả lời rằng công việc đang nhiều, chắc phải để tuần sau.

Mẹ chỉ nói:

“Ừ, vậy con làm việc đi. Khi nào rảnh thì về.”

Rồi hai mẹ con kết thúc cuộc gọi.

Chẳng có gì đặc biệt xảy ra hôm đó.

Không có lời trách móc.

Không có cuộc cãi vã.

Chỉ là một cuộc gọi rất bình thường.

Nhưng không hiểu sao, khi nhìn lại dòng chữ ấy, An bỗng thấy lòng mình chùng xuống.

Cậu cầm điện thoại lên.

Màn hình hiện tên mẹ trong danh bạ.

Ngón tay An dừng lại một chút.

Rồi cậu nhấn gọi.
`),
  },
  {
    label: "Một cuộc hẹn không để sau",
    paragraphs: passage(`
Đầu dây bên kia bắt máy sau vài hồi chuông.

“An đấy à con?”

“Vâng, mẹ đang làm gì đấy ạ?”

“Mẹ đang nhặt rau. Sao hôm nay con gọi sớm thế?”

An nhìn cuốn lịch đang mở trên bàn.

“Cuối tuần này con về ăn cơm nhé.”

Đầu dây bên kia im lặng một thoáng.

Rồi mẹ cười.

“Thế à? Vậy để mẹ đi chợ mua món con thích.”

An cũng cười.

“Không cần làm gì nhiều đâu mẹ. Cơm nhà như mọi khi là được rồi.”

Cuộc gọi kết thúc chỉ sau vài phút.

Nhưng An vẫn ngồi đó thêm một lúc.

Ngoài cửa sổ, nắng chiều đang dần nhạt.

Cậu nhìn lại cuốn lịch.

Rồi khẽ khép nó lại.

Chiều thứ bảy, An trở về nhà.

Mẹ đang đứng trong bếp.

Trên bàn là một đĩa cá kho, bát canh nóng và đĩa rau luộc.

Mọi thứ quen thuộc đến mức An có cảm giác mình chưa từng rời đi lâu như vậy.

Mẹ nhìn thấy cậu, vừa lau tay vừa hỏi:

“Đi đường có mệt không con?”

“Dạ không ạ.”

“Thế dạo này công việc thế nào?”

“Cũng bình thường mẹ ạ.”

Hai mẹ con ngồi xuống ăn cơm.

Mẹ kể chuyện hàng xóm mới trồng một giàn hoa.

An kể chuyện ở công ty có một chú mèo thường xuyên nằm trước cửa.

Những câu chuyện chẳng có gì đặc biệt.

Thỉnh thoảng, mẹ lại gắp thêm thức ăn vào bát cậu.

“Ăn đi con, dạo này trông gầy đấy.”

An nhìn bát cơm.

Rồi nhìn mẹ.

Cậu chợt nhận ra đã lâu lắm rồi mình chưa có một bữa cơm như thế này.

Không nhìn điện thoại.

Không nghĩ đến công việc.

Không phải vội vàng trở về trước một cuộc hẹn nào khác.

Chỉ đơn giản là ngồi ăn cùng mẹ.

Ăn xong, An phụ mẹ dọn bàn.

Trước khi trở lại thành phố, cậu đứng ở cửa và nói:

“Tuần sau con lại về nhé.”

Mẹ cười.

“Ừ, mẹ chờ.”
`),
  },
  {
    label: "Lời kết",
    paragraphs: passage(`
Tối hôm ấy, An mở lại cuốn lịch cũ.

Cậu không xóa những lời hẹn đã bỏ lỡ.

Cũng không cố gắng viết lại những ngày đã qua.

An chỉ lấy một cây bút mới,

mở đến trang của tuần tiếp theo

và viết:

“Chiều thứ bảy, về ăn cơm với mẹ.”

Lần này, cậu không thêm chữ “để sau”.

Có lẽ trong cuộc sống,

chúng ta vẫn thường nghĩ rằng mình còn nhiều thời gian.

Rằng một cuộc gọi có thể thực hiện vào ngày mai.

Một lời hỏi thăm có thể để dành đến cuối tuần.

Một cuộc gặp gỡ có thể chờ đến khi công việc bớt bận hơn.

Nhưng đôi khi,

điều đáng nhớ nhất lại nằm trong những ngày rất bình thường.

Một bữa cơm còn nóng.

Một người vẫn hỏi ta có mệt không.

Một cánh cửa mở ra khi ta trở về.

Nếu hôm nay em chợt nhớ đến ai đó,

có lẽ em có thể dành cho họ một cuộc gọi.

Hoặc một lời hỏi thăm.

Đừng cần đợi đến một dịp thật đặc biệt.

Bởi có những cuộc hẹn,

chỉ cần mình thật sự muốn đến,

là đã trở nên quý giá rồi.

Chúc em luôn có những người để nhớ,

những nơi để trở về,

và những cuộc hẹn không còn phải viết mãi trong cuốn lịch.

Hẹn gặp em ở tấm bưu thiếp tiếp theo.
`),
  },
];

const episode07Script: ScriptSection[] = [
  {
    label: "Lời mở đầu",
    paragraphs: passage(`
Em có thích những chuyến đi đến một nơi mà mình chưa từng đặt chân tới không?

Anh thì khá thích cảm giác thức dậy ở một thành phố xa lạ. Mở cửa sổ, nhìn ra một con đường chưa biết tên, rồi thong thả nghĩ xem hôm nay mình sẽ đi đâu.

Câu chuyện tối nay cũng bắt đầu từ một chuyến đi như thế.
`),
  },
  {
    label: "Câu chuyện",
    paragraphs: passage(`
Căn nhà nhỏ nằm trên một sườn đồi, cách thị trấn chừng hai cây số.

Cô đến đó vào một chiều cuối đông, mang theo một chiếc vali, vài bộ quần áo ấm và chẳng có kế hoạch gì đặc biệt cho ba ngày sắp tới.

Bà chủ nhà đón cô bằng một tách trà nóng, đưa chìa khóa rồi dặn:

“Phòng của cháu ở trên gác. À, nếu buồn thì trên bàn có thứ này hay lắm.”

Đó là một cuốn sổ bìa nâu đã sờn cả bốn góc.

Trang đầu tiên có một dòng chữ:

Gửi người sẽ đến đây sau tôi.

Cô tò mò lật từng trang.

Ngày 12 tháng 3.

Nếu bạn thích ăn sáng, hãy thử tiệm bánh ở cuối con dốc. Nhớ đến trước tám giờ. Bánh vừa ra lò ngon lắm.

Ở một trang khác, ai đó vẽ một tấm bản đồ nguệch ngoạc dẫn đến gốc thông già phía sau nhà.

Chỗ này ngắm hoàng hôn rất đẹp. Đừng quên mang áo khoác.

Có cả một lời nhắn của một đứa trẻ:

Ở đây có một con mèo màu vàng. Cháu gọi nó là Bánh Bao. Nếu cô chú gặp nó, nhớ chào nó giúp cháu nhé.

Cô bật cười.

Sáng hôm sau, thay vì tìm kiếm những địa điểm nổi tiếng trên điện thoại, cô quyết định đi theo những chỉ dẫn trong cuốn sổ.

Tiệm bánh cuối con dốc vẫn còn đó.

Khi cô đến, người thợ làm bánh vừa mang một khay bánh nóng ra khỏi lò. Cô mua hai chiếc, ngồi bên cửa kính, vừa ăn vừa nhìn những người dân trong thị trấn bắt đầu một ngày mới.

Buổi chiều, cô tìm được gốc thông già.

Tấm bản đồ vẽ sai mất một ngã rẽ, khiến cô phải đi vòng khá xa. Nhưng khi đến nơi, cả thung lũng đang nhuộm một màu vàng dịu.

Cô lấy điện thoại chụp một tấm ảnh.

Chợt nhớ đến người đã vẽ tấm bản đồ, cô thầm nghĩ giá mà có thể gửi bức ảnh này cho họ.

Ngày cuối cùng, trời đổ mưa.

Cô trở về căn nhà sớm hơn dự định. Trong lúc ngồi đọc tiếp cuốn sổ, một mảnh giấy nhỏ bất ngờ rơi ra từ giữa hai trang.

Đó là một lá thư chưa có phong bì.

Gửi người tình cờ tìm thấy lá thư này.

Tôi đã đến đây một mình vào tháng Mười Một.

Ngày mai là sinh nhật tôi. Ban đầu tôi định mua một chiếc bánh nhỏ, nhưng bà chủ nhà nhất quyết làm bánh cho tôi.

Chúng tôi đã ăn tối cùng nhau. Bà kể về những vị khách từng ghé qua căn nhà này. Có người đến rồi quay lại nhiều lần. Có người chỉ ở một đêm.

Tôi đã hứa năm sau sẽ trở lại.

Không biết lúc bạn đọc được những dòng này, tôi đã thực hiện lời hứa ấy chưa.

Bên dưới lá thư là hình một chiếc bánh sinh nhật với một ngọn nến nhỏ.

Tối hôm ấy, trong lúc uống trà cùng bà chủ nhà, cô mang lá thư xuống hỏi.

Bà nhìn nét chữ, rồi mỉm cười.

“À, cô bé này.”

Bà đứng dậy, mở chiếc tủ cạnh bếp và lấy ra một tấm ảnh.

Trong ảnh, bà đang đứng bên cạnh một cô gái trẻ. Giữa hai người là chiếc bánh sinh nhật phủ đầy dâu tây.

“Năm nào nó cũng về. Tháng trước vừa mới đến đây xong.”

Bà nói, giọng đầy vui vẻ.

“Giờ làm bánh sinh nhật cho bà còn giỏi hơn bà làm cho nó ngày trước.”

Hai người ngồi xem thêm vài tấm ảnh. Ngoài hiên, mưa vẫn rơi đều trên những bậc thềm.

Sáng hôm sau, trước khi rời đi, cô mở cuốn sổ bìa nâu và viết vào một trang mới.

Gửi người sẽ đến đây sau tôi.

Tiệm bánh cuối con dốc vẫn rất ngon.

Gốc thông già vẫn là một nơi tuyệt đẹp để ngắm hoàng hôn, mặc dù tấm bản đồ hơi khó hiểu.

Còn Bánh Bao thì béo hơn tôi tưởng rất nhiều.

Cô dán thêm một tấm ảnh nhỏ chụp thung lũng vào buổi chiều hôm ấy.

Rồi viết ở cuối trang:

À, nếu tình cờ đến đây vào tháng Mười Hai, hãy hỏi bà chủ nhà về những chiếc bánh dâu.

Bà có nhiều chuyện hay để kể lắm.

Chiếc xe đón cô đã đến.

Cô kéo vali ra cửa, ôm tạm biệt bà chủ nhà và vẫy tay chào chú mèo vàng đang nằm cuộn tròn dưới mái hiên.

Trên căn gác nhỏ, cuốn sổ bìa nâu vẫn nằm bên cửa sổ.

Có thêm một trang vừa được viết.

Và ở đâu đó, có lẽ một người đang chuẩn bị cho chuyến đi của mình, chưa hề biết rằng tại một căn nhà nhỏ trên sườn đồi, đã có một lá thư chờ họ.
`),
  },
  {
    label: "Lời gửi cuối tập",
    paragraphs: passage(`
Em này,

Anh khá thích ý nghĩ rằng ở đâu đó trên thế giới, vẫn có những con đường mình chưa từng đi qua, những món ăn mình chưa từng thử và những người mình chưa có dịp gặp gỡ.

Biết đâu, trong một chuyến đi vào một ngày rất bình thường, em cũng sẽ mang về một câu chuyện nhỏ như thế.

Còn tối nay, anh gửi em tấm bưu thiếp thứ bảy, từ một căn nhà nhỏ trên sườn đồi.

Chúc em ngủ ngon và có những giấc mơ đẹp.

Hẹn gặp em ở tấm bưu thiếp tiếp theo.
`),
  },
];

const episode08Script: ScriptSection[] = [
  {
    label: "Lời mở đầu",
    paragraphs: passage(`
Em có thích ngắm nhìn mọi người ở những nhà ga không?

Anh khá thích những khoảnh khắc ở đó. Có người vừa chạy vừa kéo vali, có người đứng nhón chân tìm kiếm một gương mặt quen thuộc, cũng có người chưa kịp nói lời chào đã vội ôm lấy nhau.

Ở một nhà ga nhỏ nọ, có một ông cụ luôn đến trước chuyến tàu chiều đúng mười phút.

Điều thú vị là ông chẳng bao giờ lên tàu.
`),
  },
  {
    label: "Câu chuyện",
    paragraphs: passage(`
Quầy cà phê nằm ngay cạnh lối ra của nhà ga, có bốn chiếc bàn nhỏ và một ô cửa kính nhìn thẳng ra sân ga.

Cô gái mới tiếp quản quầy được gần một tháng. Công việc khá nhàn vào buổi chiều, vậy nên cô dần nhớ được những vị khách thường xuyên ghé qua.

Trong số đó có một ông cụ tóc bạc, lúc nào cũng đeo chiếc đồng hồ dây da đã cũ.

Cứ bốn giờ năm mươi, ông lại xuất hiện.

“Một cà phê đen nhé cháu. Ít đường thôi.”

Ông thường chọn chiếc bàn cạnh cửa kính, uống vài ngụm cà phê rồi đứng dậy khi nghe tiếng thông báo tàu sắp đến.

Chừng mười phút sau, ông quay lại, uống nốt phần cà phê còn lại rồi ra về.

Một chiều, cô không nhịn được tò mò.

“Bác ra ga mỗi ngày thế này là đợi ai ạ?”

Ông nhìn đồng hồ.

“Hôm nay à? Một cô bé mười hai tuổi.”

Thấy vẻ mặt ngơ ngác của cô, ông bật cười.

“Con gái nhà hàng xóm. Lần đầu đi tàu một mình, mẹ nó nhờ bác ra đón.”

Vừa lúc ấy, tiếng còi tàu vang lên.

Qua ô cửa kính, cô nhìn thấy ông đứng cạnh lối ra, tay giơ một tấm bìa có ghi tên cô bé bằng những nét chữ rất to.

Chẳng mấy chốc, một cô bé đeo chiếc ba lô màu vàng chạy về phía ông.

Hai người vừa đi vừa nói chuyện. Cô bé hào hứng kể điều gì đó, còn ông thì xách giúp chiếc túi lớn hơn cả người nó.

Hóa ra ông từng làm việc ở nhà ga này hơn ba mươi năm.

Từ ngày nghỉ hưu, ông vẫn giữ thói quen ghé qua mỗi chiều. Người dân trong thị trấn biết chuyện, thỉnh thoảng lại nhờ ông đón hộ một người thân từ xa đến.

Có hôm là một cậu sinh viên về thăm nhà.

Có hôm là một bà cụ mang theo hai túi hành lý lớn.

Những ngày chẳng có ai nhờ đón, ông đứng nói chuyện với mấy người đồng nghiệp cũ, hoặc chỉ đường cho những vị khách lần đầu đến thị trấn.

Dần dần, cô gái cũng quen với sự có mặt của ông.

Có hôm vừa nhìn thấy ông từ xa, cô đã bắt đầu pha cà phê.

Ông thường mang theo vài câu chuyện nhỏ. Chuyện một vị khách ngủ quên đi quá ga, chuyện chiếc vali bị cầm nhầm, hay chuyện hai người yêu nhau đứng đợi ở hai đầu sân ga mà chẳng ai chịu gọi điện.

Ông kể chuyện rất có duyên.

Quầy cà phê những buổi chiều vì thế cũng bớt buồn hơn.

Rồi một ngày tháng Mười Hai, ông đến sớm hơn thường lệ.

Hôm ấy ông mặc một chiếc áo khoác mới, tóc chải gọn gàng. Trên tay còn có một bó hoa nhỏ được gói bằng giấy nâu.

Cô gái nhìn ông, cười trêu:

“Ôi, hôm nay bác đón ai mà đẹp trai thế?”

Ông đặt bó hoa lên bàn, chỉnh lại cổ áo.

“Bà nhà bác. Đi thăm cháu hai tuần rồi, hôm nay mới về.”

“Có hai tuần mà bác nhớ thế cơ à?”

Ông cười, đưa mắt nhìn ra sân ga.

“Ở nhà một mình, nấu cơm cứ thừa đúng một bát.”

Hôm ấy, ông chẳng uống được mấy ngụm cà phê.

Vừa nghe tiếng tàu, ông đã cầm bó hoa bước ra ngoài.

Một lát sau, giữa dòng người đang đi về phía cửa ga, một bà cụ xuất hiện với chiếc vali nhỏ màu xanh.

Vừa trông thấy ông, bà đã bật cười.

“Cái ông này! Lại mua hoa làm gì cho tốn tiền.”

Ông đưa bó hoa cho bà, rồi cúi xuống đỡ lấy chiếc vali.

“Thế bà có thích không?”

Bà chẳng trả lời, chỉ đưa bó hoa lên ngửi rồi cười.

Hai người đi ngang qua cửa kính của quầy cà phê. Ông còn nhớ quay lại vẫy tay chào cô gái.

Chiều hôm sau, đúng bốn giờ năm mươi, ông lại xuất hiện.

Lần này có bà đi cùng.

Cô gái đặt lên bàn hai tách cà phê.

Ông hơi ngạc nhiên.

“Ơ, hôm nay cháu pha thừa à?”

Cô cười.

“Cháu đoán hôm nay bác có khách.”

Bà cụ kéo ghế ngồi xuống bên cạnh ông.

Ngoài cửa kính, chuyến tàu chiều vừa từ từ tiến vào sân ga.

Hai người vẫn ngồi đó, chậm rãi uống cà phê.

Hôm nay, họ chẳng phải đợi ai nữa.
`),
  },
  {
    label: "Lời gửi cuối tập",
    paragraphs: passage(`
Em này,

Anh rất thích hình ảnh hai tách cà phê ở cuối câu chuyện.

Một buổi chiều bình thường, có người ngồi bên cạnh, thong thả kể cho nhau nghe những chuyện đã xảy ra trong ngày.

Anh nghĩ đó sẽ là một buổi chiều rất dễ thương.

Còn tối nay, anh gửi em tấm bưu thiếp thứ tám, từ một nhà ga nhỏ vào những ngày tháng Mười Hai.

Chúc em ngủ ngon.

Hẹn gặp em ở tấm bưu thiếp tiếp theo.
`),
  },
];

const episode09Script: ScriptSection[] = [
  {
    label: "Lời mở đầu",
    paragraphs: passage(`
Em có thích nhìn những tấm bản đồ không?

Hồi nhỏ, anh rất thích lần ngón tay theo những con đường trên bản đồ, tưởng tượng xem ở cuối mỗi con đường ấy sẽ có gì.

Có khi là một ngôi làng nằm giữa những ngọn núi. Có khi là một căn nhà nhỏ bên hồ. Cũng có khi là một nơi chẳng có tên.

Anh từng dành cả một buổi chiều để đi qua rất nhiều vùng đất như thế, mà chẳng hề bước chân ra khỏi nhà.

Câu chuyện hôm nay cũng bắt đầu từ một tấm bản đồ.
`),
  },
  {
    label: "Câu chuyện",
    paragraphs: passage(`
Trong căn nhà của ông có một tấm bản đồ rất cũ.

Nó được treo ngay phía trên chiếc bàn uống nước, với những đường bút đỏ chạy qua từng con phố, những ngõ nhỏ và vài ngôi làng nằm dọc theo dòng sông.

Ông từng làm nghề đưa thư.

Suốt hơn ba mươi năm, chiếc xe đạp của ông đã đi qua gần hết những con đường trên tấm bản đồ ấy.

Mỗi dịp về chơi, cậu cháu trai lại kéo ghế đến bên ông, chỉ vào một nơi nào đó và hỏi ở đó có gì.

Ông kể về một con dốc rất dài, một cây đa nơi lũ trẻ thường chơi trốn tìm, một tiệm bánh đã mở cửa từ khi bố cậu còn nhỏ.

Có những nơi ông chẳng nhớ tên đường, nhưng lại nhớ rất rõ nhà nào nuôi chó, nhà nào có giàn hoa giấy trước cổng.

Một buổi chiều, cậu bé chỉ tay sang phía bên kia dòng sông.

“Thế ở đây có gì hả ông?”

Ông đeo kính, nhìn một lúc rồi lắc đầu.

“Chỗ ấy ông chưa đến bao giờ.”

Cậu bé ngạc nhiên.

“Ông cũng có chỗ chưa từng đến ạ?”

“Có chứ. Nhiều lắm.”

Cậu nhìn khoảng đất bên kia sông. Trên bản đồ, nó chỉ là một mảng màu xanh nhạt, chẳng có đường đi hay một dấu bút đỏ nào.

“Thế mai ông cháu mình sang đấy nhé?”

Ông bật cười.

“Để làm gì?”

“Để xem ở đấy có gì.”

Sáng hôm sau, bà gói cho hai ông cháu mấy chiếc bánh, một bình nước và dặn ông đừng có ham đi quá xa.

Chiếc xe đạp cũ được dắt ra khỏi sân.

Cậu bé ngồi phía sau, ôm chiếc ba lô nhỏ. Còn ông đạp xe về phía bến đò, nơi ngày trước ông vẫn thường kết thúc chuyến đưa thư của mình.

Khi chiếc đò rời bến, cậu bé háo hức nhìn xuống mặt nước.

Ông cũng vậy.

Bao nhiêu năm sống bên dòng sông này, đây là lần đầu tiên ông nhìn thấy ngôi làng của mình từ giữa dòng.

Mái đình nhô lên sau những tán cây. Xa hơn một chút là cây gạo trước cổng làng.

Ông chỉ tay về phía ấy.

“Kia kìa, nhà ông cháu mình ở ngay sau hàng cây đấy.”

Sang đến bờ bên kia, hai ông cháu đi theo một con đường đất nhỏ.

Họ gặp một đàn bò đang thong thả gặm cỏ, một người đàn ông ngồi đan rổ trước hiên nhà và một vườn hoa cải vàng trải dài đến tận mép nước.

Cậu bé chạy trước một đoạn rồi lại quay về gọi ông.

“Ông ơi, bên này còn đẹp hơn cả trong bản đồ!”

Ông chống xe bên một gốc cây, lấy trong túi ra hai chiếc bánh bà đã chuẩn bị.

Hai ông cháu ngồi ăn, nhìn dòng sông chậm rãi trôi qua trước mặt.

“Ông có biết con đường kia dẫn đến đâu không?”

Cậu bé hỏi, chỉ về phía một hàng cây xa xa.

Ông nhìn theo.

“Không biết.”

“Hay mình đi tiếp đi ông?”

Ông nhìn chiếc xe đạp, rồi nhìn quãng đường trước mặt.

“Được. Nhưng lúc về cháu phải đạp xe đấy nhé!”

Cậu bé cười vang.

Chiều hôm ấy, khi trở về nhà, hai ông cháu lại đứng trước tấm bản đồ cũ.

Ông lấy một chiếc bút đỏ, vẽ thêm một đường nhỏ từ bến đò sang phía bên kia sông.

Cậu bé cẩn thận vẽ bên cạnh một bông hoa màu vàng.

Rồi cậu chỉ vào một khoảng đất khác, xa hơn về phía những ngọn núi.

“Còn chỗ này thì sao hả ông?”

Ông nhìn một lúc, mỉm cười.

“Chỗ ấy để dành cho lần sau.”
`),
  },
  {
    label: "Lời gửi cuối tập",
    paragraphs: passage(`
Em này,

Anh thích nghĩ rằng trên tấm bản đồ của mỗi người vẫn còn rất nhiều khoảng đất chưa được tô màu.

Anh cũng có vài nơi muốn đến. Một thị trấn nhỏ có tuyết rơi, một ngôi làng nằm dưới chân núi, hay một con đường ven biển đủ dài để đi mãi mà chưa muốn quay về.

Có lẽ anh sẽ để dành một vài nơi cho những chuyến đi cùng em.

Còn đi đâu trước, hôm nào mình cùng mở bản đồ ra xem nhé.

Chúc em ngủ ngon.

Hẹn gặp em ở tấm bưu thiếp tiếp theo.
`),
  },
];

const episode10Script: ScriptSection[] = [
  {
    label: "Lời mở đầu",
    paragraphs: passage(`
Em này, anh nghĩ những người thích nhảy thường có một thói quen khá giống nhau.

Đôi khi chỉ cần nghe thấy một bản nhạc hay, dù đang đứng trong thang máy, đi bộ trên phố hay chờ đồ ăn ở một nhà hàng, đôi chân cũng tự nhiên muốn chuyển động theo.

Có những lúc anh phải cố đứng im vì sợ mọi người xung quanh nhìn thấy.

Mà chắc em cũng chẳng khá hơn anh là mấy.

Câu chuyện tối nay diễn ra trong một phòng tập nhảy, vào những ngày cuối năm.
`),
  },
  {
    label: "Câu chuyện",
    paragraphs: passage(`
Phòng tập nằm trên tầng ba của một tòa nhà cũ. Một bên là tấm gương lớn, bên còn lại có những ô cửa kính nhìn xuống con phố lúc nào cũng đông người qua lại.

Vào những ngày tháng Mười Hai, căn phòng thường sáng đèn đến tận khuya.

Năm ấy, một người đàn ông nhận lời hướng dẫn một nhóm nhân viên văn phòng chuẩn bị tiết mục cho buổi tiệc cuối năm.

Trong số mười hai người, có lẽ chỉ hai người từng học nhảy.

Buổi tập đầu tiên bắt đầu bằng việc phân biệt chân trái và chân phải.

“Bên trái của mọi người, không phải bên trái của tôi.”

Anh phải nhắc lại đến lần thứ tư.

Một chị đứng cuối hàng giơ tay:

“Thầy cứ quay lưng lại đi, chứ nhìn thầy trong gương em không biết mình còn bao nhiêu cái chân nữa.”

Cả phòng bật cười.

Những buổi tập sau đó cũng chẳng khá hơn là bao.

Có một anh thường đến muộn vì phải đón con. Mỗi lần đến nơi, anh vẫn mặc nguyên áo sơ mi công sở, chỉ kịp thay đôi giày.

Một chị khác mang theo cuốn sổ nhỏ, cẩn thận ghi từng động tác bằng những ký hiệu mà có lẽ chỉ mình chị hiểu.

Còn hai người đứng ở hàng đầu, cứ đến đoạn xoay người là lại quay mặt vào nhau.

Tập được hơn một tuần, cả nhóm bắt đầu có thói quen ăn tối cùng nhau sau giờ tập.

Họ kéo xuống quán phở dưới chân tòa nhà, vừa ăn vừa tranh luận xem hôm nay ai là người nhảy sai nhiều nhất.

Người đàn ông dần biết thêm nhiều chuyện về những học trò của mình.

Chị hay ghi chép động tác từng rất thích nhảy khi còn đi học, nhưng đã gần hai mươi năm chưa bước vào một phòng tập.

Anh thường đến muộn có một cô con gái nhỏ. Mỗi tối về nhà, anh đều nhờ con mở nhạc để tập lại. Hôm nào quên động tác, cô bé còn đứng khoanh tay nhắc bố.

Rồi ngày biểu diễn cũng đến.

Phía sau cánh gà, mọi người bỗng trở nên im lặng khác thường.

Chị hay ghi chép vẫn cầm cuốn sổ trên tay. Hai người thường xoay nhầm hướng đang tranh thủ tập lại lần cuối.

Anh nhìn cả nhóm, giơ tay ra.

“Nào, đập tay cái. Lát nữa xuống sân khấu rồi tính tiếp.”

Tiếng nhạc vang lên.

Từ bên cánh gà, anh nhìn thấy những gương mặt đã quen thuộc suốt mấy tuần qua.

Vẫn có người vào nhạc hơi chậm. Một động tác xoay chưa được trọn vẹn. Đội hình ở đoạn cuối cũng lệch mất một chút.

Nhưng chị đứng cuối hàng, người từng chẳng biết phải đặt chân ở đâu, đang cười rất tươi.

Anh chàng thường đến muộn còn tranh thủ vẫy tay về phía cô con gái đang ngồi dưới sân khấu.

Tiết mục kết thúc trong tiếng reo hò.

Cả nhóm chạy vào cánh gà, ôm lấy nhau. Có người lập tức đòi xem lại video, có người vẫn chưa tin mình vừa nhảy trước đông người đến thế.

Buổi tối hôm ấy, khi phần biểu diễn đã kết thúc, âm nhạc trong khán phòng chuyển sang một giai điệu sôi động.

Anh đang ngồi uống nước thì một người trong nhóm chạy đến kéo tay.

“Thầy ơi, ra nhảy đi!”

“Vừa nhảy xong chưa đủ à?”

“Lần này không phải tập nữa!”

Anh bật cười, đặt cốc nước xuống.

Giữa sàn nhảy, những người học trò của anh đang tự nghĩ ra đủ thứ động tác. Có người nhảy lại đoạn choreography vừa biểu diễn, có người chẳng theo bài nào cả.

Chị hay ghi chép đã để cuốn sổ ở đâu đó.

Anh cũng bước vào giữa mọi người, bắt nhịp rồi làm vài động tác ngẫu hứng.

Cô con gái nhỏ chạy đến nắm tay bố. Hai bố con xoay một vòng, suýt va vào những người bên cạnh.

Tiếng cười hòa vào tiếng nhạc.

Ở góc phòng, trên một chiếc ghế phủ áo khoác, cuốn sổ ghi từng nhịp đếm vẫn nằm im.

Chẳng còn ai cần mở nó ra nữa.
`),
  },
  {
    label: "Lời gửi cuối tập",
    paragraphs: passage(`
Em này,

Kể chuyện đến đây, tự nhiên anh lại muốn bật một bản nhạc thật hay.

Anh cũng khá tò mò, nếu có một sàn nhảy, một bản nhạc đúng gu và hai đứa mình ở đó, không biết ai sẽ là người chịu dừng trước nhỉ?

Mà với độ cháy của em, chắc anh cũng phải dè chừng một chút rồi.

Thế nên, anh muốn để dành lời kết của tấm bưu thiếp hôm nay cho một lời mời.

Một hôm nào đó, khi bản nhạc yêu thích của chúng mình vang lên...

**May I have this dance?**

Chúc em ngủ ngon.

Hẹn gặp em ở tấm bưu thiếp tiếp theo.
`),
  },
];

const episode11Script: ScriptSection[] = [
  {
    label: "Lời mở đầu",
    paragraphs: passage(`
Em này, anh khá thích những ngày trước một chuyến đi.

Nhất là khi vé đã đặt, ngày đã chọn, nhưng vẫn còn vài hôm nữa mới đến lúc xếp đồ vào vali.

Thỉnh thoảng, giữa một ngày làm việc bình thường, anh lại nhớ ra mình sắp được đi đâu đó, được gặp ai đó.

Và tự nhiên thấy ngày hôm ấy vui hơn một chút.

Câu chuyện tối nay bắt đầu vào những ngày như thế.
`),
  },
  {
    label: "Câu chuyện",
    paragraphs: passage(`
Hai người sống ở hai thành phố khác nhau.

Họ quen nhau đã lâu, đủ để nhận ra tâm trạng của người kia qua giọng nói, nhưng vẫn chưa có nhiều dịp ngồi cạnh nhau mà chẳng phải bận tâm đến giờ giấc.

Những lần gặp trước đây thường gắn với một chuyến công tác. Có hôm vừa gọi món xong, anh đã phải tính xem mấy giờ nên ra sân bay.

Một lần, cô đang kể dở một câu chuyện thì chiếc xe anh đặt đã đến.

“Thôi, lần sau em kể tiếp.”

Đến lần sau, cả hai chẳng còn nhớ câu chuyện ấy đang kể đến đâu.

Một tối tháng Mười Hai, anh gửi cô ảnh hai tấm vé máy bay, một chiều đi và một chiều về.

“Cuối tuần sau em có rảnh không?”

“Anh lại có việc trong này à?”

“Không, lần này anh vào chơi.”

“Thế anh định đi đâu?”

“Chưa biết. Anh mới đặt vé thôi.”

Cô bật cười. Một người bình thường đi đâu cũng có lịch trình chi tiết như anh, lần này lại chẳng chuẩn bị gì.

Những ngày sau đó, cô bắt đầu lưu lại vài địa điểm.

Một quán ăn có món anh thích. Một quán cà phê nằm trong con hẻm nhỏ. Một nơi có thể ngồi nghe nhạc đến khuya.

Có hôm, đang đi ăn cùng đồng nghiệp, cô còn gọi thêm một món chỉ vì muốn thử xem có ngon để lần sau dẫn anh đến không.

Còn anh, mỗi tối lại gửi thêm một bài hát.

“Bài này nghe trên xe chắc hay.”

“Bài này để hôm nào mình nghe cùng nhau.”

Danh sách nhạc cứ dài dần, trong khi ngày gặp mặt mỗi lúc một gần.

Thế rồi, ba ngày trước cuộc hẹn, công ty cô có việc phát sinh. Cô phải làm thêm vào chiều thứ Bảy.

Tối hôm ấy, cô gọi cho anh.

“Chắc em phải thay đổi lịch một chút rồi. Em sợ anh vào đây lại mất công chờ.”

“Em làm đến mấy giờ?”

“Chắc khoảng sáu giờ. Mà em còn định đưa anh đi mấy chỗ nữa.”

“Thế sáu giờ em muốn ăn gì?”

Cô ngẫm nghĩ.

“Có một quán mì gần công ty. Bình thường em hay ăn ở đấy.”

“Ngon không?”

“Ngon. Nhưng quán bé lắm, chẳng có gì đẹp đâu.”

“Thế càng tốt, đỡ phải xếp hàng chụp ảnh.”

Cô bật cười.

Rồi hai người dành gần nửa tiếng tranh luận xem nên gọi mì nước hay mì trộn.

Cuộc trò chuyện hôm ấy kết thúc muộn hơn thường lệ.

Trước khi ngủ, cô mở lại danh sách những nơi đã lưu. Sau một hồi suy nghĩ, cô thêm quán mì nhỏ gần công ty vào đầu danh sách.

Tối thứ Sáu, ở một thành phố cách đó hàng trăm cây số, anh mở vali, xếp vào vài bộ quần áo.

Anh chợt nhớ đến cuốn sách cô từng nhờ tìm, liền quay lại bàn làm việc lấy thêm.

Điện thoại sáng lên.

“Anh chuẩn bị đồ chưa?”

“Gần xong rồi.”

“Nhớ mang giày dễ đi nhé. Em thích đi bộ lắm.”

“Biết rồi. Còn gì nữa không?”

“À, có một chuyện em định kể anh nghe từ lâu rồi.”

“Chuyện gì?”

“Mai gặp rồi kể.”

Anh mỉm cười, kéo khóa vali.

Ở thành phố bên kia, cô đặt báo thức, kiểm tra lại những công việc cần hoàn thành vào sáng hôm sau.

Trước khi tắt đèn, cô gửi thêm một tin nhắn.

“Mai gặp nhé!”

Anh trả lời:

“Ừm, mai gặp.”

Đêm ấy, hai thành phố vẫn sáng đèn như mọi ngày.

Chỉ có một chiếc vali đã được đặt sẵn bên cửa và một bàn ăn nhỏ ở quán mì mà ngày mai sẽ có thêm một người ngồi cùng.
`),
  },
  {
    label: "Lời gửi cuối tập",
    paragraphs: passage(`
Em này,

Kể đến đây, tự nhiên anh cũng thấy hơi háo hức về cuộc hẹn sắp tới của chúng mình.

Anh đã nghĩ đến vài món muốn ăn cùng em, vài bản nhạc muốn nghe chung và cả những câu chuyện mà anh nghĩ gặp nhau rồi kể sẽ vui hơn.

Còn đi đâu, làm gì, chắc mình cứ thong thả thôi nhỉ?

Anh để dành những điều còn lại cho ngày gặp em.

Chúc em ngủ ngon.

Hẹn gặp em vào ngày 24 nhé!

Hẹn gặp em ở tấm bưu thiếp tiếp theo.
`),
  },
];

const episode12Script: ScriptSection[] = [
  {
    label: "Lời mở đầu",
    paragraphs: passage(`
Em này, anh có một thắc mắc.

Không biết những người đã yêu nhau ba mươi, bốn mươi năm, khi chuẩn bị cho một buổi hẹn, họ có còn đứng trước tủ quần áo thật lâu để chọn xem hôm nay nên mặc gì không nhỉ?

Họ có còn đến sớm một chút, để ý xem người kia có thay đổi kiểu tóc, hay thỉnh thoảng vẫn nghĩ ra vài điều bất ngờ dành cho nhau?

Câu chuyện tối nay bắt đầu từ một buổi hẹn như thế.

Chỉ có điều, khi ấy, cả hai vẫn còn rất trẻ.
`),
  },
  {
    label: "Câu chuyện",
    paragraphs: passage(`
Một buổi tối tháng Mười Hai, trong nhà hàng nhỏ nằm dưới những tán cây ven đường, có một chàng trai đã đổi chỗ ngồi đến hai lần.

Ban đầu, anh chọn chiếc bàn cạnh cửa sổ. Sau đó lại thấy chiếc bàn ngoài hiên có vẻ dễ chịu hơn.

Đến khi người phục vụ mang thực đơn ra lần thứ ba, anh quyết định ngồi yên.

Anh đang đợi một cô gái.

Cuộc hẹn đầu tiên của họ.

Cô đến muộn vài phút, mặc một chiếc váy màu kem, mái tóc còn hơi rối vì gió.

“Anh đợi em lâu chưa?”

“Anh cũng vừa đến thôi.”

Người phục vụ đứng gần đó khẽ mỉm cười.

Bữa tối hôm ấy kéo dài gần ba tiếng.

Họ nói về những bộ phim yêu thích, những chuyến đi chưa thực hiện, về một hiệu sách mà cả hai từng ghé qua rất nhiều lần nhưng chưa bao giờ tình cờ gặp nhau.

Đến khi nhà hàng bắt đầu thu dọn bàn ghế, anh mới đề nghị đưa cô về.

Nhà cô cách đó hai con phố.

Vậy mà hôm ấy, cả hai lại chọn đi vòng qua công viên, nơi những dây đèn Giáng sinh vừa được thắp sáng.

Đến trước cửa nhà, anh đứng tần ngần một lúc rồi hỏi:

“Cuối tuần sau em có muốn gặp anh nữa không?”

Cô cười.

“Thế anh định để em đợi đến tận cuối tuần sau à?”

Họ có thêm rất nhiều cuộc hẹn sau đó.

Có lần cùng nhau đi xem một triển lãm tranh mà cả hai đều chẳng hiểu lắm. Có lần dành trọn một buổi chiều trong hiệu sách, mỗi người say mê đọc một cuốn ở hai góc khác nhau.

Trong một chuyến đi biển, họ từng ngồi đến tận khi trời tối chỉ để tranh luận xem nếu sau này có một căn nhà gần biển thì nên trồng cây gì trước sân.

Rồi họ kết hôn.

Căn nhà đầu tiên của hai người nằm trên tầng năm của một khu chung cư giữa thành phố.

Chẳng có biển.

Nhưng ngoài ban công vẫn đủ chỗ cho hai chiếc ghế và vài chậu hoa.

Những năm sau đó, căn nhà có thêm tiếng trẻ con, những món đồ chơi nằm khắp nơi và một chiếc tủ lạnh dán đầy thời khóa biểu.

Có những bữa tối, hai người thay phiên nhau ăn vì một trong hai phải dỗ con ngủ.

Có những hôm nằm xuống giường, cô định kể cho anh nghe một chuyện ở công ty. Kể được nửa chừng, quay sang đã thấy anh ngủ say.

Rồi một chiều thứ Sáu, trong lúc đang làm việc, cô nhận được tin nhắn.

“Tối mai em có hẹn với ai chưa?”

Cô nhìn tên người gửi, hơi buồn cười.

“Có chứ. Với chồng em. Sao thế?”

“Thế em hỏi hộ anh xem chồng em có cho anh mời em đi ăn tối không?”

Cô bật cười giữa văn phòng.

Tối hôm sau, bà ngoại sang trông hai đứa nhỏ.

Anh đứng dưới sảnh đợi cô với một bó hoa trên tay.

Còn cô, sau gần nửa tiếng đứng trước tủ quần áo, cuối cùng cũng chọn được một chiếc váy màu kem.

Khi cô bước ra khỏi thang máy, anh nhìn cô một lúc lâu.

“Gì đấy? Trông em lạ lắm à?”

“Không. Anh đang nghĩ ngày trước mình cũng có mắt nhìn người phết.”

Cô đánh nhẹ vào vai anh.

Bữa tối hôm ấy, họ vẫn kể chuyện con cái, chuyện công việc, chuyện chiếc máy điều hòa trong phòng khách cần phải sửa.

Nhưng lần này, cô đã kể hết được câu chuyện ở công ty.

Và anh vẫn còn thức để nghe đến cuối.

Nhiều năm sau.

Vẫn vào một buổi tối tháng Mười Hai, dưới những tán cây được giăng đèn rực rỡ, có hai đôi khách ngồi ở hai chiếc bàn cạnh nhau.

Ở chiếc bàn bên trái, một chàng trai trẻ đang lúng túng rót rượu. Cô gái ngồi đối diện chống cằm, mỉm cười nghe anh kể chuyện.

Ở chiếc bàn bên phải, một người phụ nữ tóc bạc cũng đang chống cằm như thế.

Bà khẽ nghiêng người về phía chồng.

“Ông nhìn hai đứa bên kia kìa. Chắc mới hẹn hò.”

Ông quay sang nhìn rồi cười.

“Ngày xưa tôi có hồi hộp thế đâu nhỉ?”

“Thế ai là người đến sớm gần nửa tiếng, còn đổi bàn mấy lần?”

Ông ngạc nhiên.

“Sao bà biết?”

“Anh phục vụ kể cho tôi nghe từ lần thứ hai mình đến đây rồi.”

Hai người cùng bật cười.

Ăn tối xong, ông khoác áo cho bà. Ngoài phố, người ta đang mở một bản nhạc Giáng sinh cũ.

Đến đầu ngã tư, ông định rẽ về phía nhà thì bà khẽ kéo tay ông lại.

“Đi đâu đấy?”

“Thì về nhà.”

Bà khoác tay ông, chỉ về phía những hàng cây sáng đèn bên kia đường.

“Mình đi vòng qua công viên một chút nhé?”
`),
  },
  {
    label: "Lời gửi cuối mùa",
    paragraphs: passage(`
Em này,

Anh khá thích chi tiết hai người đi vòng qua công viên.

Ngày còn trẻ, có lẽ vì họ muốn được ở bên nhau lâu hơn một chút.

Còn mấy chục năm sau, dù đã cùng trở về một nhà, họ vẫn thích đi con đường xa hơn.

Dễ thương nhỉ?

Vậy là mình đã đi đến tấm bưu thiếp thứ mười hai rồi đấy.

Từ một người họa sĩ với vệt nắng vàng trên tấm vải trắng, cuộc trò chuyện giữa Mặt Trời và Mặt Trăng, cho đến cuộc hẹn của hai người đã cùng nhau đi qua gần cả một đời.

Một tháng trôi qua nhanh thật.

Anh không biết sau này em sẽ còn nhớ bao nhiêu câu chuyện trong số ấy.

Còn anh, chắc anh sẽ nhớ những buổi tối ngồi chọn nhạc, những lần thu âm lại chỉ vì đọc vấp một câu, và cả những hôm vừa gửi em một câu chuyện, anh đã bắt đầu nghĩ xem lần sau sẽ kể em nghe chuyện gì.

Ban đầu, anh chỉ nghĩ đến việc làm một điều gì đó nho nhỏ để em có thêm vài phút dễ chịu trước khi đi ngủ.

Rồi chẳng biết từ bao giờ, chính anh cũng bắt đầu mong chờ những tối thứ Ba, thứ Năm và Chủ nhật.

Cảm ơn em đã trở thành thính giả đặc biệt nhất của Little Postcard.

Nếu có một điều anh muốn giữ lại sau tất cả những tấm bưu thiếp này, có lẽ đó là niềm vui được kể chuyện cho em nghe.

À, còn một chuyện nữa.

Hôm 24 tới, nếu ăn tối xong mà em vẫn chưa buồn ngủ…

Mình cũng đi bộ thêm một đoạn nhé?

Chúc em ngủ ngon.
`),
  },
];

const episodeSpecialScript: ScriptSection[] = [
  {
    label: "Lời mở đầu",
    paragraphs: passage(`
Em này, hôm nay hơi khác một chút nhỉ?

Những lần trước, anh thường kể chuyện cho em nghe qua một chiếc điện thoại. Kể xong thì chúc em ngủ ngon, đôi khi còn chẳng biết em đã ngủ từ đoạn nào.

Hôm nay thì anh có thể nhìn thấy người đang nghe câu chuyện của mình rồi.

Thực ra, anh đã nghĩ khá lâu xem nên kể chuyện gì vào một buổi tối như thế này. Cuối cùng, anh chọn một câu chuyện về hai người và một tấm bưu thiếp chưa được viết.
`),
  },
  {
    label: "Câu chuyện",
    paragraphs: passage(`
Ở một thành phố nhỏ ven biển, có một cửa hàng bán bưu thiếp nằm ngay góc phố.

Chủ cửa hàng là một ông cụ đã ngoài bảy mươi. Ông có một thói quen khá thú vị. Mỗi khi có khách mua bưu thiếp, ông thường hỏi họ định gửi cho ai.

Một chiều tháng Mười Hai, có một chàng trai ghé vào cửa hàng.

Anh đứng chọn rất lâu rồi lấy một tấm bưu thiếp có hình hai chiếc ghế gỗ đặt cạnh nhau, hướng ra biển.

Ông cụ hỏi:

“Cậu định gửi cho ai thế?”

“Cho một người ở khá xa ạ.”

“Có điều gì quan trọng muốn nói với người ấy à?”

Chàng trai cười.

“Cũng chẳng có gì quan trọng lắm. Cháu chỉ muốn cô ấy có thêm một chuyện vui để đọc vào cuối ngày.”

Kể từ hôm đó, cứ vài ngày, chàng trai lại ghé qua. Khi thì chọn một tấm có hình con mèo nằm ngủ bên cửa sổ, khi thì một con đường đầy lá, khi lại là một căn nhà nhỏ sáng đèn giữa trời đông.

Trên mỗi tấm bưu thiếp, anh viết một câu hỏi.

Nếu hôm nay là một màu sắc, em sẽ chọn màu gì?

Nếu được quay lại một khoảnh khắc trong quá khứ, em muốn trở về lúc nào?

Một ngày bình yên của em sẽ trông như thế nào?

Có những tấm nhận được hồi âm rất nhanh. Có những tấm phải đợi vài ngày. Cũng có những tấm chẳng nhận được câu trả lời.

Một hôm, ông cụ tò mò hỏi:

“Cậu không sốt ruột khi người ta không trả lời à?”

Chàng trai nghĩ một lúc.

“Cũng có lúc cháu tò mò chứ. Nhưng chắc cô ấy còn nhiều việc phải làm. Với cả, có những câu hỏi mà chính cháu cũng chưa chắc trả lời được ngay.”

Ông cụ gật đầu rồi tiếp tục sắp xếp những tấm thiệp trên kệ.

Cứ như thế, những tấm bưu thiếp dần trở thành một phần nhỏ trong cuộc sống của chàng trai.

Thỉnh thoảng, khi đi ngang qua một cửa hàng đẹp, nghe được một bài hát hay hay bắt gặp một câu chuyện thú vị, anh lại nghĩ không biết cô gái ấy có thích không.

Có hôm chẳng có chuyện gì đặc biệt, anh vẫn muốn hỏi xem ngày hôm nay của cô thế nào.

Đến một buổi chiều cuối năm, chàng trai lại ghé cửa hàng.

Lần này, anh chọn một tấm bưu thiếp trắng. Không hình vẽ, không dòng chữ in sẵn.

Ông cụ nhìn anh, hỏi:

“Hôm nay cậu định viết gì?”

“Cháu chưa biết ạ.”

“Thế gửi đi đâu?”

“Lần này chắc cháu không cần gửi nữa. Cháu sắp được gặp cô ấy rồi.”

Ông cụ bật cười, cất con tem vừa lấy ra vào ngăn kéo.

“Vậy thì cậu cứ mang tấm thiệp trắng ấy đi.”

“Tại sao lại để trắng ạ?”

“Vì từ trước đến giờ, cậu luôn là người viết những dòng đầu tiên. Lần này, thử để hai người cùng viết xem sao.”

Chàng trai nhìn tấm bưu thiếp một lúc rồi mỉm cười.

Tối hôm ấy, chàng trai và cô gái ngồi đối diện nhau trong một quán nhỏ.

Anh đặt tấm bưu thiếp trắng lên bàn.

Cô gái cầm lên, lật qua lật lại rồi hỏi:

“Ơ, sao hôm nay chẳng có câu hỏi nào thế?”

“Thực ra là có một câu. Nhưng anh nghĩ câu này nên hỏi em trực tiếp.”

“Câu gì mà đặc biệt thế?”

Chàng trai im lặng một lúc.

“Trước đây, anh thường nghĩ xem hôm nay nên kể cho em nghe câu chuyện gì, hỏi em điều gì để hiểu em hơn. Nhưng gần đây, anh lại hay nghĩ đến những chuyện khác.”

“Chuyện gì?”

“Anh nghĩ đến những nơi mình có thể cùng đến, những món ăn có thể cùng thử. Anh tò mò không biết hai đứa sẽ thế nào khi cùng trải qua một ngày rất bình thường. Anh cũng muốn em biết nhiều hơn về anh, kể cả những điều chẳng có gì thú vị.”

Cô gái nhìn anh, chờ anh nói tiếp.

“Anh vẫn thích kể chuyện cho em nghe. Chỉ là bây giờ, anh muốn có thêm những câu chuyện mà cả hai đứa đều có mặt trong đó.”

Chàng trai đặt một chiếc bút bên cạnh tấm bưu thiếp.

Ngoài cửa sổ, thành phố vẫn đông người qua lại. Bản nhạc trong quán vừa kết thúc, một bản nhạc khác chậm rãi vang lên.

Tấm bưu thiếp vẫn còn để trắng.

Và có lẽ, câu chuyện của chàng trai và cô gái nên dừng lại ở đây.

Bởi phần tiếp theo sẽ cần đến lời của cả hai người.
`),
  },
  {
    label: "Lời kết",
    paragraphs: passage(`
Em này,

Thực ra, câu chuyện hôm nay cũng có một chút chuyện của anh trong đó.

Lúc bắt đầu trò chơi hai mươi ngày, anh chỉ nghĩ đơn giản là muốn làm một điều gì đó nho nhỏ cho em. Để sau một ngày bận rộn, em có thêm vài phút dành cho mình, còn anh có thêm cơ hội để hiểu em hơn.

Nhưng rồi chẳng biết từ lúc nào, anh cũng bắt đầu mong chờ những cuộc trò chuyện ấy.

Anh thích nghe em kể về một ngày của mình, thích cả những lúc hai đứa nói những chuyện chẳng đâu vào đâu. Đôi khi, gặp một điều gì đó thú vị trong ngày, anh cũng nghĩ đến việc sẽ kể cho em nghe.

Và anh nhận ra mình muốn dành nhiều thời gian hơn cho em.

Anh muốn biết em sẽ chọn món gì khi hai đứa cùng đi ăn, sẽ muốn đi đâu vào một ngày rảnh rỗi, hay sẽ cười thế nào khi anh kể một câu chuyện chẳng buồn cười lắm.

Anh cũng muốn em hiểu anh nhiều hơn. Một phiên bản rất đời thường của anh, có những điều thú vị, có những thiếu sót và đôi khi cũng hơi trẻ con một chút.

Anh nhớ em từng nói em không sống theo plan.

Thế nên hôm nay, anh cũng chẳng muốn lên một kế hoạch xem câu chuyện của hai đứa sẽ đi đến đâu. Chuyện sau này, mình cứ để thời gian và những gì cả hai dành cho nhau trả lời.

Nhưng có một điều ở hiện tại mà anh muốn nói rõ với em.

Anh thích em.

Và anh muốn hai đứa mình chính thức tìm hiểu nhau. Anh muốn chuyện này thật nghiêm túc, nhưng mình cứ từ từ, theo nhịp mà cả hai cảm thấy thoải mái.

Anh muốn có thêm những cuộc hẹn, những chuyến đi, những buổi tối ngồi kể chuyện cho nhau nghe như hôm nay. Anh cũng muốn được lắng nghe những câu hỏi của em, để em có thể hiểu anh theo cách mà em muốn.

Hai mươi ngày vừa rồi, anh là người chuẩn bị những câu hỏi, kể những câu chuyện và gửi những tấm bưu thiếp cho em.

Hôm nay, anh muốn dành lại một tấm bưu thiếp trắng.

Nếu có phần hai, anh muốn đó là câu chuyện do cả hai đứa cùng viết.

Em hãy cùng anh viết tiếp phần 2 nhé?
`),
  },
];

export const podcastEpisodes: PodcastEpisode[] = [
  {
    number: 1,
    slug: "tap-01-nghe-thuat-khong-nghi-qua-nhieu",
    title: "Nghệ thuật không nghĩ quá nhiều",
    tagline:
      "Một câu chuyện nhỏ về việc cho phép bản thân được bắt đầu, được trải nghiệm và tận hưởng cuộc sống tự nhiên hơn.",
    airDate: "2026-11-24",
    durationLabel: "7 phút 28 giây",
    status: "published",
    theme: "Nghệ thuật, cảm xúc và cách tận hưởng những điều bình thường trong cuộc sống.",
    keyMessage: "Đừng đợi đến khi mọi thứ hoàn hảo mới bắt đầu tận hưởng cuộc sống.",
    poster: {
      src: asset("/images/podcast/tap-01-nghe-thuat-khong-nghi-qua-nhieu.jpg"),
      alt: "Poster tập 01: xưởng vẽ buổi sáng ngập nắng, giá vẽ, tách cà phê và tấm bưu thiếp — Nghệ thuật không nghĩ quá nhiều",
      width: 1086,
      height: 1448,
    },
    audio: {
      // ?v= changes with each re-mix so browsers fetch the new file
      src: asset("/audio/podcast/tap-01-nghe-thuat-khong-nghi-qua-nhieu.mp3?v=2"),
      durationSeconds: 448,
    },
    script: episode01Script,
  },
  {
    number: 2,
    slug: "tap-02-cuoc-tro-chuyen-giua-mat-troi-va-mat-trang",
    title: "Cuộc trò chuyện giữa Mặt Trời và Mặt Trăng",
    tagline: "Một câu chuyện nhỏ về sự khác biệt, hiểu – và trân trọng thế giới của nhau.",
    airDate: "2026-11-26",
    durationLabel: "6 phút 16 giây",
    status: "published",
    theme: "Có những người khác nhau hoàn toàn, nhưng vẫn có thể hiểu và trân trọng thế giới của nhau.",
    keyMessage: "Không phải lúc nào chúng ta cũng cần giống nhau để có thể đồng hành.",
    poster: {
      src: asset("/images/podcast/tap-02-cuoc-tro-chuyen-giua-mat-troi-va-mat-trang.jpg"),
      alt: "Poster tập 02: bầu trời lúc chạng vạng, Mặt Trời vàng ấm bên trái và vầng trăng khuyết giữa trời sao bên phải — Cuộc trò chuyện giữa Mặt Trời và Mặt Trăng",
      width: 1086,
      height: 1448,
    },
    audio: {
      src: asset("/audio/podcast/tap-02-cuoc-tro-chuyen-giua-mat-troi-va-mat-trang.mp3?v=1"),
      durationSeconds: 376,
    },
    script: episode02Script,
  },
  {
    number: 3,
    slug: "tap-03-mot-ngay-chang-can-lam-gi-lon-lao",
    title: "Một ngày chẳng cần làm gì lớn lao",
    tagline:
      "Một ngày bình thường, nhưng đủ đầy những điều nhỏ bé khiến ta thấy cuộc sống thật dễ chịu.",
    airDate: "2026-11-29",
    durationLabel: "7 phút 17 giây",
    status: "published",
    keyMessage: "Không phải ngày nào cũng cần trở thành một câu chuyện thật lớn.",
    poster: {
      src: asset("/images/podcast/tap-03-mot-ngay-chang-can-lam-gi-lon-lao.jpg"),
      alt: "Poster tập 03: bậu cửa sổ lúc hoàng hôn với tách cà phê, bánh sừng bò, cuốn sách mở, máy ảnh và lá vàng bay — Một ngày chẳng cần làm gì lớn lao",
      width: 1086,
      height: 1448,
    },
    audio: {
      src: asset("/audio/podcast/tap-03-mot-ngay-chang-can-lam-gi-lon-lao.mp3?v=1"),
      durationSeconds: 437,
    },
    script: episode03Script,
  },
  {
    number: 3.1,
    badge: "Sunday Extra",
    slug: "tap-03-1-ngon-den-o-cua-so-cuoi-pho",
    title: "Ngọn đèn ở cửa sổ cuối phố",
    tagline:
      "Có những ánh sáng không quá rực rỡ, nhưng đủ để em biết rằng, mình không đi qua đêm tối một mình.",
    airDate: "2026-11-29",
    durationLabel: "3 phút 46 giây",
    status: "published",
    keyMessage: "Không phải mọi ánh sáng đều cần phải thật rực rỡ.",
    poster: {
      src: asset("/images/podcast/tap-03-1-ngon-den-o-cua-so-cuoi-pho.jpg"),
      alt: "Poster tập 03.1: con phố về đêm, ô cửa sổ sáng đèn vàng, đèn lồng và tách trà trên bàn đá ướt mưa — Ngọn đèn ở cửa sổ cuối phố",
      width: 1086,
      height: 1448,
    },
    audio: {
      src: asset("/audio/podcast/tap-03-1-ngon-den-o-cua-so-cuoi-pho.mp3?v=1"),
      durationSeconds: 226,
    },
    script: episode031Script,
  },
  {
    number: 4,
    slug: "tap-04-chiec-thuyen-giay-di-qua-mua-mua",
    title: "Chiếc thuyền giấy đi qua mùa mưa",
    tagline: "Một chuyến đi rất nhỏ, qua cơn mưa, khu vườn và những điều dịu dàng bất ngờ…",
    airDate: "2026-12-01",
    durationLabel: "5 phút 41 giây",
    status: "published",
    keyMessage: "Những điều đẹp nhất không cần phải ở lại thật lâu.",
    poster: {
      src: asset("/images/podcast/tap-04-chiec-thuyen-giay-di-qua-mua-mua.jpg"),
      alt: "Poster tập 04: chiếc thuyền giấy trôi trên dòng nước mưa trong khu vườn lúc hoàng hôn, đèn lồng, hoa cẩm tú cầu và cây cầu gỗ — Chiếc thuyền giấy đi qua mùa mưa",
      width: 1086,
      height: 1448,
    },
    audio: {
      src: asset("/audio/podcast/tap-04-chiec-thuyen-giay-di-qua-mua-mua.mp3?v=1"),
      durationSeconds: 341,
    },
    script: episode04Script,
  },
  {
    number: 5,
    slug: "tap-05-tiem-may-ao-cho-gio",
    title: "Tiệm may áo cho gió",
    tagline: "Câu chuyện về một cơn gió nhỏ, một ngày mệt mỏi, và một cánh cửa luôn sẵn lòng đón em trở về…",
    airDate: "2026-12-03",
    durationLabel: "9 phút 2 giây",
    status: "published",
    keyMessage: "Có những ngày, người luôn mang đến dịu dàng cho thế giới cũng cần một nơi để được chở che.",
    poster: {
      src: asset("/images/podcast/tap-05-tiem-may-ao-cho-gio.jpg"),
      alt: "Poster tập 05: tiệm may bên khung cửa sổ lúc hoàng hôn, chiếc máy may cổ, ngọn đèn vàng, chuông gió thủy tinh và dải vải voan bay theo gió — Tiệm may áo cho gió",
      width: 1086,
      height: 1448,
    },
    audio: {
      src: asset("/audio/podcast/tap-05-tiem-may-ao-cho-gio.mp3?v=3"),
      durationSeconds: 542,
    },
    script: episode05Script,
  },
  {
    number: 6,
    slug: "tap-06-nhung-ngay-minh-da-bo-lo",
    title: "Những ngày mình đã bỏ lỡ",
    tagline: "Có những điều không cần đợi đến một dịp đặc biệt. Một cuộc gọi, một lời hỏi thăm hay một buổi gặp mặt đôi khi đã đủ quý giá.",
    airDate: "2026-12-06",
    durationLabel: "6 phút 37 giây",
    status: "published",
    keyMessage: "Có những cuộc hẹn, chỉ cần mình thật sự muốn đến, là đã trở nên quý giá rồi.",
    poster: {
      src: asset("/images/podcast/tap-06-nhung-ngay-minh-da-bo-lo.jpg"),
      alt: "Poster tập 06: cuốn lịch tháng 6 trên bàn gỗ trong nắng chiều, dòng chữ khoanh đỏ “Chiều thứ bảy về ăn cơm với mẹ” và mẩu giấy “Mẹ chờ con nhé”, bên tách trà và lọ hoa cúc nhỏ — Những ngày mình đã bỏ lỡ",
      width: 1086,
      height: 1448,
    },
    audio: {
      src: asset("/audio/podcast/tap-06-nhung-ngay-minh-da-bo-lo.mp3?v=1"),
      durationSeconds: 397,
    },
    script: episode06Script,
  },
  {
    number: 7,
    slug: "tap-07-la-thu-gui-den-mot-ngay-chua-toi",
    title: "Lá thư gửi đến một ngày chưa tới",
    tagline: "Một căn nhà nhỏ trên sườn đồi, một cuốn sổ bìa nâu đầy lời nhắn của những người đến trước, và một lá thư đang chờ người đến sau.",
    airDate: "2026-12-08",
    durationLabel: "5 phút 44 giây",
    status: "published",
    keyMessage: "Biết đâu, trong một chuyến đi vào một ngày rất bình thường, em cũng sẽ mang về một câu chuyện nhỏ như thế.",
    poster: {
      src: asset("/images/podcast/tap-07-la-thu-gui-den-mot-ngay-chua-toi.jpg"),
      alt: "Poster tập 07: bên khung cửa sổ nhìn ra thung lũng lúc hoàng hôn, chú mèo vàng ngủ trên chăn len, cuốn sổ bìa nâu ghi “Gửi người sẽ đến đây sau tôi…”, tách trà, miếng bánh dâu và tấm ảnh thung lũng — Lá thư gửi đến một ngày chưa tới",
      width: 1199,
      height: 1312,
    },
    audio: {
      src: asset("/audio/podcast/tap-07-la-thu-gui-den-mot-ngay-chua-toi.mp3?v=1"),
      durationSeconds: 344,
    },
    script: episode07Script,
  },
  {
    number: 8,
    slug: "tap-08-nguoi-den-som-muoi-phut",
    title: "Người đến sớm mười phút",
    tagline: "Một quầy cà phê cạnh sân ga, một ông cụ luôn đến trước chuyến tàu chiều đúng mười phút, và một buổi chiều chẳng còn phải đợi ai.",
    airDate: "2026-12-10",
    durationLabel: "5 phút 32 giây",
    status: "published",
    keyMessage: "Một buổi chiều bình thường, có người ngồi bên cạnh, thong thả kể cho nhau nghe những chuyện đã xảy ra trong ngày.",
    poster: {
      src: asset("/images/podcast/tap-08-nguoi-den-som-muoi-phut.jpg"),
      alt: "Poster tập 08: hai ông bà cụ ngồi bên bàn gỗ tròn trong quầy cà phê cạnh sân ga, hai tách cà phê bốc khói và bó hoa gói giấy nâu, ngoài cửa kính chuyến tàu chiều đang vào ga — Người đến sớm mười phút",
      width: 1122,
      height: 1402,
    },
    audio: {
      src: asset("/audio/podcast/tap-08-nguoi-den-som-muoi-phut.mp3?v=1"),
      durationSeconds: 332,
    },
    script: episode08Script,
  },
  {
    number: 9,
    slug: "tap-09-nhung-noi-ta-chua-tung-den",
    title: "Những nơi ta chưa từng đến",
    tagline: "Một tấm bản đồ cũ, một chuyến đò ngang, và những vùng đất còn chờ được khám phá.",
    airDate: "2026-12-13",
    durationLabel: "4 phút 58 giây",
    status: "published",
    keyMessage: "Anh thích nghĩ rằng trên tấm bản đồ của mỗi người vẫn còn rất nhiều khoảng đất chưa được tô màu.",
    poster: {
      src: asset("/images/podcast/tap-09-nhung-noi-ta-chua-tung-den.jpg"),
      alt: "Poster tập 09: ông cụ đội mũ nồi chỉ lên tấm bản đồ cũ có đường bút đỏ, cậu cháu đeo ba lô chống cằm nhìn theo; ngoài hiên là chiếc xe đạp cũ, bến đò và dòng sông bên những vườn hoa vàng — Những nơi ta chưa từng đến",
      width: 1122,
      height: 1402,
    },
    audio: {
      src: asset("/audio/podcast/tap-09-nhung-noi-ta-chua-tung-den.mp3?v=1"),
      durationSeconds: 298,
    },
    script: episode09Script,
  },
  {
    number: 10,
    slug: "tap-10-nhung-nguoi-lon-tap-nhay",
    title: "Những người lớn tập nhảy",
    tagline: "Một phòng tập nhảy những ngày cuối năm, mười hai người lớn còn lẫn chân trái chân phải, và một sàn nhảy nơi chẳng còn ai cần đếm nhịp.",
    airDate: "2026-12-15",
    durationLabel: "5 phút 33 giây",
    status: "published",
    keyMessage: "Một hôm nào đó, khi bản nhạc yêu thích của chúng mình vang lên… May I have this dance?",
    poster: {
      src: asset("/images/podcast/tap-10-nhung-nguoi-lon-tap-nhay.jpg"),
      alt: "Poster tập 10: một nhóm người lớn cười tươi nhảy tự do trong phòng tập có gương lớn và cửa kính nhìn ra phố đêm, vòng hoa Giáng sinh và tờ lịch tháng 12 trên tường, cuốn sổ nhỏ nằm trên chiếc ghế phủ áo khoác — Những người lớn tập nhảy",
      width: 1122,
      height: 1402,
    },
    audio: {
      src: asset("/audio/podcast/tap-10-nhung-nguoi-lon-tap-nhay.mp3?v=1"),
      durationSeconds: 333,
    },
    script: episode10Script,
  },
  {
    number: 11,
    slug: "tap-11-cuoc-hen-khong-can-ly-do",
    title: "Cuộc hẹn không cần lý do",
    tagline: "Hai thành phố, hai tấm vé máy bay, một danh sách nhạc cứ dài dần và một quán mì nhỏ sắp có thêm một người ngồi cùng.",
    airDate: "2026-12-17",
    durationLabel: "4 phút 54 giây",
    status: "published",
    keyMessage: "Anh để dành những điều còn lại cho ngày gặp em.",
    poster: {
      src: asset("/images/podcast/tap-11-cuoc-hen-khong-can-ly-do.jpg"),
      alt: "Poster tập 11: góc phòng buổi tối bên cửa sổ nhìn ra thành phố lên đèn, chiếc vali đặt sẵn cạnh cửa, tách cà phê bốc khói, cuốn sách, tai nghe và điện thoại hiện tin nhắn mới trên bàn gỗ — Cuộc hẹn không cần lý do",
      width: 1086,
      height: 1448,
    },
    audio: {
      src: asset("/audio/podcast/tap-11-cuoc-hen-khong-can-ly-do.mp3?v=1"),
      durationSeconds: 294,
    },
    script: episode11Script,
  },
  {
    number: 12,
    slug: "tap-12-nhung-dieu-muon-giu-lai",
    title: "Những điều muốn giữ lại",
    tagline: "Một buổi hẹn đầu tiên dưới những tán cây giăng đèn, một buổi hẹn giữa những năm tháng bận rộn, và một buổi hẹn của hai mái tóc bạc. Tập khép lại mùa 1.",
    airDate: "2026-12-20",
    durationLabel: "6 phút 48 giây",
    status: "published",
    keyMessage: "Nếu có một điều anh muốn giữ lại sau tất cả những tấm bưu thiếp này, có lẽ đó là niềm vui được kể chuyện cho em nghe.",
    poster: {
      src: asset("/images/podcast/tap-12-nhung-dieu-muon-giu-lai.jpg"),
      alt: "Poster tập 12 (Season Finale): hai ông bà khoác tay nhau đi trên lối lát gạch trong công viên giăng đèn buổi tối, phía xa một đôi trẻ nắm tay đi cạnh cột đèn và chiếc ghế dài, lá vàng rơi trên đường — Những điều muốn giữ lại",
      width: 1122,
      height: 1402,
    },
    audio: {
      src: asset("/audio/podcast/tap-12-nhung-dieu-muon-giu-lai.mp3?v=2"),
      durationSeconds: 408,
    },
    script: episode12Script,
  },
  {
    number: 12.1,
    badge: "Đặc biệt",
    slug: "tap-12-1-tam-buu-thiep-khong-can-tem",
    title: "Tấm bưu thiếp không cần tem",
    tagline: "Hai mươi ngày, hai mươi câu hỏi. Và một tấm bưu thiếp còn để trống…",
    airDate: "2026-12-24",
    durationLabel: "7 phút 8 giây",
    status: "published",
    keyMessage: "Phần một, anh kể em nghe. Phần hai, mình cùng viết nhé.",
    poster: {
      src: asset("/images/podcast/tap-12-1-tam-buu-thiep-khong-can-tem.jpg"),
      alt: "Poster tập đặc biệt: tấm bưu thiếp trắng ghi “A New Chapter” cùng phong bì và chiếc bút trên bàn gỗ cạnh cửa sổ tuyết rơi, tách ca cao, đèn lồng, cây thông Giáng sinh và quả cầu tuyết — Tấm bưu thiếp không cần tem, mở ra Season 02: Câu chuyện của hai đứa mình",
      width: 1086,
      height: 1448,
    },
    audio: {
      src: asset("/audio/podcast/tap-12-1-tam-buu-thiep-khong-can-tem.mp3?v=1"),
      durationSeconds: 428,
    },
    script: episodeSpecialScript,
  },
  {
    number: 13, // only for ordering: a special carries no number
    special: true,
    slug: "loi-chuc-nam-moi",
    title: "Lời chúc năm mới",
    tagline: "Một lời chúc nhỏ dành cho em, vào đúng khoảnh khắc năm mới.",
    airDate: "2027-01-01",
    durationLabel: "1 phút 51 giây",
    status: "published",
    keyMessage: "2026 was our beginning. 2027 is our next chapter.",
    poster: {
      src: asset("/images/podcast/loi-chuc-nam-moi-3d.jpg"),
      alt: "Poster tập đặc biệt Lời chúc năm mới: tranh hoạt hình 3D hai người nắm tay, nhìn nhau trên ban công bên sông, phố cổ lên đèn và pháo hoa nở trên trời lúc giao thừa — A New Chapter 2027",
      width: 1086,
      height: 1448,
    },
    film: { poster: asset("/images/podcast/loi-chuc-nam-moi-3d-film.jpg"), durationSeconds: 111 },
  },
];

export const publishedEpisodes = podcastEpisodes.filter((e) => e.status === "published");

export function getEpisode(slug: string): PodcastEpisode | undefined {
  return publishedEpisodes.find((e) => e.slug === slug);
}

/** Four weeks of three episodes, as planned. */
/** "03", or "03.1" for a bonus episode. */
export function episodeNo(episode: Pick<PodcastEpisode, "number">): string {
  const [whole, part] = String(episode.number).split(".");
  return whole.padStart(2, "0") + (part ? `.${part}` : "");
}

/** "Tập 03" — or "Tập đặc biệt" for the special, which carries no number. */
export function episodeLabel(episode: Pick<PodcastEpisode, "number" | "special">): string {
  return episode.special ? "Tập đặc biệt" : `Tập ${episodeNo(episode)}`;
}

/** The episode that follows in the schedule (bonus episodes included). */
export function nextEpisode(episode: PodcastEpisode): PodcastEpisode | undefined {
  return [...podcastEpisodes].sort((a, b) => a.number - b.number).find((e) => e.number > episode.number);
}

/** Season weeks by air date, so a bonus episode joins its week without shifting the others. */
export function episodesByWeek(): { week: number; label?: string; range: string; episodes: PodcastEpisode[] }[] {
  const weeks = [
    { range: "24/11 – 29/11", from: "2026-11-24", to: "2026-11-30" },
    { range: "01/12 – 06/12", from: "2026-12-01", to: "2026-12-07" },
    { range: "08/12 – 13/12", from: "2026-12-08", to: "2026-12-14" },
    { range: "15/12 – 20/12", from: "2026-12-15", to: "2026-12-21" },
  ];
  const groups: { week: number; label?: string; range: string; episodes: PodcastEpisode[] }[] = weeks.map((w, i) => ({
    week: i + 1,
    range: w.range,
    episodes: podcastEpisodes
      .filter((e) => e.airDate >= w.from && e.airDate < w.to)
      .sort((a, b) => a.number - b.number),
  }));
  // Episodes after the four planned weeks (the specials) get their own group.
  const after = podcastEpisodes
    .filter((e) => e.airDate >= weeks[weeks.length - 1].to)
    .sort((a, b) => a.number - b.number);
  if (after.length) {
    const dm = (iso: string) => iso.slice(8, 10) + "/" + iso.slice(5, 7);
    const first = dm(after[0].airDate);
    const last = dm(after[after.length - 1].airDate);
    groups.push({ week: weeks.length + 1, label: "Tập đặc biệt", range: first === last ? first : `${first} – ${last}`, episodes: after });
  }
  return groups;
}

const WEEKDAYS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

/** "2026-11-24" → "Thứ Ba, 24/11/2026" */
export function formatAirDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${weekday}, ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}`;
}

/** "2026-11-24" → "T3 · 24/11" */
export function formatAirDateShort(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${day === 0 ? "CN" : `T${day + 1}`} · ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
}
