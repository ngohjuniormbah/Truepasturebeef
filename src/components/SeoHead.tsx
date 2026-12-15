'use client';

interface SeoHeadProps {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
}

// Route metadata is defined by Next.js Metadata API. This component only adds
// structured data to the rendered page for search engines.
export function SeoHead({ structuredData }: SeoHeadProps) {
  if (!structuredData) return null;
  const json = JSON.stringify(structuredData).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
