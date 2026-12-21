export function JsonLd({ data }: { data: object }) {
  // Escaping "<" keeps any text from closing the script tag.
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
