import { serializeGraph } from '@/lib/schema';

export default function SchemaScript({ graph }) {
  if (!graph || !Array.isArray(graph['@graph']) || graph['@graph'].length === 0) {
    return null;
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeGraph(graph) }}
    />
  );
}
