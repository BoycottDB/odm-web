import type { ReactNode } from 'react';
import { safeTrack } from '@/lib/analytics';
import type { SourceSecondaire } from '@/types';

interface ListeSourcesProps {
  id: string;
  ouvert: boolean;
  principale: ReactNode;
  secondaires: SourceSecondaire[];
  suivi: Record<string, unknown>;
}

// Liste dépliée sous « Sources (N) » : source principale puis « Sur le même sujet »
export function ListeSources({ id, ouvert, principale, secondaires, suivi }: ListeSourcesProps) {
  return (
    <ul id={id} hidden={!ouvert} className="list-disc pl-3.5 marker:text-neutral-400">
      <li>
        <span className="text-neutral-500">Source principale :</span> {principale}
      </li>
      <li>
        <span className="text-neutral-500">Sur le même sujet :</span>{' '}
        {secondaires.map((source, index) => (
          <span key={source.lien}>
            {index > 0 && <span className="text-neutral-400" aria-hidden="true"> · </span>}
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
          </span>
        ))}
      </li>
    </ul>
  );
}
