import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { safeTrack } from '@/lib/analytics';
import type { SourceSecondaire } from '@/types';
import { ListeSources } from './ListeSources';
import { CATEGORIE_EXCLUE } from './etiquettes';

export interface Controverse {
  id: number | string;
  titre: string;
  date?: string | null;
  source_url: string;
  source_media?: string | null;
  sources_secondaires?: SourceSecondaire[];
  reponse?: string | null;
  categorie?: { nom: string; emoji?: string } | null;
}

export type SourceControverse = 'evenement' | 'beneficiaire';

export const formatDateCourte = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { year: '2-digit', month: 'short', day: 'numeric' });

// inline-block + py-[3px] : zone de toucher de 24 px de haut sur mobile, sans agrandir le texte
const lienClass = 'inline-block py-[3px] text-primary font-medium hover:text-accent-700 transition-colors';

interface LigneLiensProps {
  controverse: Controverse;
  sourceType: SourceControverse;
  marqueNom: string;
  blocNom: string;
}

// Nom du média de la source principale, sinon son domaine sans « www. »
const nomSourcePrincipale = (controverse: Controverse) => {
  if (controverse.source_media) return controverse.source_media;
  try {
    return new URL(controverse.source_url).hostname.replace(/^www\./, '');
  } catch {
    return 'Source';
  }
};

// « de BlackRock », « d'Unilever » : élision devant une voyelle ou un h
const deNom = (nom: string) => (/^[aeiouyhàâäéèêëîïôöùûü]/i.test(nom) ? `d'${nom}` : `de ${nom}`);

// « Source : Média ↗ », suivi de « + N sur le même sujet » qui déplie les autres sources,
// puis « Réponse de [acteur] ↗ » sur la ligne suivante
export const LigneLiens = ({ controverse, sourceType, marqueNom, blocNom }: LigneLiensProps) => {
  const [ouvert, setOuvert] = useState(false);
  const idListe = useId();
  const suivi = { marque: marqueNom, bloc: blocNom, source_type: sourceType, controverse_id: controverse.id };
  const secondaires = controverse.sources_secondaires ?? [];

  const lienPrincipal = (
    <a
      href={controverse.source_url}
      target="_blank"
      rel="noopener noreferrer"
      className={lienClass}
      onClick={() => safeTrack('source_click', suivi)}
    >
      {nomSourcePrincipale(controverse)} ↗
    </a>
  );

  const basculer = () => {
    if (!ouvert) safeTrack('sources_toggle', suivi);
    setOuvert(!ouvert);
  };

  return (
    <div className="text-xs leading-normal">
      <div>
        <span className="text-neutral-500">Source :</span> {lienPrincipal}
        {secondaires.length > 0 && (
          <button
            type="button"
            className="inline-block py-[3px] ml-1.5 whitespace-nowrap text-neutral-500 font-medium hover:text-accent-700 transition-colors cursor-pointer"
            aria-expanded={ouvert}
            aria-controls={idListe}
            onClick={basculer}
          >
            <span className="inline-flex items-center gap-1">
              + {secondaires.length} sur le même sujet
              <ChevronDown
                className={`w-3 h-3 motion-safe:transition-transform ${ouvert ? 'rotate-180' : ''}`}
                strokeWidth={2.5}
                aria-hidden="true"
              />
            </span>
          </button>
        )}
      </div>
      {secondaires.length > 0 && (
        <ListeSources id={idListe} ouvert={ouvert} secondaires={secondaires} suivi={suivi} />
      )}
      {controverse.reponse && (
        <div>
          <a
            href={controverse.reponse}
            target="_blank"
            rel="noopener noreferrer"
            className={lienClass}
            onClick={() => safeTrack('response_click', suivi)}
          >
            Réponse {deNom(blocNom)} ↗
          </a>
        </div>
      )}
    </div>
  );
};

// Date et catégorie sur une ligne d'informations, séparées par « · » ;
// catégorie en texte simple (sans pastille) pour ne pas alourdir l'affichage ; jamais « Autre »
export const LigneDateCategorie = ({ controverse }: { controverse: Controverse }) => {
  const categorie = controverse.categorie?.nom && controverse.categorie.nom !== CATEGORIE_EXCLUE ? controverse.categorie : null;
  if (!controverse.date && !categorie) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-2 text-xs mb-0.5">
      {controverse.date && <span className="font-semibold text-secondary-dark">{formatDateCourte(controverse.date)}</span>}
      {controverse.date && categorie && <span className="text-neutral-400" aria-hidden="true">·</span>}
      {categorie && (
        <span className="font-medium text-neutral-500">
          {categorie.emoji && <span className="mr-1">{categorie.emoji}</span>}
          {categorie.nom}
        </span>
      )}
    </div>
  );
};
