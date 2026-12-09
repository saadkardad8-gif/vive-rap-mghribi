// Les jeux et les questions de départ (modifiables ensuite dans l'administration)
const game = (slug, kind, sort, questions, titles, descs, extra = {}) => ({
  slug, kind, sort, questions,
  title_ary: titles[0], title_fr: titles[1], title_en: titles[2],
  desc_ary: descs[0], desc_fr: descs[1], desc_en: descs[2],
  ...extra,
})

export const games = [
  game('daily', 'daily', 1, 7, ['تحدي اليوم', 'Le défi du jour', 'Daily challenge'], ['نفس 7 أسئلة للجميع، محاولة وحدة فالنهار.', 'Les mêmes 7 questions pour tous, une seule tentative par jour.', 'The same 7 questions for everyone, one try a day.']),
  game('guess-rapper', 'rapper', 10, 10, ['شكون هاد الرابور؟', 'Devine le rappeur', 'Guess the rapper'], ['صورة من الكليب و عنوان: شكون مولاهم؟', 'Une image du clip et un titre : à qui sont-ils ?', 'A frame from the video and a title: whose are they?']),
  game('guess-song', 'song', 20, 10, ['عقل على الأغنية', 'Devine le son', 'Guess the song'], ['الصورة مغبشة. شنو هي الأغنية؟', 'L’image est floue. Quel est le morceau ?', 'The picture is blurred. Which track is it?']),
  game('complete-lyrics', 'lyrics', 30, 8, ['كمّل البارا', 'Complète la rime', 'Finish the bar'], ['بارات مكتوبة خصيصاً للعبة: لقى الكلمة الناقصة.', 'Des rimes écrites pour le jeu : trouve le mot qui manque.', 'Bars written for this game: find the missing word.']),
  game('clues', 'clues', 40, 6, ['بالإشارات', 'Qui est-ce ?', 'Name that artist'], ['قلّ ما طلبتي إشارات، كتر ما ربحتي.', 'Moins tu demandes d’indices, plus tu marques.', 'The fewer clues you take, the more you score.']),
  game('rap-quiz', 'quiz', 50, 10, ['كويز الراب', 'Quiz rap', 'Rap quiz'], ['ثقافة الراب المغربي و كلام الصنعة.', 'Culture du rap marocain et vocabulaire du métier.', 'Moroccan rap knowledge and the language of the craft.']),
  game('which-year', 'year', 60, 10, ['ف أنا عام؟', 'Quelle année ?', 'Which year?'], ['إمتى تحطّ الكليب ف يوتيوب؟', 'Quand le clip a-t-il été mis en ligne ?', 'When did the video go online?']),
  game('more-views', 'views', 70, 10, ['شكون كتر؟', 'Qui fait plus de vues ?', 'More views'], ['جوج مورصويات، واحد فيهم شاف كتر.', 'Deux morceaux, un seul est plus vu.', 'Two tracks, only one has more views.']),
]

const L = (difficulty, line, ...options) => ({ difficulty, prompt_ary: line, prompt_fr: line, prompt_en: line, options, answer_index: 0 })

// Paroles originales écrites pour le jeu : elles ne viennent d'aucun artiste
export const lyrics = [
  L('easy', 'من الدرب خرجت و حلمي كبير، ما نوقفش حتى نوصل و نولي ___', 'أمير', 'طوموبيل', 'خبز', 'شتا'),
  L('easy', 'كتبت فالليل ملي نعسات المدينة، و ملي طلع الصباح لقيت راسي ف قصيدة ___', 'حزينة', 'مزيان', 'طالع', 'بعيد'),
  L('easy', 'ولد الحومة و ما ننساش منين جيت، خدمت على راسي حتى وصلت فين ___', 'بغيت', 'مشاو', 'الدار', 'طلع'),
  L('easy', 'الميكرو صاحبي و الورقة حبيبة، و كل بيت كنكتبو دوا و ___', 'طبيبة', 'كرسي', 'ماكلة', 'زنقة'),
  L('easy', 'ماما قالت ليا رد البال لراسك، و أنا قلت ليها غير دعي مع ___', 'ولدك', 'الشارع', 'البحر', 'الليل'),
  L('easy', 'البحر قدامي و الريح بيا كيلعب، و الحلم اللي عندي ماشي ساهل باش ___', 'يتغلب', 'ينعس', 'يتباع', 'يتكمش'),
  L('easy', 'طحت شحال من مرة و نضت بلا ما نشكي، و دابا اللي ضحك عليا ولا كيجي ___', 'يبكي', 'يطيب', 'يسافر', 'ينعس'),
  L('easy', 'كنقلب على كلمة تجي مع النغمة، و ما نسدش الدفتر حتى تكمل ___', 'الحكمة', 'الطوموبيل', 'الخبزة', 'الحيط'),
  L('easy', 'الضو طفا و الستوديو باقي شاعل، حيت اللي بغا يوصل خاصو يكون ___', 'فاعل', 'ناعس', 'ساكت', 'بارد'),
  L('easy', 'فالزنقة تعلمت و فالدار تربيت، و اللي وقف معايا نهار الشدة ما ___', 'نسيت', 'مشيت', 'طرت', 'كليت'),
  L('medium', 'ما بغيت لا شهرة خاوية لا تصفيق الكذوب، بغيت كلمة تبقى و تغسل ___', 'القلوب', 'الحوايج', 'الماعن', 'الطريق'),
  L('medium', 'كنوزن الهضرة قبل ما نطلقها فالهوا، حيت الكلمة تجرح و تقدر تكون ___', 'دوا', 'حلوى', 'خشبة', 'طموبيل'),
  L('medium', 'الشهرة ضيفة و الموهبة مولات الدار، و اللي بنى على الكذوب غادي يطيح ليه ___', 'الجدار', 'الصباط', 'المعلقة', 'النعاس'),
  L('medium', 'سيفطت الديمو و ما جاوبني حتى واحد، ما حبستش، راني فالطريق غادي و ___', 'زايد', 'ناعس', 'حاصل', 'بارد'),
  L('medium', 'الأيام كتجري و حنا موراها بالزربة، و اللي ما تعلمش من الغلطة غادي يعاود ___', 'الضربة', 'الغدا', 'الكسوة', 'النعسة'),
  L('medium', 'ورقة بيضا قدامي و القلب عامر، غير نشد الستيلو كلشي يولي ___', 'ظاهر', 'بارد', 'مسدود', 'تقيل'),
  L('medium', 'ما جيتش نسرق الضو من حد، جيت نشعل ديالي حتى يشوفوه من ___', 'بعد', 'تحت', 'اللور', 'قبل'),
  L('medium', 'صوتي طالع من السطح حتى للزنقة، و الجيران كيقولو هاد الولد عندو ___', 'الثقة', 'الدجاج', 'الشرجم', 'الكرسي'),
  L('hard', 'القافية عندي ماشي لعبة ديال الدراري، هي المراية اللي كتوريني ___', 'أسراري', 'صحاري', 'جواري', 'مجاري'),
  L('hard', 'اللي زرع الريح فالهضرة غادي يحصد العجاج، و اللي زرع المعنى غادي يضوي بحال ___', 'السراج', 'الدجاج', 'التلاج', 'الزجاج'),
  L('hard', 'ما كنقيسش الراب بعدد الناس فالحفلة، كنقيسو بعدد اللي فاقو من ___', 'الغفلة', 'القفلة', 'الطبلة', 'الحملة'),
  L('hard', 'السكات فبلاصتو أقوى من ألف شعار، و الكلمة فوقتها كتهدم ___', 'أسوار', 'أشجار', 'أخبار', 'أسعار'),
  L('hard', 'من طنجة للگويرة الصوت واحد و اللهجة ألوان، و الفن الحقيقي كيبقى واخا دوز ___', 'الأزمان', 'الأوزان', 'الجيران', 'الدكان'),
  L('hard', 'الحساد كيهضرو و أنا كنزيد فالكتبة، و كل نقد فيه الصح كنردو ليا ___', 'عتبة', 'خشبة', 'قصبة', 'لعبة'),
  L('hard', 'جدي كان كيحكي و أنا دابا كنغني، نفس الحكمة غير بدلات ___', 'اللحن', 'الصحن', 'الركن', 'السجن'),
  L('hard', 'المشاهدات تقدر تشريهم بشوية ديال الفلوس، أما الاحترام كيتزرع غير ف___', 'النفوس', 'الكؤوس', 'الدروس', 'الروس'),
]

const Q = (difficulty, prompt_ary, prompt_fr, prompt_en, ...options) => ({ difficulty, prompt_ary, prompt_fr, prompt_en, options, answer_index: 0 })
const T = (ary, fr, en) => ({ ary, fr, en })

export const quiz = [
  Q('easy', 'شنو كتعني «feat» ف عنوان أغنية؟', 'Que signifie « feat » dans un titre ?', 'What does "feat" mean in a track title?', T('مشاركة فنان آخر', 'La participation d’un autre artiste', 'Another artist guests on it'), T('نسخة بلا كلام', 'Une version instrumentale', 'An instrumental version'), T('أغنية حية', 'Un enregistrement en direct', 'A live recording'), T('إعادة توزيع', 'Un remix', 'A remix')),
  Q('easy', 'شنو هو «الفلو»؟', 'Qu’est-ce que le « flow » ?', 'What is "flow"?', T('طريقة تركيب الكلام على الإيقاع', 'La manière de poser les mots sur le rythme', 'How words ride the rhythm'), T('ثمن الحفلة', 'Le prix d’un concert', 'The price of a show'), T('غلاف الألبوم', 'La pochette d’un album', 'The album cover'), T('عدد المشاهدات', 'Le nombre de vues', 'The view count')),
  Q('easy', 'شكون كيصاوب «البيت» (الإيقاع)؟', 'Qui compose le « beat » ?', 'Who makes the "beat"?', 'Beatmaker', 'MC', 'Manager', 'Cameraman'),
  Q('easy', 'شنو هو «الفريستايل»؟', 'Qu’est-ce qu’un « freestyle » ?', 'What is a "freestyle"?', T('راب بلا تحضير طويل أو بلا بنية أغنية', 'Un rap improvisé ou sans structure de chanson', 'Rap that is improvised or has no song structure'), T('حفلة بالمجان', 'Un concert gratuit', 'A free concert'), T('رقصة', 'Une danse', 'A dance'), T('كليب بلا صوت', 'Un clip sans son', 'A video with no sound')),
  Q('easy', 'من أنا مدينة ElGrandeToto؟', 'De quelle ville vient ElGrandeToto ?', 'Which city is ElGrandeToto from?', 'Casablanca', 'Fès', 'Agadir', 'Tanger'),
  Q('easy', 'من أنا مدينة الرابور مسلم؟', 'De quelle ville vient le rappeur Muslim ?', 'Which city is the rapper Muslim from?', 'Tanger', 'Casablanca', 'Oujda', 'Safi'),
  Q('easy', 'Shayfeen بداو من أنا مدينة؟', 'De quelle ville vient le groupe Shayfeen ?', 'Which city does the group Shayfeen come from?', 'Safi', 'Rabat', 'Meknès', 'Marrakech'),
  Q('easy', 'شنو كتعني «Khtek» بالدارجة؟', 'Que veut dire « Khtek » en darija ?', 'What does "Khtek" mean in Darija?', T('ختك', 'Ta sœur', 'Your sister'), T('خوك', 'Ton frère', 'Your brother'), T('صاحبك', 'Ton ami', 'Your friend'), T('جارك', 'Ton voisin', 'Your neighbour')),
  Q('easy', 'شنو هو «الكلاش»؟', 'Qu’est-ce qu’un « clash » ?', 'What is a "clash" or diss?', T('أغنية كتهاجم رابور آخر', 'Un morceau qui attaque un autre rappeur', 'A track attacking another rapper'), T('تعاون بين جوج', 'Une collaboration', 'A collaboration'), T('حفلة اعتزال', 'Un concert d’adieu', 'A farewell show'), T('إشهار', 'Une publicité', 'An advert')),
  Q('medium', 'شكون خرج «Casafonia» ف 2011؟', 'Qui a sorti « Casafonia » en 2011 ?', 'Who released "Casafonia" in 2011?', 'Dizzy DROS', 'Don Bigg', 'ElGrandeToto', 'Madd'),
  Q('medium', 'شنو سميت الألبوم الأول ديال دون بيغ (2006)؟', 'Comment s’appelle le premier album de Don Bigg (2006) ?', 'What is Don Bigg’s 2006 debut album?', 'Mgharba Tal Mout', 'Iceberg', 'Rahman', '3azzy 3ando Stylo'),
  Q('medium', 'شنو سميت الألبوم الأول بوحدو ديال Stormy؟', 'Quel est le premier album solo de Stormy ?', 'What is Stormy’s debut solo album?', 'Iceberg', '360', 'Moroccan Dream', 'Solaris'),
  Q('medium', 'Tagne كان ف ثنائي Xacto مع شكون؟', 'Avec qui Tagne formait-il le duo Xacto ?', 'Who was Tagne’s partner in the duo Xacto?', 'Madd', 'West', 'Lferda', 'Snor'),
  Q('medium', 'شنو سميت المجموعة اللي أسس مسلم ف 1998؟', 'Quel groupe Muslim a-t-il cofondé en 1998 ?', 'Which group did Muslim co-found in 1998?', 'Zanka Flow', 'Shayfeen', 'Xacto', 'H-Kayne'),
  Q('medium', 'Small X كان ف أنا مجموعة؟', 'De quel groupe Small X était-il membre ?', 'Which group was Small X part of?', 'Shayfeen', 'Zanka Flow', 'Xacto', 'Fnaïre'),
  Q('medium', 'من غير الدارجة، بأنا لغة كيرابي Pause؟', 'Outre la darija, en quelle langue rappe Pause ?', 'Besides Darija, which language does Pause rap in?', T('الأمازيغية', 'Le tamazight', 'Tamazight'), T('الإسبانية', 'L’espagnol', 'Spanish'), T('الإيطالية', 'L’italien', 'Italian'), T('التركية', 'Le turc', 'Turkish')),
  Q('medium', 'شنو سميت الألبوم ديال منال اللي خرج ف 2021؟', 'Quel album Manal a-t-elle sorti en 2021 ?', 'Which album did Manal release in 2021?', '360', 'Rahman', 'Iceberg', 'Energie'),
  Q('medium', 'شحال من «بار» عادة فالكوبلي؟', 'Combien de mesures compte traditionnellement un couplet ?', 'How many bars does a traditional verse have?', '16', '4', '64', '100'),
  Q('medium', 'شنو هو «EP»؟', 'Qu’est-ce qu’un « EP » ?', 'What is an "EP"?', T('مشروع قصير، قل من ألبوم', 'Un projet court, plus petit qu’un album', 'A short project, smaller than an album'), T('نوع ديال الميكرو', 'Un type de micro', 'A kind of microphone'), T('كليب طويل', 'Un clip long', 'A long video'), T('جولة فنية', 'Une tournée', 'A tour')),
  Q('hard', 'شنو الاسم الحقيقي ديال ElGrandeToto؟', 'Quel est le vrai nom d’ElGrandeToto ?', 'What is ElGrandeToto’s real name?', 'Taha Fahssi', 'Ihab Ikbal', 'Omar Souhaili', 'Yasser El Malih'),
  Q('hard', 'شنو الاسم الحقيقي ديال 7liwa؟', 'Quel est le vrai nom de 7liwa ?', 'What is 7liwa’s real name?', 'Ihab Ikbal', 'Taha Fahssi', 'Jawad Asradi', 'Mehdi Mouhib'),
  Q('hard', 'ف أنا مدينة تزاد L’Morphine؟', 'Dans quelle ville est né L’Morphine ?', 'In which town was L’Morphine born?', 'Midelt', 'Meknès', 'Safi', 'Témara'),
  Q('hard', 'ف أنا مدينة تزاد Pause Flow؟', 'Où est né Pause Flow ?', 'Where was Pause Flow born?', 'Imouzzer Kandar', 'Azrou', 'Khémisset', 'Midelt'),
  Q('hard', 'ف أنا عام خرج مسلم الألبوم «Rahman»؟', 'En quelle année Muslim a-t-il sorti « Rahman » ?', 'In which year did Muslim release "Rahman"?', '2010', '2001', '2014', '2018'),
  Q('hard', 'شنو سميت أول ميكستيب ديال Shayfeen (2012)؟', 'Comment s’appelle la première mixtape de Shayfeen (2012) ?', 'What was Shayfeen’s first mixtape (2012)?', 'Energie', '07', 'Tcha Ra', 'Solaris'),
  Q('hard', '«170 KG» ديال دون بيغ جاوب عليها Dizzy DROS بأنا أغنية؟', 'Avec quel morceau Dizzy DROS a-t-il répondu à « 170 KG » de Don Bigg ?', 'With which track did Dizzy DROS answer Don Bigg’s "170 KG"?', 'Moutanabbi', 'Casafonia', 'Iceberg', 'Popo'),
]
