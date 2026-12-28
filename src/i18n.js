// Interface texts. Homes, prices and areas are in site.config.json.
export const locales = { fr: 'fr-MA', en: 'en-GB', ar: 'ar-MA' }
export const money = (n, lang) => `${new Intl.NumberFormat('fr-FR').format(n)} ${lang === 'ar' ? 'درهم' : 'DH'}`
export const shortDate = (date, lang) => new Intl.DateTimeFormat(locales[lang], { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`))
export const slotText = (slot, lang) => `${shortDate(slot.slice(0, 10), lang)}, ${slot.slice(11)}`

export function bedrooms(n, lang) {
  if (n === 0) return lang === 'ar' ? 'غرفة واحدة مع مطبخ' : lang === 'en' ? 'Studio' : 'Studio'
  if (lang === 'ar') return n === 1 ? 'غرفة نوم واحدة' : n === 2 ? 'غرفتا نوم' : `${n} غرف نوم`
  if (lang === 'en') return `${n} ${n === 1 ? 'bedroom' : 'bedrooms'}`
  return `${n} ${n === 1 ? 'chambre' : 'chambres'}`
}
export function homeCount(n, lang) {
  if (lang === 'ar') return n === 0 ? 'لا يوجد سكن' : n === 1 ? 'سكن واحد' : n === 2 ? 'سكنان' : n <= 10 ? `${n} مساكن` : `${n} سكنا`
  if (lang === 'en') return n === 0 ? 'No home' : `${n} ${n === 1 ? 'home' : 'homes'}`
  return n === 0 ? 'Aucun bien' : `${n} ${n === 1 ? 'bien' : 'biens'}`
}

export const strings = {
  fr: {
    sep: ', ', skip: 'Aller au contenu',
    bookVisit: 'Réserver une visite', featured: 'Biens à la une', stories: 'Des lieux à habiter', firstDayLabel: 'Premier jour, frais compris', results: { sale: 'À vendre à Casablanca', rent: 'À louer à Casablanca' }, mapHelp: 'Déplacez la carte pour changer la liste.', noneHere: 'Aucun bien dans cette partie de la carte.', wholeMap: 'Revoir tous les biens', saved: 'Favoris', save: 'Garder en favori', map: 'Carte des biens', showMap: 'Voir la carte', showList: 'Voir la liste', back: 'Tous les biens', language: 'Langue', darkMode: 'Mode sombre', nav: 'Menu', navHomes: 'Les biens', navSteps: 'Comment ça marche', navWrite: 'Nous écrire',
    title: 'Le prix entier, avant de pousser la porte.', intro: 'Des appartements et des villas à Casablanca. Pour chacun : le prix, ce que vous payez le premier jour et les heures de visite libres.',
    sale: 'Acheter', rent: 'Louer', deal: 'Acheter ou louer', area: 'Quartier', anyArea: 'Tous les quartiers', budget: 'Budget maximum', anyBudget: 'Sans limite', rooms: 'Chambres au moins', anyRooms: 'Peu importe',
    sort: 'Trier', sorts: { low: 'Moins chers d’abord', high: 'Plus chers d’abord', big: 'Plus grands d’abord' },
    homes: 'Les biens', none: 'Aucun bien ne correspond. Élargissez le budget ou le quartier, ou écrivez-nous ce que vous cherchez.', clear: 'Voir tous les biens',
    perMonth: '{p} par mois', firstDayShort: 'Premier jour : {p}', surface: '{n} m²', floor: 'étage {n}',
    kinds: { apartment: 'Appartement', studio: 'Studio', villa: 'Villa', duplex: 'Duplex' }, inArea: '{k} à {a}',
    features: { lift: 'Ascenseur', balcony: 'Balcon', parking: 'Parking', furnished: 'Meublé', pool: 'Piscine', garden: 'Jardin' },
    tag: { reserved: 'Réservé', gone: { sale: 'Vendu', rent: 'Loué' } }, open: 'Voir et visiter',
    firstDay: 'Ce que vous payez le premier jour', lines: { price: 'Prix du bien', registration: 'Droits d’enregistrement', landRegistry: 'Conservation foncière', notary: 'Notaire', agency: 'Commission de l’agence', firstMonth: 'Premier mois', deposit: 'Caution (rendue au départ)' },
    total: 'Total', approx: 'estimation', surcharge: 'Non compris : {p} % de droits d’enregistrement en plus si l’acte n’indique pas comment le prix a été payé, ou sur la partie payée en espèces.', estimate: 'Estimation d’exemple. Le notaire ou l’agence confirme les montants exacts.',
    visitTitle: 'Demander une visite', day: 'Jour', hour: 'Heure', noHour: 'Toutes les heures sont prises ce jour. Choisissez un autre jour.',
    name: 'Votre nom', phone: 'Téléphone (WhatsApp)', phoneHint: '06 12 34 56 78', message: 'Une question ? (facultatif)', send: 'Demander cette visite', sending: 'Envoi…', free: 'La visite est gratuite. Nous confirmons sur WhatsApp.',
    ok: 'Demande envoyée', okText: 'Merci {n}. Nous confirmons la visite sur WhatsApp au {p}.', close: 'Fermer',
    failed: 'La demande n’est pas partie. Réessayez ou écrivez-nous.', tooMany: 'Vous avez envoyé 3 demandes. Attendez 10 minutes ou écrivez-nous.', taken: 'Cette heure vient d’être prise. Choisissez-en une autre.', gone: 'Ce bien n’est plus disponible.',
    ask: 'Demander sur WhatsApp', hello: 'Bonjour {s}, ce bien m’intéresse : {h}.',
    errors: { day: 'Choisissez un jour.', hour: 'Choisissez une heure.', name: 'Écrivez votre nom.', phone: 'Écrivez un numéro marocain, ou avec l’indicatif du pays.' },
    steps: 'Comment ça marche', step: [['Choisissez un bien', 'Le prix et les frais sont affichés avant tout appel.'], ['Demandez une heure', 'Vous voyez les heures libres, du lundi au samedi.'], ['Nous confirmons', 'Une réponse sur WhatsApp, et on se retrouve devant la porte.']],
    offline: 'Les heures libres n’ont pas pu être chargées. Vous pouvez quand même demander une visite.',
    writeText: 'Vous cherchez un quartier précis, ou vous voulez vendre ou louer votre bien ? Écrivez votre message, puis choisissez comment l’envoyer.', noteMessage: 'Votre message', how: 'Comment l’envoyer ?', ways: { site: ['Sur ce site', 'Nous répondons par téléphone ou e-mail'], whatsapp: ['Sur WhatsApp', 'La conversation s’ouvre avec votre message'] },
    contact: 'Téléphone ou e-mail', noteSend: 'Envoyer le message', openWhatsapp: 'Ouvrir WhatsApp', noteOk: 'Message envoyé', noteOkText: 'Merci. Nous vous répondons ici :', noteAgain: 'Écrire un autre message', noteFailed: 'Le message n’est pas parti. Réessayez, ou choisissez WhatsApp.', noteTooMany: 'Vous avez déjà envoyé 3 messages. Attendez 10 minutes, ou choisissez WhatsApp.', helloNote: 'Bonjour {s}, j’ai une question.',
    noteErrors: { message: 'Écrivez votre message.', name: 'Écrivez votre nom.', contact: 'Écrivez un e-mail, ou un numéro avec l’indicatif du pays.' },
    sample: 'Agence fictive pour démonstration. Biens, photos et prix d’exemple.', owner: 'Espace agence',
    password: 'Mot de passe', signIn: 'Entrer', signOut: 'Sortir', site: 'Retour au site', lockedOut: 'Trop d’essais. Réessayez dans 10 minutes.', wrong: 'Mot de passe incorrect.', loadError: 'Connexion impossible.', retry: 'Réessayer', loading: 'Chargement…',
    requests: 'Visites à confirmer', noRequests: 'Aucune demande en attente.', confirm: 'Confirmer', remove: 'Supprimer', confirmRemove: 'Supprimer pour toujours ?', cancelVisit: 'Annuler', clash: 'Cette heure est déjà prise par une autre visite.',
    agenda: 'Visites confirmées', noAgenda: 'Aucune visite confirmée.', confirmed: 'Visite confirmée. Prévenez {n}.', writeYes: 'Prévenir sur WhatsApp',
    yes: 'Bonjour {n}, votre visite est confirmée le {d} : {h}. {s}',
    notes: 'Messages', noNotes: 'Aucun message.', reply: 'Répondre', markDone: 'Marquer comme traité', isDone: 'Traité',
    stock: 'Les biens', stockHelp: 'Un bien vendu ou loué reste visible mais ne prend plus de visites.', states: { open: 'Disponible', reserved: 'Réservé', gone: 'Vendu / loué' },
  },
  en: {
    sep: ', ', skip: 'Skip to the content',
    bookVisit: 'Book a visit', featured: 'Featured homes', stories: 'Places to live in', firstDayLabel: 'First day, fees included', results: { sale: 'Homes for sale in Casablanca', rent: 'Homes to rent in Casablanca' }, mapHelp: 'Move the map to change the list.', noneHere: 'No home in this part of the map.', wholeMap: 'Show them all again', saved: 'Saved', save: 'Save', map: 'Map of the homes', showMap: 'Show the map', showList: 'Show the list', back: 'All homes', language: 'Language', darkMode: 'Dark mode', nav: 'Menu', navHomes: 'Homes', navSteps: 'How it works', navWrite: 'Write to us',
    title: 'The whole price, before you step inside.', intro: 'Flats and villas in Casablanca. For each one: the price, what you pay on the first day and the visiting hours still free.',
    sale: 'Buy', rent: 'Rent', deal: 'Buy or rent', area: 'Neighbourhood', anyArea: 'All neighbourhoods', budget: 'Highest price', anyBudget: 'No limit', rooms: 'At least', anyRooms: 'Any size',
    sort: 'Sort', sorts: { low: 'Cheapest first', high: 'Dearest first', big: 'Largest first' },
    homes: 'Homes', none: 'No home matches. Raise the price or widen the area, or write to us about what you need.', clear: 'Show all homes',
    perMonth: '{p} a month', firstDayShort: 'First day: {p}', surface: '{n} m²', floor: 'floor {n}',
    kinds: { apartment: 'Flat', studio: 'Studio', villa: 'Villa', duplex: 'Duplex' }, inArea: '{k} in {a}',
    features: { lift: 'Lift', balcony: 'Balcony', parking: 'Parking', furnished: 'Furnished', pool: 'Pool', garden: 'Garden' },
    tag: { reserved: 'Reserved', gone: { sale: 'Sold', rent: 'Let' } }, open: 'See and visit',
    firstDay: 'What you pay on the first day', lines: { price: 'Price of the home', registration: 'Registration duty', landRegistry: 'Land registry', notary: 'Notary', agency: 'Agency fee', firstMonth: 'First month', deposit: 'Deposit (returned when you leave)' },
    total: 'Total', approx: 'estimate', surcharge: 'Not included: {p}% extra registration duty if the deed does not record how the price was paid, or on any part paid in cash.', estimate: 'Sample estimate. The notary or the agency confirms the exact amounts.',
    visitTitle: 'Ask for a visit', day: 'Day', hour: 'Time', noHour: 'Every hour is taken that day. Pick another day.',
    name: 'Your name', phone: 'Phone (WhatsApp)', phoneHint: '+212 6 12 34 56 78', message: 'A question? (optional)', send: 'Ask for this visit', sending: 'Sending…', free: 'The visit is free. We confirm on WhatsApp.',
    ok: 'Request sent', okText: 'Thank you {n}. We will confirm the visit on WhatsApp at {p}.', close: 'Close',
    failed: 'The request was not sent. Try again or write to us.', tooMany: 'You sent 3 requests. Wait 10 minutes or write to us.', taken: 'That hour was just taken. Pick another.', gone: 'This home is no longer available.',
    ask: 'Ask on WhatsApp', hello: 'Hello {s}, I am interested in this home: {h}.',
    errors: { day: 'Pick a day.', hour: 'Pick a time.', name: 'Write your name.', phone: 'Write a Moroccan number, or one with the country code.' },
    steps: 'How it works', step: [['Pick a home', 'Price and fees are shown before any call.'], ['Ask for an hour', 'You see the free hours, Monday to Saturday.'], ['We confirm', 'An answer on WhatsApp, and we meet at the door.']],
    offline: 'The free hours could not be loaded. You can still ask for a visit.',
    writeText: 'Looking for one particular neighbourhood, or want to sell or let your home? Write your message, then choose how to send it.', noteMessage: 'Your message', how: 'How should it go?', ways: { site: ['On this site', 'We answer by phone or e-mail'], whatsapp: ['On WhatsApp', 'The chat opens with your message'] },
    contact: 'Phone or e-mail', noteSend: 'Send the message', openWhatsapp: 'Open WhatsApp', noteOk: 'Message sent', noteOkText: 'Thank you. We will answer here:', noteAgain: 'Write another message', noteFailed: 'The message was not sent. Try again, or choose WhatsApp.', noteTooMany: 'You already sent 3 messages. Wait 10 minutes, or choose WhatsApp.', helloNote: 'Hello {s}, I have a question.',
    noteErrors: { message: 'Write your message.', name: 'Write your name.', contact: 'Write an e-mail, or a number with the country code.' },
    sample: 'A made-up agency for demonstration. Sample homes, photos and prices.', owner: 'Agency area',
    password: 'Password', signIn: 'Sign in', signOut: 'Sign out', site: 'Back to the site', lockedOut: 'Too many attempts. Try again in 10 minutes.', wrong: 'Wrong password.', loadError: 'Could not connect.', retry: 'Try again', loading: 'Loading…',
    requests: 'Visits to confirm', noRequests: 'No request waiting.', confirm: 'Confirm', remove: 'Delete', confirmRemove: 'Delete for good?', cancelVisit: 'Cancel', clash: 'Another visit already has that hour.',
    agenda: 'Confirmed visits', noAgenda: 'No confirmed visit.', confirmed: 'Visit confirmed. Tell {n}.', writeYes: 'Tell them on WhatsApp',
    yes: 'Hello {n}, your visit is confirmed on {d}: {h}. {s}',
    notes: 'Messages', noNotes: 'No message.', reply: 'Reply', markDone: 'Mark as done', isDone: 'Done',
    stock: 'Homes', stockHelp: 'A sold or let home stays on show but takes no more visits.', states: { open: 'Available', reserved: 'Reserved', gone: 'Sold / let' },
  },
  ar: {
    sep: '، ', skip: 'انتقل إلى المحتوى',
    bookVisit: 'احجزوا زيارة', featured: 'مساكن مختارة', stories: 'أماكن للعيش', firstDayLabel: 'اليوم الأول مع المصاريف', results: { sale: 'مساكن للبيع في الدار البيضاء', rent: 'مساكن للكراء في الدار البيضاء' }, mapHelp: 'حركوا الخريطة لتغيير القائمة.', noneHere: 'لا يوجد سكن في هذا الجزء من الخريطة.', wholeMap: 'إظهار كل المساكن', saved: 'المفضلة', save: 'حفظ', map: 'خريطة المساكن', showMap: 'عرض الخريطة', showList: 'عرض القائمة', back: 'كل المساكن', language: 'اللغة', darkMode: 'الوضع الليلي', nav: 'القائمة', navHomes: 'المساكن', navSteps: 'كيف نعمل', navWrite: 'راسلونا',
    title: 'الثمن كاملا، قبل أن تطأ العتبة.', intro: 'شقق وفيلات في الدار البيضاء. لكل سكن: الثمن، وما تؤديه في اليوم الأول، وساعات الزيارة المتاحة.',
    sale: 'شراء', rent: 'كراء', deal: 'شراء أو كراء', area: 'الحي', anyArea: 'كل الأحياء', budget: 'أقصى ثمن', anyBudget: 'بدون حد', rooms: 'غرف النوم على الأقل', anyRooms: 'لا يهم',
    sort: 'الترتيب', sorts: { low: 'الأرخص أولا', high: 'الأغلى أولا', big: 'الأوسع أولا' },
    homes: 'المساكن', none: 'لا يوجد سكن بهذه الشروط. ارفعوا الثمن أو غيروا الحي، أو اكتبوا لنا ما تبحثون عنه.', clear: 'عرض كل المساكن',
    perMonth: '{p} في الشهر', firstDayShort: 'اليوم الأول: {p}', surface: '{n} م²', floor: 'الطابق {n}',
    kinds: { apartment: 'شقة', studio: 'ستوديو', villa: 'فيلا', duplex: 'دوبلكس' }, inArea: '{k} في {a}',
    features: { lift: 'مصعد', balcony: 'شرفة', parking: 'مرآب', furnished: 'مفروش', pool: 'مسبح', garden: 'حديقة' },
    tag: { reserved: 'محجوز', gone: { sale: 'مبيع', rent: 'مكترى' } }, open: 'التفاصيل والزيارة',
    firstDay: 'ما تؤديه في اليوم الأول', lines: { price: 'ثمن السكن', registration: 'واجبات التسجيل', landRegistry: 'المحافظة العقارية', notary: 'الموثق', agency: 'عمولة الوكالة', firstMonth: 'الشهر الأول', deposit: 'الضمانة (تسترجع عند المغادرة)' },
    total: 'المجموع', approx: 'تقديري', surcharge: 'غير مشمول: {p}% إضافية من واجبات التسجيل إذا لم يذكر العقد طريقة أداء الثمن، أو على الجزء المؤدى نقدا.', estimate: 'تقدير للمثال فقط. الموثق أو الوكالة يؤكدان المبالغ الدقيقة.',
    visitTitle: 'طلب زيارة', day: 'اليوم', hour: 'الساعة', noHour: 'كل الساعات محجوزة في هذا اليوم. اختاروا يوما آخر.',
    name: 'اسمكم', phone: 'الهاتف (واتساب)', phoneHint: '06 12 34 56 78', message: 'هل لديكم سؤال؟ (اختياري)', send: 'طلب هذه الزيارة', sending: 'جار الإرسال…', free: 'الزيارة مجانية. نؤكدها عبر واتساب.',
    ok: 'تم إرسال الطلب', okText: 'شكرا {n}. سنؤكد الزيارة عبر واتساب على الرقم {p}.', close: 'إغلاق',
    failed: 'لم يرسل الطلب. أعيدوا المحاولة أو راسلونا.', tooMany: 'أرسلتم 3 طلبات. انتظروا 10 دقائق أو راسلونا.', taken: 'حجزت هذه الساعة للتو. اختاروا ساعة أخرى.', gone: 'لم يعد هذا السكن متاحا.',
    ask: 'اسألوا على واتساب', hello: 'مرحبا {s}، يهمني هذا السكن: {h}.',
    errors: { day: 'اختاروا اليوم.', hour: 'اختاروا الساعة.', name: 'اكتبوا اسمكم.', phone: 'اكتبوا رقما مغربيا، أو رقما مع رمز البلد.' },
    steps: 'كيف نعمل', step: [['اختاروا سكنا', 'الثمن والمصاريف ظاهرة قبل أي اتصال.'], ['اطلبوا ساعة', 'ترون الساعات المتاحة، من الاثنين إلى السبت.'], ['نؤكد لكم', 'جواب عبر واتساب، ونلتقي عند الباب.']],
    offline: 'تعذر تحميل الساعات المتاحة. يمكنكم مع ذلك طلب زيارة.',
    writeText: 'تبحثون في حي معين، أو تريدون بيع سكنكم أو كراءه؟ اكتبوا رسالتكم ثم اختاروا طريقة الإرسال.', noteMessage: 'رسالتكم', how: 'كيف ترسلونها؟', ways: { site: ['عبر الموقع', 'نجيبكم بالهاتف أو البريد الإلكتروني'], whatsapp: ['عبر واتساب', 'تفتح المحادثة برسالتكم'] },
    contact: 'الهاتف أو البريد الإلكتروني', noteSend: 'إرسال الرسالة', openWhatsapp: 'فتح واتساب', noteOk: 'تم إرسال الرسالة', noteOkText: 'شكرا. سنجيبكم هنا:', noteAgain: 'كتابة رسالة أخرى', noteFailed: 'لم ترسل الرسالة. أعيدوا المحاولة أو اختاروا واتساب.', noteTooMany: 'أرسلتم 3 رسائل. انتظروا 10 دقائق أو اختاروا واتساب.', helloNote: 'مرحبا {s}، لدي سؤال.',
    noteErrors: { message: 'اكتبوا رسالتكم.', name: 'اكتبوا اسمكم.', contact: 'اكتبوا بريدا إلكترونيا، أو رقما مع رمز البلد.' },
    sample: 'وكالة خيالية للعرض. المساكن والصور والأثمنة للمثال فقط.', owner: 'فضاء الوكالة',
    password: 'كلمة السر', signIn: 'دخول', signOut: 'خروج', site: 'العودة إلى الموقع', lockedOut: 'محاولات كثيرة. أعيدوا المحاولة بعد 10 دقائق.', wrong: 'كلمة السر خاطئة.', loadError: 'تعذر الاتصال.', retry: 'إعادة المحاولة', loading: 'جار التحميل…',
    requests: 'زيارات تنتظر التأكيد', noRequests: 'لا يوجد طلب في الانتظار.', confirm: 'تأكيد', remove: 'حذف', confirmRemove: 'حذف نهائي؟', cancelVisit: 'إلغاء', clash: 'هذه الساعة محجوزة لزيارة أخرى.',
    agenda: 'الزيارات المؤكدة', noAgenda: 'لا توجد زيارة مؤكدة.', confirmed: 'تم تأكيد الزيارة. أخبروا {n}.', writeYes: 'إخباره عبر واتساب',
    yes: 'مرحبا {n}، تم تأكيد زيارتكم يوم {d}: {h}. {s}',
    notes: 'الرسائل', noNotes: 'لا توجد رسائل.', reply: 'إجابة', markDone: 'تمت المعالجة', isDone: 'معالجة',
    stock: 'المساكن', stockHelp: 'السكن المبيع أو المكترى يبقى ظاهرا لكنه لا يستقبل زيارات.', states: { open: 'متاح', reserved: 'محجوز', gone: 'مبيع / مكترى' },
  },
}

export const areaName = (config, home, lang) => config.areas.find((a) => a.id === home.area)[lang]
export const priceText = (home, lang) => home.deal === 'rent' ? strings[lang].perMonth.replace('{p}', money(home.price, lang)) : money(home.price, lang)
/** Short enough for a pin on the map: "1,25 M". */
export const shortPrice = (n, lang) => n >= 1_000_000 ? `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(n / 1_000_000)} ${lang === 'ar' ? 'م' : 'M'}` : money(n, lang)

/** "Appartement à Maârif" */
export const homeName = (config, home, lang) => strings[lang].inArea.replace('{k}', strings[lang].kinds[home.kind]).replace('{a}', config.areas.find((a) => a.id === home.area)[lang])
