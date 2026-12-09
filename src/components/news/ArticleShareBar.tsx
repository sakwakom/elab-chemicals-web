"use client";

import { ShareMenu } from "@/components/ui/ShareMenu";

interface ArticleShareBarProps {
  title: string;
  url: string;
  excerpt: string;
}

export function ArticleShareBar({ title, url, excerpt }: ArticleShareBarProps) {
  return (
    <ShareMenu
      title={title}
      excerpt={excerpt}
      url={url}
      variant="bar"
      heading="Share Technical Guide"
    />
  );
}