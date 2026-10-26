import { FREE_SHIPPING_THRESHOLD, SHIPPING_COST, SITE } from './constants'

// La clé correspond au chemin : "about" => /about (voir INFO_LINKS dans constants.js)
export const INFO_PAGES = {
  about: {
    title: 'À propos',
    intro: `${SITE.name} est une boutique en ligne de vêtements et de chaussures, pensée pour le Maroc.`,
    sections: [
      { heading: 'Notre mission', text: 'Proposer des pièces modernes, confortables et accessibles, avec un service simple : vous commandez en ligne et vous payez à la réception.' },
      { heading: 'Nos engagements', text: 'Des photos fidèles, des prix clairs, un stock à jour et une équipe qui vous rappelle pour confirmer chaque commande.' },
    ],
  },
  contact: {
    title: 'Contact',
    intro: 'Une question sur une commande, une taille ou une livraison ? Écrivez-nous.',
    sections: [
      { heading: 'Horaires', text: 'Du lundi au samedi, de 9h à 19h. Réponse WhatsApp en général sous quelques heures.' },
    ],
  },
  delivery: {
    title: 'Livraison',
    intro: 'Nous livrons partout au Maroc.',
    sections: [
      { heading: 'Frais de livraison', text: `${SHIPPING_COST} MAD par commande. La livraison est gratuite à partir de ${FREE_SHIPPING_THRESHOLD} MAD d'achat.` },
      { heading: 'Délais', text: 'Après confirmation par téléphone, comptez en général 24 à 72 heures selon votre ville.' },
      { heading: 'À la réception', text: 'Vérifiez votre colis en présence du livreur, puis réglez le montant indiqué sur votre confirmation de commande.' },
    ],
  },
  'cash-on-delivery': {
    title: 'Paiement à la livraison',
    intro: 'Vous ne payez rien en ligne : le règlement se fait en espèces lors de la réception.',
    sections: [
      { heading: 'Comment ça marche', text: '1. Vous passez commande. 2. Notre équipe vous appelle pour confirmer. 3. Vous recevez votre colis et vous payez le livreur.' },
      { heading: 'Montant à prévoir', text: 'Le total exact (articles et livraison) est affiché sur la page de confirmation. Pensez à préparer la monnaie.' },
    ],
  },
  terms: {
    title: 'Conditions générales',
    intro: 'Modèle à faire valider avant la mise en ligne.',
    sections: [
      { heading: 'Commandes', text: "Une commande est définitive après confirmation par notre équipe. Nous pouvons l'annuler en cas de rupture de stock ou d'adresse injoignable." },
      { heading: 'Prix', text: 'Les prix sont en dirhams marocains (MAD). Le montant à payer est celui affiché à la validation de la commande.' },
      { heading: 'Retours et échanges', text: 'À compléter selon votre politique (délai, état des articles, frais).' },
    ],
  },
  privacy: {
    title: 'Politique de confidentialité',
    intro: 'Modèle à faire valider avant la mise en ligne.',
    sections: [
      { heading: 'Données collectées', text: "Nom, téléphone, adresse et email (facultatif), uniquement pour traiter et livrer votre commande." },
      { heading: 'Utilisation', text: 'Vos données ne sont ni vendues ni partagées, sauf avec le transporteur pour la livraison.' },
      { heading: 'Vos droits', text: `Vous pouvez demander l'accès, la rectification ou la suppression de vos données en écrivant à ${SITE.email}.` },
    ],
  },
}