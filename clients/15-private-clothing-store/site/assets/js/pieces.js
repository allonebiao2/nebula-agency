// PCS. · les rayons et le numéro. Les paires, leurs vrais noms et leurs prix viennent de paires.js (_outils/catalogue.json).
export { PIECES, CATEGORIES } from './paires.js?v=20261224b';
export const WA = '2290166025312';
export const RAYONS = [
  { nom: 'Vêtements', titre: 'Les vêtements arrivent', texte: 'Dites ce que vous cherchez, on vous montre les pièces en privé.', demande: 'Bonjour Private Clothing Store, je cherche un vêtement. Pouvez-vous me montrer vos pièces ?' },
  { nom: 'Chaussures' },
  { nom: 'Accessoires', titre: 'Les accessoires arrivent', texte: 'Demandez à les voir avant tout le monde, directement sur WhatsApp.', demande: 'Bonjour Private Clothing Store, je cherche un accessoire. Pouvez-vous me montrer vos pièces ?' },
];
export const lien = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
export const francs = n => `${n.toLocaleString('fr-FR').replace(/\s/g, '\u00a0')}\u00a0F\u00a0CFA`;
export const prixDe = p => p.prix ? francs(p.prix) : 'Prix sur WhatsApp';
export const nomDe = p => p.nom.replace('« ', '«\u00a0').replace(' »', '\u00a0»');
export const entier = p => `${p.marque} ${nomDe(p)}`;
