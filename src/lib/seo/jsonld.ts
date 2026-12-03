/** A schema.org JSON-LD <script> tag. "<" is escaped so the data can never close the tag early. */
export function jsonLdTag(data: object): string {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data });
  return `<script type="application/ld+json">${json.replaceAll("<", "\\u003c")}</script>`;
}
