// Les questions de la commande. On change une question ici, elle change sur l'écran et dans le message WhatsApp.
// genre : 'un' (une réponse), 'plus' (plusieurs), 'mot' (une ligne), 'texte' (quelques phrases) · si : pour quels services · libre : on peut passer
// une réponse qui commence par « ! » efface les autres (« Rien pour l'instant ») · m : le mot qui l'annonce dans le message
const a = (...l) => s => l.some(x => s.has(x));
const site = a('catalogue', 'vitrine', 'boutique', 'portfolio'), vend = a('catalogue', 'boutique'), page = a('vitrine', 'portfolio'), fete = a('evenement'), noces = a('faire-part'), avis = a('avis-google'), domaine = a('domaine');
const commerce = s => site(s) || avis(s) || domaine(s) && !fete(s) && !noces(s), jour = s => fete(s) || noces(s), forme = s => site(s) || jour(s), tous = () => true;

export const ECRANS = [
  { nom: 'Votre choix', titre: 'Que voulez-vous ?' },
  { nom: 'Vous', titre: 'Faisons connaissance.', m: '', q: [
    { id: 'nom', genre: 'mot', t: 'Votre prénom et votre nom', plein: 'name', maj: 1 },
    { id: 'tel', genre: 'mot', t: 'Votre numéro WhatsApp', plein: 'tel', tel: 1, faux: v => v.replace(/\D/g, '').length < 8 && 'Ce numéro est trop court.' },
    { id: 'commerce', genre: 'mot', si: commerce, t: 'Le nom de votre commerce', plein: 'organization', maj: 1 },
    { id: 'metier', genre: 'mot', si: commerce, t: s => page(s) && !vend(s) ? 'Votre métier' : 'Ce que vous vendez' },
    { id: 'fete', genre: 'mot', si: fete, t: 'Le nom de votre événement', maj: 1 },
    { id: 'maries', genre: 'mot', si: noces, t: 'Les prénoms des mariés', maj: 1 },
    { id: 'ville', genre: 'mot', t: s => jour(s) && !commerce(s) ? 'Votre ville' : 'Votre ville et votre quartier', plein: 'address-level2', maj: 1 },
    { id: 'genre', genre: 'un', si: fete, m: 'Genre', t: 'C’est quel genre d’événement ?', o: ['Concert ou soirée', 'Anniversaire', 'Baptême ou communion', 'Conférence ou formation', 'Lancement', 'Autre'] }] },
  { nom: 'Votre objectif', titre: 'Votre objectif.', m: 'MON OBJECTIF', q: [
    { id: 'objectif', genre: 'plus', si: s => commerce(s) && !(domaine(s) && s.size === 1) || jour(s), m: 'Je veux', t: 'Quel est votre objectif ?', o: s => [
      ...(site(s) ? ['Vendre plus', 'Être trouvé sur Google', 'Faire plus sérieux', 'Répéter moins mes prix', 'Vendre plus loin', 'Avoir des rendez-vous', 'Montrer mon travail'] : []),
      ...(avis(s) ? ['Avoir plus d’avis Google', 'Rassurer mes clients'] : []), ...(fete(s) ? ['Remplir la salle', 'Savoir qui vient', 'Informer les invités', 'Attirer des partenaires'] : []),
      ...(noces(s) ? ['Prévenir tout le monde', 'Savoir qui vient', 'Toucher la famille au loin', 'Marquer les esprits'] : [])].filter((x, i, l) => l.indexOf(x) === i) },
    { id: 'bloque', genre: 'plus', si: site, m: 'Ce qui me bloque', t: 'Qu’est-ce qui vous bloque aujourd’hui ?', o: ['On me demande les prix sans arrêt', 'On m’écrit, puis on disparaît', 'On ne me connaît pas', 'Mes photos sont faibles', 'Je perds des commandes', '!Rien, je veux grandir'] },
    { id: 'reussite', genre: 'texte', si: s => site(s) || fete(s), m: 'Ce sera réussi si', t: s => site(s) ? 'Dans trois mois, qu’est-ce qui doit avoir changé ?' : 'Ce sera réussi si…', ex: s => site(s) ? 'Exemple : cinq commandes par jour, sans répéter mes prix.' : 'Exemple : 300 personnes, et tout le monde a trouvé la salle.' }] },
  { nom: s => site(s) ? 'Vos clients' : 'Votre public', titre: s => site(s) || avis(s) ? 'Vos clients.' : 'Votre public.', m: 'MES CLIENTS', q: [
    { id: 'clients', genre: 'plus', si: s => site(s) || fete(s), m: s => site(s) ? 'Ce sont' : 'Je veux voir', t: s => site(s) ? 'Qui sont vos clients ?' : 'Qui doit venir ?', o: ['Des femmes', 'Des hommes', 'Des jeunes', 'Des familles', 'Des entreprises', 'La diaspora', 'Des touristes', '!Tout le monde'] },
    { id: 'viennent', genre: 'plus', si: s => site(s) || avis(s), m: 'On me trouve par', t: 'Aujourd’hui, on vous trouve comment ?', o: ['Le bouche-à-oreille', 'Mes statuts WhatsApp', 'Facebook', 'Instagram', 'TikTok', 'Google', 'On passe devant', 'La publicité payée', '!Je débute'] }] },
  { nom: 'Vos envies', titre: 'Ce que vous voulez.', m: 'CE QUE JE VOUDRAIS', q: [
    { id: 'voudrais', genre: 'texte', si: s => forme(s) || avis(s), m: 'Avec mes mots', t: 'Décrivez ce que vous voudriez, avec vos mots', ex: s => site(s) ? 'Exemple : mes robes en grand, par taille. Un site chic, mais simple pour ma cliente.' : jour(s) ? 'Exemple : quelque chose de chic, avec notre photo au début.' : 'Exemple : un petit chevalet noir et or, pour mes tables.' },
    { id: 'combien', genre: 'un', si: vend, m: 'Produits à montrer', t: 'Combien de produits à montrer ?', o: ['Moins de 20', '20 à 50', '50 à 100', 'Plus de 100'] },
    { id: 'gestes', genre: 'plus', si: page, m: 'On doit pouvoir', t: 'Sur votre site, on doit pouvoir…', o: ['Voir mes prix', 'Prendre rendez-vous', 'Demander un devis', 'Voir mes réalisations', 'Lire mon histoire', 'Trouver mon adresse', 'Lire les avis de mes clients'] },
    { id: 'date', genre: 'mot', si: jour, m: 'La date', t: 'La date et l’heure', ex: 'Samedi 14 mars, 16 h' },
    { id: 'lieu', genre: 'mot', si: jour, m: 'Le lieu', t: s => noces(s) ? 'Les lieux : mairie, église, salle' : 'Le lieu', maj: 1 },
    { id: 'invites', genre: 'un', si: jour, m: 'Personnes attendues', t: 'Combien de personnes attendez-vous ?', o: ['Moins de 50', '50 à 200', '200 à 500', 'Plus de 500'] },
    { id: 'entree', genre: 'un', si: fete, m: 'L’entrée', t: 'L’entrée est…', o: ['Gratuite', 'Payante', 'Sur invitation'] },
    { id: 'style', genre: 'un', si: forme, m: 'Style', t: 'Quel style vous ressemble ?', o: ['Luxe et élégant', 'Simple et clair', 'Coloré et vivant', 'Moderne', 'Chaleureux, fait main', 'Je vous fais confiance'] },
    { id: 'couleurs', genre: 'plus', si: s => forme(s) || avis(s), m: 'Couleurs', t: 'Vos couleurs', teintes: { Noir: '#111318', Blanc: '#fff', Beige: '#e2cfae', Or: '#c9a14a', Marron: '#6d4429', Rouge: '#cf2b2b', Rose: '#ef86a8', Orange: '#ef7f22', Jaune: '#f2c832', Vert: '#23875a', Bleu: '#2f62e6', Violet: '#7a4bc9' }, o: s => ['Noir', 'Blanc', 'Beige', 'Or', 'Marron', 'Rouge', 'Rose', 'Orange', 'Jaune', 'Vert', 'Bleu', 'Violet', '!Choisissez pour moi'] },
    { id: 'aussi', genre: 'plus', si: forme, libre: 1, m: 'Et aussi', t: 'Vous voulez aussi…', o: s => [...(jour(s) ? ['De la musique', 'Le plan pour venir', 'Les réponses des invités', 'Une affiche avec QR code', 'Une version en anglais'] : ['De la musique', 'Le plan pour venir', 'Les avis de mes clients', 'Une affiche avec QR code', 'Une version en anglais'])] },
    { id: 'modele', genre: 'mot', si: forme, libre: 1, m: 'J’aime bien', t: 'Un site ou une page que vous aimez', ex: 'Un lien, ou un nom' },
    { id: 'com', genre: 'mot', si: domaine, libre: 1, m: 'Mon nom en .com', t: 'Le nom en .com que vous voulez', ex: 'maboutique.com' }] },
  { nom: 'Le départ', titre: 'Pour bien démarrer.', m: 'POUR DÉMARRER', q: [
    { id: 'deja', genre: 'plus', si: s => forme(s) || avis(s), m: 'J’ai déjà', t: 'Qu’est-ce que vous avez déjà ?', o: s => [...(commerce(s) ? ['Mes photos', 'Mes prix', 'Mon logo', 'Mes textes', 'Une page sur les réseaux', 'Ma place sur Google Maps', 'Un site à refaire'] : [...(fete(s) ? ['L’affiche'] : []), 'Des photos', 'Le programme', 'Les textes', 'Un logo ou des initiales']), '!Rien pour l’instant'] },
    { id: 'pages', genre: 'mot', si: commerce, libre: 1, m: 'Mes pages', t: 'Vos pages Facebook, Instagram, TikTok', ex: 'Un lien, ou un nom' },
    { id: 'quand', genre: 'un', m: 'Pour quand', t: 'Vous le voulez pour quand ?', o: ['Le plus vite possible', 'Cette semaine', 'Dans deux semaines', 'Ce mois-ci', 'J’ai le temps'] },
    { id: 'moitie', genre: 'un', m: 'La moitié pour démarrer', t: 'La moitié pour démarrer, vous la réglez quand ?', o: ['Aujourd’hui', 'Cette semaine', 'À la fin du mois', 'Je me renseigne d’abord'] },
    { id: 'connu', genre: 'un', m: 'Je vous ai connus par', t: 'Comment nous avez-vous connus ?', o: ['TikTok', 'Facebook', 'Instagram', 'Un statut WhatsApp', 'Google', 'Un ami', 'Un partenaire NEBULA'] },
    { id: 'reste', genre: 'texte', libre: 1, m: 'À savoir aussi', t: 'Autre chose à nous dire ?', ex: 'Une question, une idée, une contrainte.' }] },
  { nom: 'L’envoi', titre: 'Relisez, et envoyez.' },
];
export const lire = (v, s) => typeof v === 'function' ? v(s) : v;
export const pose = (e, s) => (e.q || []).filter(q => (q.si || tous)(s));
