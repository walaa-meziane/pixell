import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      "dashboard": "Dashboard",
      "patients": "Patients",
      "intake": "AI Intake",
      "handover": "Handover",
      "analytics": "Analytics",
      "settings": "Settings",
      "sign_out": "Sign Out",
      "system_overview": "System Overview",
      "patient_registry": "Patient Registry",
      "emergency_ai_intake": "Emergency AI Intake",
      "welcome": "Welcome back",
      "profile_settings": "Profile Settings",
      "change_language": "Change Language",
      "upload_picture": "Upload Profile Picture",
      "save_changes": "Save Changes",
      "emergency_alert": "Emergency Alert"
    }
  },
  fr: {
    translation: {
      "dashboard": "Tableau de bord",
      "patients": "Patients",
      "intake": "Admission IA",
      "handover": "Relève",
      "analytics": "Analytique",
      "settings": "Paramètres",
      "sign_out": "Déconnexion",
      "system_overview": "Aperçu du système",
      "patient_registry": "Registre des patients",
      "emergency_ai_intake": "Admission IA Urgence",
      "welcome": "Bon retour",
      "profile_settings": "Paramètres du profil",
      "change_language": "Changer la langue",
      "upload_picture": "Charger une photo de profil",
      "save_changes": "Sauvegarder",
      "emergency_alert": "Alerte d'urgence"
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
