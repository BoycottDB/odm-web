import { safeTrack } from '@/lib/analytics';
import type { SourceSecondaire } from '@/types';

interface ListeSourcesProps {
  id: string;
  ouvert: boolean;
  secondaires: SourceSecondaire[];
  suivi: Record<string, unknown>;
}

// Liste dépliée sous « + N sur le même sujet » : une source par puce
export function ListeSources({ id, ouvert, secondaires, suivi }: ListeSourcesProps) {
  return (
    <ul id={id} hidden={!ouvert} className="list-disc pl-3.5 marker:text-neutral-400">
      {secondaires.map((source) => (
        <li key={source.lien}>
          <a
            href={source.lien}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block py-[3px] text-neutral-500 hover:text-accent-700 hover:underline transition-colors"
            onClick={() => safeTrack('secondary_source_click', { ...suivi, media: source.media, fiche: source.fiche })}
          >
            {source.media}
            {source.fiche && <span className="text-neutral-400"> (copie archivée)</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
