// Informations vérifiées sur Wikipédia (source indiquée). Rien n'est inventé :
// quand un champ est inconnu, il reste vide et le site décrit les morceaux de sa liste.
const wiki = (lang, page) => `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(page.replace(/ /g, '_'))}`

export default {
  'ElGrandeToto': {
    city: 'Casablanca', born_year: 1996, styles: ['rap', 'trap'], featured: true, source_url: wiki('en', 'ElGrandeToto'),
    bio_ary: 'طه فحصي، المعروف بـ ElGrandeToto، رابور من كازا تزاد ف 1996. من أكثر الأسماء استماعاً ف المغرب و ف منطقة الشرق الأوسط و شمال إفريقيا.',
    bio_fr: 'Taha Fahssi, dit ElGrandeToto, est un rappeur de Casablanca né en 1996. Il compte parmi les artistes les plus écoutés du Maroc et de la région MENA.',
    bio_en: 'Taha Fahssi, known as ElGrandeToto, is a rapper from Casablanca born in 1996. He is among the most streamed artists in Morocco and the MENA region.',
  },
  '7liwa': {
    city: 'Casablanca', born_year: 1996, styles: ['rap', 'trap'], featured: true, source_url: wiki('en', '7liwa'),
    bio_ary: 'إيهاب إقبال، المعروف بـ 7liwa، رابور من كازا تزاد ف 1996. من اللوالا اللي نشرو التراب ف المغرب.',
    bio_fr: 'Ihab Ikbal, dit 7liwa, est un rappeur de Casablanca né en 1996. Il fait partie de ceux qui ont popularisé la trap au Maroc.',
    bio_en: 'Ihab Ikbal, known as 7liwa, is a rapper from Casablanca born in 1996. He is credited with helping popularise trap in Morocco.',
  },
  'Dizzy DROS': {
    city: 'Casablanca', born_year: 1989, styles: ['rap', 'lyrical'], featured: true, source_url: wiki('en', 'Dizzy DROS'),
    bio_ary: 'عمر سهيلي، المعروف بـ Dizzy DROS، رابور و منتج من كازا. تعرف ف 2011 بـ«Casafonia»، و خرج الألبوم الأول «3azzy 3ando Stylo» ف 2013.',
    bio_fr: 'Omar Souhaili, dit Dizzy DROS, rappeur et producteur de Casablanca. Révélé en 2011 avec « Casafonia », il sort son premier album « 3azzy 3ando Stylo » en 2013.',
    bio_en: 'Omar Souhaili, known as Dizzy DROS, is a rapper and producer from Casablanca. He broke through in 2011 with "Casafonia" and released his debut album "3azzy 3ando Stylo" in 2013.',
  },
  'Don Bigg': {
    city: 'Casablanca', born_year: 1983, styles: ['rap', 'conscious'], featured: true, source_url: wiki('en', 'Don Bigg'),
    bio_ary: 'توفيق حازب، دون بيغ، رابور من كازا تزاد ف 1983. معروف بمواضيع اجتماعية و بالدارجة، و خرج «مغاربة تال الموت» ف 2006.',
    bio_fr: 'Taoufik Hazeb, dit Don Bigg, rappeur de Casablanca né en 1983. Connu pour ses textes sociaux en darija, il sort « Mgharba Tal Mout » en 2006.',
    bio_en: 'Taoufik Hazeb, known as Don Bigg, is a rapper from Casablanca born in 1983. Known for socially engaged lyrics in Darija, he released "Mgharba Tal Mout" in 2006.',
  },
  "L'Morphine": {
    city: 'Midelt', born_year: 1984, styles: ['rap', 'lyrical'], source_url: wiki('en', "L'Morphine"),
    bio_ary: 'مهدي موهيب، المعروف بـ L’Morphine، رابور تزاد ف ميدلت ف 1984. معروف بالكتابة العميقة و الاستعارات.',
    bio_fr: 'Mehdi Mouhib, dit L’Morphine, rappeur né à Midelt en 1984, connu pour une écriture dense, riche en métaphores.',
    bio_en: 'Mehdi Mouhib, known as L’Morphine, is a rapper born in Midelt in 1984, recognised for dense, metaphor-rich writing.',
  },
  'Muslim': {
    city: 'Tanger', born_year: 1981, styles: ['rap', 'conscious'], source_url: wiki('en', 'Muslim (rapper)'),
    bio_ary: 'محمد الهادي المزوري، مسلم، رابور من طنجة تزاد ف 1981. أسس Zanka Flow ف 1998 و خرج الألبوم «Rahman» ف 2010.',
    bio_fr: 'Mohamed Al-Hadi Al-Mazouri, dit Muslim, rappeur de Tanger né en 1981. Cofondateur de Zanka Flow en 1998, il sort l’album « Rahman » en 2010.',
    bio_en: 'Mohamed Al-Hadi Al-Mazouri, known as Muslim, is a rapper from Tangier born in 1981. He co-founded Zanka Flow in 1998 and released the album "Rahman" in 2010.',
  },
  'Shayfeen': {
    city: 'Safi', styles: ['rap'], source_url: wiki('fr', 'Shayfeen'),
    bio_ary: 'مجموعة راب من آسفي، تعرفات بـ Shobee و Small X. من 2021 Small X كمل بوحدو.',
    bio_fr: 'Groupe de rap de Safi, porté par Shobee et Small X. Depuis 2021, Small X poursuit en solo.',
    bio_en: 'A rap group from Safi, known for Shobee and Small X. Small X has been solo since 2021.',
  },
  'Stormy': {
    city: 'Rabat', born_year: 1997, styles: ['rap', 'singing'], featured: true, source_url: wiki('en', 'Stormy (rapper)'),
    bio_ary: 'ياسر المليح، Stormy، رابور من الرباط تزاد ف 1997. كيجمع بين الراب و الغنا، و خرج الألبوم «Iceberg» ف 2024.',
    bio_fr: 'Yasser El Malih, dit Stormy, rappeur de Rabat né en 1997. Il mêle rap et chant ; son premier album solo « Iceberg » sort en 2024.',
    bio_en: 'Yasser El Malih, known as Stormy, is a rapper from Rabat born in 1997. He mixes rapping and singing; his debut solo album "Iceberg" came out in 2024.',
  },
  'Draganov': {
    born_year: 1995, styles: ['rap'], source_url: wiki('en', 'Draganov (rapper)'),
    bio_ary: 'Draganov رابور مغربي تزاد ف 1995.',
    bio_fr: 'Draganov est un rappeur marocain né en 1995.',
    bio_en: 'Draganov is a Moroccan rapper born in 1995.',
  },
  'Tagne': {
    city: 'Casablanca', born_year: 1997, styles: ['rap'], source_url: wiki('en', 'Tagne'),
    bio_ary: 'إلياس تاني، Tagne، رابور من كازا من أصول كاميرونية. بدا مع Madd ف ثنائي Xacto و خرج «Moroccan Dream» ف 2020.',
    bio_fr: 'Ilies Tagne, rappeur de Casablanca d’origine camerounaise. Passé par le duo Xacto avec Madd, il sort « Moroccan Dream » en 2020.',
    bio_en: 'Ilies Tagne is a rapper from Casablanca of Cameroonian descent. After the duo Xacto with Madd, he released "Moroccan Dream" in 2020.',
  },
  'Manal': {
    city: 'Marrakech', born_year: 1993, styles: ['rnb', 'singing'], source_url: wiki('en', 'Manal (singer)'),
    bio_ary: 'منال بنشليخة، مغنية R&B و بوب تزادت ف 1993 و كبرات ف مراكش. خرجات الألبوم «360» ف 2021.',
    bio_fr: 'Manal Benchlikha, chanteuse R&B et pop née en 1993 et grandie à Marrakech. Son album « 360 » sort en 2021.',
    bio_en: 'Manal Benchlikha is an R&B and pop singer born in 1993 and raised in Marrakech. Her album "360" came out in 2021.',
  },
  'Khtek': {
    city: 'Khémisset', born_year: 1996, styles: ['rap', 'conscious'], source_url: wiki('en', 'Khtek'),
    bio_ary: 'هدى عبوز، Khtek (ختك)، رابورة من الخميسات تزادت ف 1996 و كتدافع على حقوق المرا.',
    bio_fr: 'Houda Abouz, dite Khtek (« ta sœur »), rappeuse née à Khémisset en 1996, engagée pour les droits des femmes.',
    bio_en: 'Houda Abouz, known as Khtek ("your sister"), is a rapper born in Khemisset in 1996 and a women’s rights advocate.',
  },
  'Pause': {
    city: 'Imouzzer Kandar', born_year: 1995, styles: ['rap', 'conscious'], source_url: wiki('en', 'Pause Flow'),
    bio_ary: 'جواد أسرادي، Pause Flow، تزاد ف إيموزار كندر ف 1995. كيغني بالدارجة و الأمازيغية على الفلسفة و السياسة و الأطلس.',
    bio_fr: 'Jawad Asradi, dit Pause Flow, né à Imouzzer Kandar en 1995. Il rappe en darija et en tamazight : philosophie, politique, culture de l’Atlas.',
    bio_en: 'Jawad Asradi, known as Pause Flow, was born in Imouzzer Kandar in 1995. He raps in Darija and Tamazight about philosophy, politics and Atlas culture.',
  },
  'Ouenza': {
    styles: ['rap'], source_url: wiki('fr', 'Ouenza (rappeur)'),
    bio_ary: 'عبد العزيز ونزة، Ouenza، رابور و ممثل مغربي.',
    bio_fr: 'Abdelaziz Ouenza, rappeur et acteur marocain.',
    bio_en: 'Abdelaziz Ouenza is a Moroccan rapper and actor.',
  },
  'Kouz1': {
    city: 'Rabat', born_year: 1996, styles: ['rap', 'singing'], source_url: wiki('fr', 'Kouz1'),
    bio_ary: 'عبد الكريم بوهجير، Kouz1، فنان من جهة الرباط تزاد ف 1996. تعرف بـ«Love» و «J’en ai marre».',
    bio_fr: 'Abdelkrim Bouhjir, dit Kouz1, artiste de la région de Rabat né en 1996, révélé par « Love » et « J’en ai marre ».',
    bio_en: 'Abdelkrim Bouhjir, known as Kouz1, is an artist from the Rabat area born in 1996, known for "Love" and "J’en ai marre".',
  },
  'Small X': {
    city: 'Safi', born_year: 1991, styles: ['rap'], source_url: wiki('en', 'Small X'),
    bio_ary: 'عبد الصمد لمريق، Small X، رابور من آسفي تزاد ف 1991. كان ف Shayfeen و ف 2021 بدا المسيرة بوحدو.',
    bio_fr: 'Abdessamad Lamriq, dit Small X, rappeur de Safi né en 1991. Membre de Shayfeen, il passe en solo en 2021.',
    bio_en: 'Abdessamad Lamriq, known as Small X, is a rapper from Safi born in 1991. A member of Shayfeen, he went solo in 2021.',
  },
}
