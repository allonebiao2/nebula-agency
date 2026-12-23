// PCS. · LE CATALOGUE : c'est ICI, et nulle part ailleurs, qu'on ajoute une pièce ou un prix.
// prix: null → « Prix sur WhatsApp ». Jamais un prix, une taille ou un état inventé.
export const WA = '2290166025312';
export const PIECES = [
  { id: 'hue-man', rayon: 1, nom: 'HUE MAN', marque: 'adidas × Pharrell Williams', prix: null, image: 'assets/images/paire.webp', pointures: [39, 40, 41, 42, 43, 44, 45, 46] },
];
export const RAYONS = [
  { nom: 'Vêtements', titre: 'Les vêtements arrivent', texte: 'Dites ce que vous cherchez, on vous montre les pièces en privé.', demande: 'Bonjour Private Clothing Store, je cherche un vêtement. Pouvez-vous me montrer vos pièces ?' },
  { nom: 'Chaussures', piece: 'hue-man' },
  { nom: 'Accessoires', titre: 'Les accessoires arrivent', texte: 'Demandez à les voir avant tout le monde, directement sur WhatsApp.', demande: 'Bonjour Private Clothing Store, je cherche un accessoire. Pouvez-vous me montrer vos pièces ?' },
];
export const lien = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
export const prixDe = p => p.prix ? `${p.prix.toLocaleString('fr-FR')} F` : 'Prix sur WhatsApp';
