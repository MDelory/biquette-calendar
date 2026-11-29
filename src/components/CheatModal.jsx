import { useEffect, useRef, useState } from 'react';
import { soundManager } from '../utils/audio';
import { useModalFocus } from '../utils/useModalFocus';

import classic1 from '../assets/images/cheat_classic_1.webp';
import classic2 from '../assets/images/cheat_classic_2.webp';
import classic3 from '../assets/images/cheat_classic_3.webp';
import classic4 from '../assets/images/cheat_classic_4.webp';

import sexy1 from '../assets/images/cheat_sexy_1.webp';
import sexy2 from '../assets/images/cheat_sexy_2.webp';
import sexy3 from '../assets/images/cheat_sexy_3.webp';
import sexy4 from '../assets/images/cheat_sexy_4.webp';

// Memory of last shown index to guarantee true randomness without immediate duplicate
let lastClassicIdx = -1;
let lastSexyIdx = -1;

function pickRandomVariation(day, isSexyMode) {
  const dayLabel = day === 1 ? '1er' : String(day);

  if (isSexyMode) {
    const sexyVariations = [
      {
        id: 'sexy-lantern',
        image: sexy1,
        badge: '🔞 ALERTE SÉDUCTION AU PÔLE NORD 🔞',
        title: 'Oh oh oh... Tu ne résistes pas à mon charme, Biquette ? 😏🕯️',
        intro: `Je t’ai vue approcher à la lueur de ma lanterne... Tu croyais vraiment pouvoir gruger les lutins et ouvrir la case du ${dayLabel} décembre en douce ?`,
        highlight:
          'Au Pôle Nord, les coquines impatientes qui essaient de tricher écopent d’un tête-à-tête exclusif au coin du feu avec le Père Noël en slip de bain rouge ! 🔥🩲 (Promis, j’apporte le chocolat chaud et les chocolats sur mes tablettes...)',
        joke: 'Allez, respire un grand coup, baisse la température de la pièce et attends sagement décembre pour la suite de mes visites nocturnes ! 😜🎅',
        buttonText: 'Promis Père Noël, je garde mes mains tranquilles 😇🔥',
      },
      {
        id: 'sexy-champagne',
        image: sexy2,
        badge: '🍾 COUPE DE CHAMPAGNE CALIENTE 🍾',
        title: 'Déjà impatiente de trinquer avec moi, Biquette ? 🥂✨',
        intro: `Je t'attendais au coin du feu sur ma peau de mouton, la coupe à la main et le pull déboutonné... mais tu es bien en avance sur le programme du ${dayLabel} décembre !`,
        highlight:
          'Chaque chose en son temps ! La patience rend les retrouvailles encore plus pétillantes... et infiniment plus chaudes ! 🔥💋',
        joke: 'Garde ta coupe au frais : je garde les bulles, mon sourire et mes muscles bien au chaud jusqu’au jour J ! 😉🥂',
        buttonText: 'Je trinquerai sagement le jour venu 🥂🔥',
      },
      {
        id: 'sexy-jacuzzi',
        image: sexy3,
        badge: '♨️ BAIN CHAUD DANS LA NEIGE & BRANCHE DE GUI ♨️',
        title: 'Prise au piège sous le gui dans mon jacuzzi ? 💋🌲',
        intro: `Tu voulais espionner ma pause détente dans l'eau fumante avant le ${dayLabel} décembre ? Regarde bien ce que je tiens dans la main : une branche de gui !`,
        highlight:
          'La tradition ancestrale du Pôle Nord est formelle : toute tricheuse surprise sous le gui doit un baiser passionné au Père Noël le plus séduisant de l’Arctique ! 💋♨️',
        joke: 'Enfile ton maillot de bain ou attends sagement sur la berge que l’heure de ta surprise arrive ! 😜💦',
        buttonText: 'J’évite le gui et je serai patiente 🙈💋',
      },
      {
        id: 'sexy-velvet',
        image: sexy4,
        badge: '🔥 ÉDITION VELOURS & ABDOS EN OR 🔥',
        title: 'Tu voulais inspecter la marchandise avant l’heure ? 😏🎄',
        intro: `Veste en velours ouverte au pied du grand sapin... Je préparais les cadeaux pour le ${dayLabel} décembre, mais je vois que tu as les yeux qui traînent !`,
        highlight:
          'Patience Biquette ! Les plus beaux cadeaux demandent un peu d’attente... Plus tu attends, plus le réveillon sera torride ! 🔥🎁',
        joke: 'Ferme les yeux, souffle un coup et attends sagement que le traîneau se pose chez toi ! 😉🎅',
        buttonText: 'Je ferme les yeux jusqu’à décembre 🙈🔥',
      },
    ];

    let nextIdx;
    do {
      nextIdx = Math.floor(Math.random() * sexyVariations.length);
    } while (nextIdx === lastSexyIdx && sexyVariations.length > 1);

    lastSexyIdx = nextIdx;
    return sexyVariations[nextIdx];
  } else {
    const classicVariations = [
      {
        id: 'classic-finger',
        image: classic1,
        badge: '🚨 RADAR ANTI-TRICHE DU PÔLE NORD 🚨',
        title: 'Oh oh oh... Pas si vite, Biquette ! 🖕🎅',
        intro: `Tu croyais vraiment pouvoir gruger les lutins et ouvrir la case du ${dayLabel} décembre en avance ?`,
        highlight:
          'Au Pôle Nord, les tricheurs et les enfants pas sages ne reçoivent qu’une seule chose : un gros sac de charbon bien poussiéreux ! 🪨',
        joke: 'Allez, range ta curiosité et attends sagement le jour J comme tout le monde ! 😜🎄',
        buttonText: 'Promis Père Noël, je serai sage 😇',
      },
      {
        id: 'classic-referee',
        image: classic2,
        badge: '🟥 CARTON ROUGE - FAUTE DE JEU AU PÔLE NORD 🟥',
        title: 'Coup de sifflet direct ! Hors-jeu, Biquette ! ⚽🎅',
        intro: `L'arbitre du Pôle Nord a vu ton tacle glissé pour essayer d'ouvrir la case du ${dayLabel} décembre avant le coup d'envoi officiel !`,
        highlight:
          'Expulsion immédiate vers le banc des remplaçants avec confiscation temporaire des papillotes en chocolat ! 🍫⛔',
        joke: 'Pas de triche sur le terrain de Noël : respecte le fair-play et attends le bon coup de sifflet ! 🎅⚡',
        buttonText: 'Je retourne sur le banc des remplaçants 🏃‍♀️',
      },
      {
        id: 'classic-police',
        image: classic3,
        badge: '🚔 POLICE POLAIRE - EXCÈS DE VITESSE DÉTECTÉ 🚔',
        title: 'Flashée à 99 km/h en direction de Noël ! 🚨🎅',
        intro: `Le radar automatique des rennes a détecté une tentative d'infraction flagrante sur la case du ${dayLabel} décembre !`,
        highlight:
          'Amende de 3 clémentines et retrait immédiat de 6 points de sagesse sur ton permis officiel du Père Noël ! 📜❄️',
        joke: 'Ralentis, Biquette ! Le traîneau n’a même pas encore atterri sur le toit ! 🦌🛑',
        buttonText: 'Je range mon traîneau et je ralentis 🚗',
      },
      {
        id: 'classic-cctv',
        image: classic4,
        badge: '📹 VIDÉOSURVEILLANCE DU PÔLE NORD - CAMÉRA 04 📹',
        title: 'PRISE LA MAIN DANS LES COOKIES ! 🍪😱',
        intro: `La caméra infrarouge du salon vient de filmer ta tentative d'effraction sur la case du ${dayLabel} décembre !`,
        highlight:
          'Flagrant délit enregistré en haute définition ! Toutes les preuves seront transmises directement au tribunal des lutins ! ⚖️🎅',
        joke: 'Repose ce cookie, lâche cette case et attends l’arrivée officielle du traîneau ! 🍪🛑',
        buttonText: 'J’ai rien fait, c’est le renne ! 🦌😂',
      },
    ];

    let nextIdx;
    do {
      nextIdx = Math.floor(Math.random() * classicVariations.length);
    } while (nextIdx === lastClassicIdx && classicVariations.length > 1);

    lastClassicIdx = nextIdx;
    return classicVariations[nextIdx];
  }
}

export default function CheatModal({ day, isSexyMode, onClose }) {
  // Initialize once per modal opening with a guaranteed non-consecutive random variation
  const [variation] = useState(() => pickRandomVariation(day, isSexyMode));
  const modalContentRef = useRef(null);

  useModalFocus(modalContentRef);

  // Play sound once on modal open without re-triggering on parent re-renders
  useEffect(() => {
    let bellTimer = null;
    if (isSexyMode) {
      soundManager.playDuffmanCheat();
    } else {
      soundManager.playBell(180);
      bellTimer = setTimeout(() => soundManager.playBell(140), 200);
    }

    return () => {
      if (bellTimer) clearTimeout(bellTimer);
      if (isSexyMode) {
        soundManager.stopDuffmanCheat();
      }
    };
  }, [isSexyMode]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className={`cheat-modal-overlay ${isSexyMode ? 'cheat-modal-sexy' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cheat-modal-title"
    >
      <div className="modal-backdrop" onClick={onClose} />

      <div
        ref={modalContentRef}
        className="cheat-modal-content"
        tabIndex={-1}
      >
        <button
          className="modal-close-btn"
          onClick={onClose}
          title="Fermer (Échap)"
          aria-label="Fermer"
        >
          ✕
        </button>

        <div className="cheat-modal-inner">
          <div className="cheat-badge">{variation.badge}</div>

          <div
            className="cheat-image-wrapper"
            onClick={() => {
              if (isSexyMode) soundManager.playDuffmanCheat();
              else soundManager.playBell(300);
            }}
            title={
              isSexyMode
                ? 'Clique pour rejouer le thème Duffman !'
                : 'Père Noël Anti-Triche'
            }
          >
            <img
              src={variation.image}
              alt="Père Noël anti-triche"
              className="cheat-santa-img"
              decoding="async"
            />
          </div>

          <h2 id="cheat-modal-title" className="cheat-title">{variation.title}</h2>

          <div className="cheat-text">
            <p>{variation.intro}</p>
            <p
              className={`cheat-highlight ${
                isSexyMode ? 'cheat-highlight-sexy' : ''
              }`}
            >
              {variation.highlight}
            </p>
            <p className="cheat-footer-joke">{variation.joke}</p>
          </div>

          <div className="cheat-actions">
            <button
              type="button"
              className={`btn-festive cheat-close-btn ${
                isSexyMode ? 'btn-sexy-glow' : ''
              }`}
              onClick={onClose}
            >
              <span>{variation.buttonText}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
