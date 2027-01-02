// Texts of the search bar, side menu and advice chat. `texts` is about this business, `common` is the same on every site.
export const common = {
  fr: { clear: 'Effacer la recherche', results: 'Résultats : {n}', none: 'Aucun résultat pour « {q} ».', close: 'Fermer', notice: 'Réponses écrites par une IA : elle peut se tromper. N’écrivez pas d’informations personnelles.', you: 'Vous', ask: 'Votre question', send: 'Envoyer', waiting: 'Je cherche…', retry: 'Réessayer', restart: 'Nouvelle conversation', write: 'Nous écrire sur WhatsApp', done: 'Ajouté', busy: 'Beaucoup de questions en ce moment. Réessayez dans une minute.', down: 'Le conseil n’est pas disponible pour le moment. Réessayez plus tard ou écrivez-nous.' },
  en: { clear: 'Clear the search', results: 'Results: {n}', none: 'No results for “{q}”.', close: 'Close', notice: 'Answers are written by an AI: it can be wrong. Do not write personal details.', you: 'You', ask: 'Your question', send: 'Send', waiting: 'Looking…', retry: 'Try again', restart: 'New conversation', write: 'Write to us on WhatsApp', done: 'Added', busy: 'Many questions right now. Try again in a minute.', down: 'Advice is not available right now. Try again later or write to us.' },
  ar: { clear: 'مسح البحث', results: 'النتائج: {n}', none: 'لا توجد نتائج عن «{q}».', close: 'إغلاق', notice: 'الأجوبة يكتبها ذكاء اصطناعي وقد يخطئ. لا تكتب معلومات شخصية.', you: 'أنت', ask: 'سؤالك', send: 'إرسال', waiting: 'أبحث…', retry: 'إعادة المحاولة', restart: 'محادثة جديدة', write: 'راسلنا على واتساب', done: 'تمت الإضافة', busy: 'الأسئلة كثيرة الآن. أعد المحاولة بعد دقيقة.', down: 'النصائح غير متاحة الآن. أعد المحاولة لاحقا أو راسلنا.' },
}

export const texts = {
  fr: {
    menu: 'Menu', search: 'Chercher un bien', searchHint: 'Villa, Maârif, piscine…', noneTip: 'Essayez « villa » ou « Gauthier », ou demandez conseil.',
    button: 'Trouver mon logement', title: 'Conseil logement', start: 'Dites-nous si vous achetez ou louez, le quartier, les chambres et votre budget.',
    ideas: ['Louer un 2 ou 3 chambres à moins de 10 000 DH', 'Acheter un premier appartement', 'Une villa avec jardin'],
    refused: '', visit: 'Visiter', homes: 'Quartiers', contact: 'Nous écrire',
  },
  en: {
    menu: 'Menu', search: 'Search for a home', searchHint: 'Villa, Maarif, pool…', noneTip: 'Try “villa” or “Gauthier”, or ask for advice.',
    button: 'Find my home', title: 'Home advice', start: 'Tell us if you are buying or renting, the area, the bedrooms and your budget.',
    ideas: ['Rent 2 or 3 bedrooms under 10,000 DH', 'Buy a first flat', 'A villa with a garden'],
    refused: '', visit: 'Visit', homes: 'Areas', contact: 'Write to us',
  },
  ar: {
    menu: 'القائمة', search: 'ابحث عن سكن', searchHint: 'فيلا، المعاريف، مسبح…', noneTip: 'جرب «فيلا» أو «گوتيي»، أو اطلب نصيحة.',
    button: 'ساعدني في البحث', title: 'نصائح السكن', start: 'أخبرنا هل تريد الشراء أم الكراء، والحي وعدد الغرف والميزانية.',
    ideas: ['كراء 2 أو 3 غرف بأقل من 10000 درهم', 'شراء أول شقة', 'فيلا مع حديقة'],
    refused: '', visit: 'زيارة', homes: 'الأحياء', contact: 'راسلنا',
  },
}
