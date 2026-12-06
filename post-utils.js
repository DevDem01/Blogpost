export function mapAuthoredPost(row) {
  if (!Array.isArray(row.body)) {
    throw new Error(`Post "${row.id}" has an invalid body.`);
  }

  return {
    id: row.id,
    title: row.title,
    game: row.game,
    category: row.category,
    summary: row.summary,
    coverImage: {
      src: row.cover_image_url || "../Homepage/elden-ring-exploration.svg",
      alt: row.title
    },
    body: row.body,
    relatedPostIds: Array.isArray(row.related_post_ids) ? row.related_post_ids : []
  };
}

export function bodyTextToSections(text) {
  const paragraphs = text
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return [{ heading: "Article", paragraphs }];
}

export function sectionsToBodyText(sections) {
  return sections
    .flatMap((section) => section.paragraphs)
    .join("\n\n");
}
