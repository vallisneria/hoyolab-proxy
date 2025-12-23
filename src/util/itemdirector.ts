import { Item, ItemBuilder } from "@vallisneria/rss";
import { HoyolabNews } from "../scheme/mod.ts";

export class HoyolabItemDirector {
  buildItem(news: HoyolabNews): Item {
    const builder = new ItemBuilder();

    builder
      .title(news.post.subject)
      .link(new URL(`https://www.hoyolab.com/article/${news.post.post_id}`))
      .pubDateFromEpochMilliseconds(news.post.created_at * 1000)
      .guidNonPermalink(news.post.post_id)
      .author(news.user.nickname)
      .comments(
        new URL(`https://www.hoyolab.com/article/${news.post.post_id}?reply=1`),
      );

    if (news.video != undefined) {
      // 영상이 있을 경우
      const enclosureUrl = news.video.url;
      const enclosureLength = 0;
      const enclosureType = "video/mp4";
      const descriptionMedia = `<video controls src="${enclosureUrl}" />`;

      builder
        .description(descriptionMedia + `<p>${news.post.content}</p>`)
        .enclosure(
          new URL(enclosureUrl),
          enclosureLength,
          enclosureType,
        );
    } else if (news.cover_list != undefined && news.cover_list.length > 0) {
      // 이미지가 1개 이상 있을 경우
      const enclosureUrl = news.cover_list[0].url;
      const enclosureLength = parseInt(news.cover_list[0].size);
      const enclosureType = "image/jpeg";
      const descriptionMedia = `<img src="${enclosureUrl}" />`;

      builder
        .description(descriptionMedia + `<p>${news.post.content}</p>`)
        .enclosure(
          new URL(enclosureUrl),
          enclosureLength,
          enclosureType,
        );
    } else {
      // 영상이나 이미지 둘 다 없는 경우
      builder.description(`<p>${news.post.content}</p>`);
    }

    return builder.build();
  }
}
