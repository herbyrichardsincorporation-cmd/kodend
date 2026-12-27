import { ConvexError } from "convex/values"

const TEXT: Record<string, string> = {
  BAD_NAME: "Écrivez votre nom et votre prénom.",
  BAD_EMAIL: "Cette adresse e-mail n'est pas complète. Exemple : nom@gmail.com",
  BAD_PHONE: "Ce numéro n'est pas complet. Exemple : 3114 2696",
  BAD_TOPIC: "Choisissez une réponse dans la liste.",
  BAD_MESSAGE: "Écrivez votre message, en une phrase au moins et sans dépasser une page.",
  BAD_TITLE: "Écrivez un titre, de 3 à 120 lettres.",
  BAD_SUMMARY: "Écrivez un petit résumé.",
  BAD_BODY: "Écrivez le texte de l'article.",
  BAD_DATE: "Choisissez une date.",
  BAD_PHOTO: "Choisissez une photo JPG, PNG ou WebP.",
  BAD_PDF: "Choisissez un fichier PDF.",
  TOO_HEAVY: "Ce fichier est trop lourd. Choisissez-en un plus léger.",
  NO_FILE: "Choisissez un fichier.",
  NO_NETWORK: "Choisissez le réseau.",
  NO_LINK: "Collez le lien de votre page.",
  BAD_LINK: "Ce lien ne mène pas à votre page sur ce réseau. Ouvrez votre page, copiez son lien et collez-le ici.",
  BAD_CLIENT_ID: "Le Client ID finit par .apps.googleusercontent.com. Copiez-le en entier.",
  BAD_CLIENT_SECRET: "Ce code n'est pas complet. Copiez le Client secret en entier.",
  TOO_MANY: "Trop d'essais à la suite. Attendez quelques minutes et réessayez.",
  NOT_SIGNED_IN: "Connectez-vous d'abord.",
  NOT_YOURSELF: "Vous ne pouvez pas retirer votre propre accès.",
  NO_PASSWORD_HERE: "Vous vous connectez avec Google : il n'y a pas de mot de passe à changer ici.",
  GOOGLE_ONLY: "Cette personne se connecte avec Google : elle n'a pas de mot de passe ici.",
  STILL_ADMIN: "Retirez d'abord son accès à l'administration.",
  FORBIDDEN: "Cette page est réservée à l'équipe.",
  GONE: "Cet élément n'existe plus. Rechargez la page.",
  UPLOAD_FAILED: "Le fichier n'est pas parti. Vérifiez votre connexion et réessayez.",
  // Better Auth
  USER_ALREADY_EXISTS: "Un compte existe déjà avec cet e-mail. Connectez-vous.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Un compte existe déjà avec cet e-mail. Connectez-vous.",
  INVALID_EMAIL_OR_PASSWORD: "L'e-mail ou le mot de passe n'est pas bon. Vérifiez-les et réessayez.",
  INVALID_EMAIL: "Cette adresse e-mail n'est pas complète. Exemple : nom@gmail.com",
  PASSWORD_TOO_SHORT: "Le mot de passe doit avoir 8 caractères ou plus.",
  PASSWORD_TOO_LONG: "Ce mot de passe est trop long : 128 caractères au plus.",
  INVALID_PASSWORD: "Ce n'est pas votre mot de passe actuel.",
  account_not_linked: "Cet e-mail a déjà un compte avec un mot de passe. Connectez-vous avec le mot de passe.",
  access_denied: "La connexion avec Google a été annulée.",
}

export const UNKNOWN = "Cela n'a pas marché. Vérifiez votre connexion et réessayez."

export function errorCode(e: unknown): string {
  if (e instanceof ConvexError) return String(e.data)
  if (e && typeof e === "object" && "code" in e && typeof e.code === "string") return e.code
  if (e instanceof Error) return e.message
  return ""
}

/** A sentence the person can act on. */
export const errorText = (e: unknown) => TEXT[errorCode(e)] ?? UNKNOWN
export const codeText = (code: string) => TEXT[code] ?? UNKNOWN
