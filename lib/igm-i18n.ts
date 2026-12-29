export type IGMLanguage = "en" | "fr" | "es" | "pt" | "ar";
export const IGM_LANGUAGE_NAMES: Record<IGMLanguage,string> = {
  en:"English",fr:"Français",es:"Español",pt:"Português",ar:"العربية"
};

const copy: Record<IGMLanguage,Record<string,string>> = {
  en:{
    home:"Home",explore:"Explore",create:"Create",chats:"Chats",more:"More",
    search:"Search",notifications:"Notifications",accountMenu:"Account menu",closeMenu:"Close menu",
    settings:"Settings",accountPreferences:"Account preferences",billing:"Subscription & billing",
    privacy:"Privacy & security",help:"Help & support",terms:"Terms & policies",
    ownerHeadquarters:"Owner Headquarters",ownerDescription:"Platform-wide controls",
    adminCentre:"Administrator Review Centre",adminDescription:"Reviews and moderation",
    restricted:"Restricted access",signOut:"Sign out"
  },
  fr:{
    home:"Accueil",explore:"Explorer",create:"Créer",chats:"Messages",more:"Plus",
    search:"Rechercher",notifications:"Notifications",accountMenu:"Menu du compte",closeMenu:"Fermer le menu",
    settings:"Paramètres",accountPreferences:"Préférences du compte",billing:"Abonnement et facturation",
    privacy:"Confidentialité et sécurité",help:"Aide et assistance",terms:"Conditions et politiques",
    ownerHeadquarters:"Espace propriétaire",ownerDescription:"Contrôles de la plateforme",
    adminCentre:"Centre de modération",adminDescription:"Avis et modération",
    restricted:"Accès réservé",signOut:"Se déconnecter"
  },
  es:{
    home:"Inicio",explore:"Explorar",create:"Crear",chats:"Chats",more:"Más",
    search:"Buscar",notifications:"Notificaciones",accountMenu:"Menú de cuenta",closeMenu:"Cerrar menú",
    settings:"Configuración",accountPreferences:"Preferencias de la cuenta",billing:"Suscripción y facturación",
    privacy:"Privacidad y seguridad",help:"Ayuda y soporte",terms:"Términos y políticas",
    ownerHeadquarters:"Centro del propietario",ownerDescription:"Controles de toda la plataforma",
    adminCentre:"Centro de revisión administrativa",adminDescription:"Reseñas y moderación",
    restricted:"Acceso restringido",signOut:"Cerrar sesión"
  },
  pt:{
    home:"Início",explore:"Explorar",create:"Criar",chats:"Conversas",more:"Mais",
    search:"Pesquisar",notifications:"Notificações",accountMenu:"Menu da conta",closeMenu:"Fechar menu",
    settings:"Configurações",accountPreferences:"Preferências da conta",billing:"Assinatura e cobrança",
    privacy:"Privacidade e segurança",help:"Ajuda e suporte",terms:"Termos e políticas",
    ownerHeadquarters:"Central do proprietário",ownerDescription:"Controles de toda a plataforma",
    adminCentre:"Central de revisão administrativa",adminDescription:"Avaliações e moderação",
    restricted:"Acesso restrito",signOut:"Sair"
  },
  ar:{
    home:"الرئيسية",explore:"استكشاف",create:"إنشاء",chats:"المحادثات",more:"المزيد",
    search:"بحث",notifications:"الإشعارات",accountMenu:"قائمة الحساب",closeMenu:"إغلاق القائمة",
    settings:"الإعدادات",accountPreferences:"تفضيلات الحساب",billing:"الاشتراك والفوترة",
    privacy:"الخصوصية والأمان",help:"المساعدة والدعم",terms:"الشروط والسياسات",
    ownerHeadquarters:"مقر المالك",ownerDescription:"عناصر التحكم بالمنصة",
    adminCentre:"مركز مراجعة المسؤول",adminDescription:"المراجعات والإشراف",
    restricted:"وصول مقيّد",signOut:"تسجيل الخروج"
  }
};

export function igmText(language: string, key: string): string {
  const lang = (language in copy ? language : "en") as IGMLanguage;
  return copy[lang][key] || copy.en[key] || key;
}
