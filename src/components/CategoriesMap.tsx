import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  Layers,
  Presentation,
  Scale,
  Sparkles
} from 'lucide-react';
import { ModuleId } from '../types/lesson';

type CategoryGroup = 'jawhar' | 'non-rel-accident' | 'rel-accident';
type FilterMode = 'all' | 'jawhar' | 'non-relational' | 'relational';

interface CategoryItem {
  id: string;
  numberLabel: string;
  name: string;
  altName?: string;
  group: CategoryGroup;
  groupLabel: string;
  tone: 'gold' | 'emerald' | 'sapphire';
  stanceBadge: string;
  coupletWitness: string;
  definition: string;
  subdivisions: string;
  example: string;
  kalamVsFalasifa: string;
  lessonId: string;
  lessonLabel: string;
  secondaryLessonId?: string;
  secondaryLessonLabel?: string;
  sourceNote: string;
}

const CATEGORIES: CategoryItem[] = [
  {
    id: 'jawhar',
    numberLabel: '١',
    name: 'الجوهر',
    altName: 'القائم بنفسه / المتحيّز بالذات',
    group: 'jawhar',
    groupLabel: 'مقولة الجوهر (١)',
    tone: 'gold',
    stanceBadge: 'أصل متفق عليه مع اختلاف الحقيقة',
    coupletWitness: 'زَيْدٌ',
    definition:
      'عند الحكماء: ماهيةٌ إذا وُجدت في الأعيان كانت لا في موضوع. وعند المتكلمين: الموجود المتحيّز بالذات الذي لا يفتقر إلى محل يقوم به، ويصح قيام الأعراض به.',
    subdivisions:
      'عند المشائين خمسة أنواع: الهيولى، والصورة، والجسم، والنفس، والعقل. وعند جمهور المتكلمين جنس واحد متماثل هو الجوهر الفرد، ومنه يأتلف الجسم.',
    example: 'ذات «زيد»، أو الجوهر الفرد (الجزء الذي لا يتجزأ) في أصل بناء الأجسام.',
    kalamVsFalasifa:
      'أثبت الحكماء الجوهرَ جنساً عالياً واحداً تحته الجواهر الخمسة المتخالفة بالحقائق (بما فيها المجردات كالعقل المفارق والهيولى والصورة). وأما جمهور المتكلمين فأثبتوا الجواهر الفردة المتحيّزة المتماثلة، وجعلوا اختلاف الأجسام راجعاً إلى الأعراض القائمة بها بإرادة القادر المختار، ونفوا الهيولى والصورة والعقول المفارقة.',
    lessonId: 'l12-maqulat-intro',
    lessonLabel: 'المسألة ١٢: مدخل إلى المقولات العشر وحصرها',
    secondaryLessonId: 'l8-jawhar-arad',
    secondaryLessonLabel: 'المسألة ٨: الجوهر الفرد والعرض',
    sourceNote: 'معيار العلم (ص ٣١٦)؛ دستور العلماء (٣/ ٢١٤)'
  },
  {
    id: 'kamm',
    numberLabel: '٢',
    name: 'الكمّ',
    altName: 'المقدار والعدد',
    group: 'non-rel-accident',
    groupLabel: 'عَرَض غير نسبي / نفسي',
    tone: 'emerald',
    stanceBadge: 'منازَع في زيادته الخارجية',
    coupletWitness: 'الطَّوِيلُ',
    definition:
      'عَرَضٌ يقبل التجزّؤ والمساواة والتفاوت لذاته؛ فإذا لحق غيرَه (كالجسم الطبيعي) فبواسطة الكمّ لا من حيث ذات ذلك الغير.',
    subdivisions:
      'ينقسم إلى: (١) كمّ متصل قارّ ذو وضع: الخط (جهة واحدة)، السطح (جهتان)، الجسم التعليمي (ثلاث جهات)؛ (٢) كمّ متصل غير قارّ: الزمان (مقدار الحركة)؛ (٣) كمّ منفصل: العدد (والقول تبعاً له).',
    example: 'طول زيد (ذراعان)، أو سطح المربع، أو مدة ساعة، أو عدد العشرة.',
    kalamVsFalasifa:
      'أثبت الحكماء الكمّ عرضاً خارجياً زائداً على الجواهر، ومنه الزمان والمقادير المتصلة. أما جمهور المتكلمين القائلين بالجوهر الفرد فنازعوا في وجود المقادير المتصلة والزمان وجوداً خارجياً مستقلاً؛ فأرجعوا الطول والعرض والعمق إلى تأليف الجواهر الفردة، والزمان إلى مقارنة متجددٍ معلومٍ بمتجددٍ موهوم، والعدد إلى اعتبار ذهني.',
    lessonId: 'l13-kamm-kayf',
    lessonLabel: 'المسألة ١٣: الكمّ والكيف (المقولتان غير النسبيتين)',
    sourceNote: 'معيار العلم (ص ٣١٧–٣١٨)'
  },
  {
    id: 'kayf',
    numberLabel: '٣',
    name: 'الكيف',
    altName: 'الهيئة القارّة',
    group: 'non-rel-accident',
    groupLabel: 'عَرَض غير نسبي / نفسي',
    tone: 'emerald',
    stanceBadge: 'مثبَت في الجملة (الصفات)',
    coupletWitness: 'الأَسْوَدُ',
    definition:
      'هيئةٌ قارّةٌ في الشيء لا تقتضي قسمةً ولا نسبةً لذاته؛ فـ«القارّة» تخرج الحركة والزمان والفعل والانفعال، و«لا تقتضي قسمة» تخرج الكمّ، و«ولا نسبة» تخرج المقولات السبع النسبية.',
    subdivisions:
      'أربعة أنواع: (١) الكيفيات المحسوسة: انفعاليات راسخة (حلاوة العسل) وانفعالات سريعة الزوال (حمرة الخجل)؛ (٢) النفسانية: ملكات (العلم الراسخ) وحالات (غضب الحليم)؛ (٣) المختصة بالكميات: كالاستقامة والتربيع والزوجية؛ (٤) الاستعدادية: قوة (الصلابة) وضعف/لاقوة (اللين).',
    example: 'سواد «زيد»، أو حلاوة العسل، أو ملكة الكتابة، أو تربيع السطح.',
    kalamVsFalasifa:
      'أثبت جمهور المتكلمين أكثر الكيفيات المحسوسة والنفسانية في الخارج (الألوان والطعوم والروائح وتسمى الصفات، والعلم والقدرة والحياة وتسمى الأعراض المشروطة بالحياة)، ونازعوا في الاستعداديات وبعض كيفيات الكميات. واختلفوا في «العلم» أهو من مقولة الكيف أم الإضافة أم الانفعال؛ والأصح عندهم أنه كيفٌ ذو تعلّق.',
    lessonId: 'l13-kamm-kayf',
    lessonLabel: 'المسألة ١٣: الكمّ والكيف (المقولتان غير النسبيتين)',
    sourceNote: 'التعريفات (ص ١٨٨–١٨٩)؛ معيار العلم (ص ٣١٩–٣٢٠)؛ كشف الظنون (١/ ٥٩)'
  },
  {
    id: 'idafa',
    numberLabel: '٤',
    name: 'الإضافة',
    altName: 'النسبة المتكرّرة',
    group: 'rel-accident',
    groupLabel: 'عَرَض نسبي',
    tone: 'sapphire',
    stanceBadge: 'اعتباري عند الجمهور',
    coupletWitness: 'ابْنُ مَالِكِ',
    definition:
      'المعنى الذي وجوده بالقياس إلى شيء آخر وليس له وجود غير ذلك البتة، فلا يُعقل أحد طرفيه إلا مع الآخر؛ وشرطه التكافؤ من الجانبين قوةً وفعلاً.',
    subdivisions:
      'تعرض للجوهر (الأبوة والبنوة)، وللكمّ (الضعف والنصف)، وللكيف (العالم والمعلوم)، وللأين (الفوق والتحت)، وللمتى (المتقدم والمتأخر).',
    example: 'بنوة زيد لمالك، أو أبوة مالك لزيد؛ لا ذات الأب من حيث هو إنسان.',
    kalamVsFalasifa:
      'أثبتها الحكماء عرضاً وجودياً في الخارج محتجين بفوقية السماء على الأرض. وردّها جمهور المتكلمين (الأشاعرة والماتريدية وأكثر المعتزلة) إلى الأمور الاعتبارية الذهنية؛ محتجين بأنه لو كانت النسب موجودة لكان حصولها في محالها نسبةً أخرى موجودةً فيلزم التسلسل، وأجابوا عن فوقية السماء بالنقض بالفناء والمضي.',
    lessonId: 'l14-maqulat-nisbiyya',
    lessonLabel: 'المسألة ١٤: المقولات النسبية السبع وموقف علم الكلام',
    sourceNote: 'معيار العلم (ص ٣٢٠–٣٢٣)؛ حاشية العطار (٢/ ٤٩٨–٤٩٩)؛ الدرر اللوامع (٤/ ٣٧٩–٣٨٠)'
  },
  {
    id: 'ayn',
    numberLabel: '٥',
    name: 'الأين',
    altName: 'الأكوان الأربعة عند المتكلمين',
    group: 'rel-accident',
    groupLabel: 'عَرَض نسبي',
    tone: 'sapphire',
    stanceBadge: 'مُؤوَّل بالأكوان الأربعة (مثبت)',
    coupletWitness: 'فِي دَارِهِ',
    definition:
      'حصول الجسم في المكان ونسبة الجوهر إلى مكانه الذي يحويه؛ وهو نوعان: أين بذاته (ككونه في الدار) وأين مضاف (كفوق وأسفل وعند ومع).',
    subdivisions:
      'أين قريب خاص (الهواء الملاقي لسطح البدن) وأينات مشتركة أعمّ (الدار، البلد، الأرض، العالم).',
    example: 'كون زيد «في داره» أو «في السوق».',
    kalamVsFalasifa:
      'استثنى طائفة كبيرة من المتكلمين «الأين» من سائر النسب فأثبتوه عرضاً موجوداً في الخارج وسمّوه «الأكوان الأربعة»: الحركة والسكون والاجتماع والافتراق؛ وجعلوه عمدة الاستدلال على حدوث الأجسام (لأنها لا تخلو عنها وهي حادثة). ونبّه ابن تيمية والأحمد نكري إلى أن نفي مقولة الأين عن الله محمول على اصطلاح الممكنات لا على نفي علوّ الخالق.',
    lessonId: 'l14-maqulat-nisbiyya',
    lessonLabel: 'المسألة ١٤: المقولات النسبية السبع وموقف علم الكلام',
    sourceNote: 'معيار العلم (ص ٣٢٣–٣٢٤)؛ حاشية العطار (٢/ ٤٩٩)؛ تشنيف المسامع (٤/ ٨٨٨)'
  },
  {
    id: 'mata',
    numberLabel: '٦',
    name: 'المتى',
    altName: 'الحصول في الزمان',
    group: 'rel-accident',
    groupLabel: 'عَرَض نسبي',
    tone: 'sapphire',
    stanceBadge: 'اعتباري عند الجمهور',
    coupletWitness: 'بِالأَمْسِ',
    definition:
      'حصول الشيء في الزمان المحدود ونسبته إلى زمانٍ يساوق وجوده وتنطبق نهايتاه عليه، أو إلى زمان أعظم يكون زمانه جزءاً منه.',
    subdivisions:
      'زمان محدود أول مطابق (ست ساعات دامت فيها المعركة) وزمان ثانٍ أوسع (في اليوم أو السنة أو وقت الهجرة). ويُفرّق بينه وبين الكمّ بأن «متى» للسؤال عن التوقيت و«كم» للسؤال عن المقدار.',
    example: 'كون زيد متكئاً «بالأمس»، أو وقوع الحرب عام كذا.',
    kalamVsFalasifa:
      'أثبته الحكماء بناءً على قولهم بوجود الزمان كمّاً متصلاً خارجياً (مقدار حركة الفلك). أما جمهور المتكلمين فردّوه إلى الاعتبارات الذهنية تبعاً لنفيهم استقلالية الزمان في الخارج، إذ هو عندهم مجرد مقارنة متجددٍ معلومٍ بمتجددٍ موهوم.',
    lessonId: 'l14-maqulat-nisbiyya',
    lessonLabel: 'المسألة ١٤: المقولات النسبية السبع وموقف علم الكلام',
    sourceNote: 'معيار العلم (ص ٣٢٤–٣٢٥)؛ حاشية العطار (٢/ ٤٩٩)'
  },
  {
    id: 'wad',
    numberLabel: '٧',
    name: 'الوضع',
    altName: 'هيئة الأجزاء والجهات',
    group: 'rel-accident',
    groupLabel: 'عَرَض نسبي',
    tone: 'sapphire',
    stanceBadge: 'اعتباري (راجع للأكوان)',
    coupletWitness: 'كَانَ مُتَّكِي',
    definition:
      'هيئةٌ تعرض للجسم باعتبار نسبة أجزائه بعضها إلى بعض، ونسبتها إلى الأمور والجهات الخارجة عنه (إن كان في مكان يُقِلّه) بالانحراف والموازاة.',
    subdivisions:
      'وضع بالذات (نسبة أعضاء الإنسان بعضها إلى بعض كقرب الساق من الفخذ في القعود وبُعدها في القيام) ووضع بالإضافة (نسبة الرأس والقدم إلى فوق وتحت والآفاق).',
    example: 'كون زيد «متكئاً» أو قائماً أو قاعداً أو مضطجعاً أو منبطحاً.',
    kalamVsFalasifa:
      'نبّه الغزالي إلى أن المشي يُبدّل الأين ولا يُبدّل الوضع، والانتقال من القيام إلى الاستلقاء في نفس الموضع يُبدّل الوضع. وعند الحكماء الوضع عرض وجودي مستقل؛ وعند جمهور المتكلمين هو أمر اعتباري راجع إلى الأكوان المختصة بكل جزء من أجزاء الجسم دون عَرَضٍ زائد عليها.',
    lessonId: 'l14-maqulat-nisbiyya',
    lessonLabel: 'المسألة ١٤: المقولات النسبية السبع وموقف علم الكلام',
    sourceNote: 'معيار العلم (ص ٣٢٥–٣٢٦)؛ حاشية العطار (٢/ ٤٩٩)'
  },
  {
    id: 'milk',
    numberLabel: '٨',
    name: 'المِلْك (الجِدة / له)',
    altName: 'الهيئة المحيطة المنتقلة',
    group: 'rel-accident',
    groupLabel: 'عَرَض نسبي',
    tone: 'sapphire',
    stanceBadge: 'اعتباري عند الجمهور',
    coupletWitness: 'فِي يَدِهِ سَيْفٌ',
    definition:
      'هيئةٌ تعرض للجسم باعتبار جسمٍ آخر يحيط بجميع بسيطه أو بعضه، بشرط أن ينتقل المحيط بانتقال المحاط به.',
    subdivisions:
      'طبيعي (كجلد الحيوان وصدفة السلحفاة) وإرادي (كالتقمّص والتعمّم والانتعال والتسلّح). بخلاف الماء في الإناء لأنه لا ينتقل الإناء بانتقال الماء فهو من «الأين» لا «المِلْك».',
    example: 'كون «في يده سيف» أو كونه متقمّصاً أو متعمّماً أو منتعلاً.',
    kalamVsFalasifa:
      'عدّها المشاؤون مقولةً قائمة برأسها، غير أن كثيراً من متأخريهم استصعبوا تحصيل معناها خارجياً. وأرجعها جمهور المتكلمين إلى الأمور الاعتبارية الراجعة إلى تجاور الأجسام وأكوانها الخاصة لا إلى عَرَضٍ خارجي عاشر.',
    lessonId: 'l14-maqulat-nisbiyya',
    lessonLabel: 'المسألة ١٤: المقولات النسبية السبع وموقف علم الكلام',
    sourceNote: 'معيار العلم (ص ٣٢٦–٣٢٧)؛ حاشية العطار (٢/ ٤٩٩)'
  },
  {
    id: 'yafal',
    numberLabel: '٩',
    name: 'أن يفعل',
    altName: 'مقولة الفعل',
    group: 'rel-accident',
    groupLabel: 'عَرَض نسبي',
    tone: 'sapphire',
    stanceBadge: 'اعتباري + نفي التأثير الطبعي',
    coupletWitness: 'نَضَاهُ',
    definition:
      'تأثير الشيء في غيره أثراً غير قارّ ما دام يؤثر، أي نسبة الجوهر الفاعل إلى الأمر المتجدّد الحاصل منه في غيره حالَ استمرار التجدّد.',
    subdivisions:
      'يدخل فيه عند الفلاسفة التأثير بالإرادة والتأثير بالطبع كالتسخين والتبريد والقطع ما دام مستمراً؛ فإذا انقطع الأثر واستقر انتقل إلى الكيف أو غيره.',
    example: 'سلّه السيف «نَضَاهُ» (حالَ إخراجه من غمده)، أو تسخين النار للماء ما دامت تسخّنه.',
    kalamVsFalasifa:
      'يردّها المتكلمون إلى الاعتباريات من وجهين: عموم نفي النسب الوجودية، وأصل التوحيد في الأفعال؛ إذ لا مؤثر حقيقياً في الوجود إلا الله تعالى، وإنما تُنسب البرودة والسخونة إلى الثلج والنار «بحكم العادة المطردة عند أهل الحق» كما صرّح الغزالي في «معيار العلم».',
    lessonId: 'l14-maqulat-nisbiyya',
    lessonLabel: 'المسألة ١٤: المقولات النسبية السبع وموقف علم الكلام',
    sourceNote: 'معيار العلم (ص ٣٢٧)؛ حاشية العطار (٢/ ٤٩٩)'
  },
  {
    id: 'yanfail',
    numberLabel: '١٠',
    name: 'أن ينفعل',
    altName: 'مقولة الانفعال',
    group: 'rel-accident',
    groupLabel: 'عَرَض نسبي',
    tone: 'sapphire',
    stanceBadge: 'النسبة اعتبارية والأثر مخلوق متجدّد',
    coupletWitness: 'فَانْتَضَى',
    definition:
      'تأثّر الشيء عن غيره ما دام يتأثر على سبيل التدرّج والتجدّد، أي نسبة الجوهر المتغيّر إلى السبب المغيّر حال الاستحالة.',
    subdivisions:
      'تأثّر طبيعي (التسخّن والتبرّد والتسوّد حال الاستحالة) أو إرادي/آلي (الانقطاع والانتضاء حالَ وقوعه).',
    example: 'انتضاء السيف «فَانْتَضَى» (حال خروجه)، أو تسخّن الماء ما دام يتسخّن.',
    kalamVsFalasifa:
      'فرّق المتكلمون بين نفس الأثر الحادث في المحل (كالسخونة أو السواد، وهي من الكيفيات الموجودة المخلوقة بالقدرة الإلهية على التوالي — تجدد الأمثال عند الأشاعرة) وبين «نسبة التأثر» إلى السبب المغير، فهي عندهم اعتبارية محضة.',
    lessonId: 'l14-maqulat-nisbiyya',
    lessonLabel: 'المسألة ١٤: المقولات النسبية السبع وموقف علم الكلام',
    sourceNote: 'معيار العلم (ص ٣٢٧)؛ حاشية العطار (٢/ ٤٩٩)'
  }
];

export interface CategoriesMapProps {
  onSelectLesson: (lessonId: string, initialModule?: ModuleId) => void;
  compact?: boolean;
}

export const CategoriesMap: React.FC<CategoriesMapProps> = ({
  onSelectLesson,
  compact = false
}) => {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [selectedId, setSelectedId] = useState<string>('jawhar');

  const visibleCategories = useMemo(() => {
    if (filter === 'all') return CATEGORIES;
    if (filter === 'jawhar') return CATEGORIES.filter((c) => c.group === 'jawhar');
    if (filter === 'non-relational') {
      return CATEGORIES.filter((c) => c.group === 'jawhar' || c.group === 'non-rel-accident');
    }
    return CATEGORIES.filter((c) => c.group === 'rel-accident');
  }, [filter]);

  const activeCategory =
    CATEGORIES.find((c) => c.id === selectedId) || CATEGORIES[0];

  const handleSelect = (catId: string) => {
    setSelectedId(catId);
    if (filter !== 'all') {
      const target = CATEGORIES.find((c) => c.id === catId);
      if (target) {
        if (filter === 'jawhar' && target.group !== 'jawhar') setFilter('all');
        if (
          filter === 'non-relational' &&
          target.group !== 'jawhar' &&
          target.group !== 'non-rel-accident'
        ) {
          setFilter('all');
        }
        if (filter === 'relational' && target.group !== 'rel-accident') {
          setFilter('all');
        }
      }
    }
  };

  const renderToken = (id: string, text: string) => {
    const cat = CATEGORIES.find((c) => c.id === id);
    if (!cat) return text;
    return (
      <button
        key={id}
        type="button"
        className={`couplet-token tone-${cat.tone} ${selectedId === id ? 'active' : ''}`}
        onClick={() => handleSelect(id)}
        title={`مقولة ${cat.name} — انقر لعرض الحد وموقف المتكلمين`}
      >
        {text}
      </button>
    );
  };

  return (
    <section className={`categories-map-shell ${compact ? 'compact' : ''}`}>
      <div className="categories-map-header">
        <div>
          <span className="heritage-ribbon" style={{ fontSize: '0.75rem', padding: '0.2rem 0.8rem' }}>
            <Layers size={13} />
            خريطة تفاعلية · الأجناس العالية العشرة
          </span>
          <h3
            style={{
              margin: '0.45rem 0 0.2rem',
              fontFamily: 'var(--font-matn)',
              fontSize: compact ? '1.38rem' : '1.65rem',
              lineHeight: 1.3
            }}
          >
            خريطة المقولات العشر (الجوهر ١ + الأعراض غير النسبية ٢ + الأعراض النسبية ٧)
          </h3>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--ink-muted)', maxWidth: '72ch' }}>
            انقر على أي مقولة من البطاقات أو من بيت الشعر الجامع لإظهار حدّها الصناعي، وأقسامها، وموقف المتكلمين مقابل الحكماء، مع رابط مباشر إلى المسألة المختصة.
          </p>
        </div>

        <div className="categories-filter-bar">
          <button
            type="button"
            className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : ''}`}
            onClick={() => setFilter('all')}
          >
            كل المقولات (١٠)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filter === 'jawhar' ? 'btn-primary' : ''}`}
            onClick={() => {
              setFilter('jawhar');
              setSelectedId('jawhar');
            }}
          >
            الجوهر (١)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filter === 'non-relational' ? 'btn-primary' : ''}`}
            onClick={() => {
              setFilter('non-relational');
              if (!['jawhar', 'kamm', 'kayf'].includes(selectedId)) {
                setSelectedId('kamm');
              }
            }}
          >
            غير النسبية / النفسية (٣)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${filter === 'relational' ? 'btn-primary' : ''}`}
            onClick={() => {
              setFilter('relational');
              if (['jawhar', 'kamm', 'kayf'].includes(selectedId)) {
                setSelectedId('ayn');
              }
            }}
          >
            النسبية السبع (٧)
          </button>
        </div>
      </div>

      {/* Interactive classical couplet */}
      <div className="categories-couplet-bar">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontSize: '0.76rem',
            fontWeight: 700,
            color: 'var(--ink-secondary)'
          }}
        >
          <Sparkles size={13} color="var(--gold)" />
          البيتان الجامعان للمقولات العشر (تفاعليّان — أوردهما ابن تيمية في «نقض المنطق»):
        </div>
        <div className="categories-couplet-line">
          {renderToken('jawhar', 'زَيْدٌ')}
          {renderToken('kamm', 'الطَّوِيلُ')}
          {renderToken('kayf', 'الأَسْوَدُ')}
          {renderToken('idafa', 'ابْنُ مَالِكِ')}
          <span style={{ color: 'var(--gold)' }}>✦</span>
          {renderToken('ayn', 'فِي دَارِهِ')}
          {renderToken('mata', 'بِالأَمْسِ')}
          {renderToken('wad', 'كَانَ مُتَّكِي')}
        </div>
        <div className="categories-couplet-line">
          {renderToken('milk', 'فِي يَدِهِ سَيْفٌ')}
          {renderToken('yafal', 'نَضَاهُ')}
          {renderToken('yanfail', 'فَانْتَضَى')}
          <span style={{ color: 'var(--gold)' }}>✦</span>
          <span style={{ color: 'var(--ink-muted)', fontSize: '1.05rem' }}>
            فَهَذِهِ عَشْرُ مَقُولَاتٍ سَوَا
          </span>
        </div>
      </div>

      {/* Two-tier visual taxonomy */}
      <div className="categories-taxonomy-tree">
        <div className="categories-tier-root">
          <Compass size={14} style={{ verticalAlign: 'middle', marginInlineEnd: '0.35rem', color: 'var(--gold)' }} />
          مورد القسمة: الموجود الممكن (خارجاً عن الواجب تعالى)
          <span>— الأجناس العالية العشرة</span>
        </div>

        <div className="categories-groups-row">
          <div className="categories-group-banner gold">
            <span className="categories-group-title">١ · الجوهر (مقولة واحدة)</span>
            <span className="categories-group-desc">
              لا في موضوع (القائم بنفسه / المتحيّز بالذات) — يُعدّ مع الكمّ والكيف ضمن المقولات الثلاث غير النسبية.
            </span>
          </div>
          <div className="categories-group-banner emerald">
            <span className="categories-group-title">٢ · الأعراض غير النسبية (مقولتان)</span>
            <span className="categories-group-desc">
              الكمّ (يقبل القسمة لذاته) والكيف (هيئة قارة لا تقتضي قسمةً ولا نسبةً لذاتها) — متمّمتان للثلاث النفسية.
            </span>
          </div>
          <div className="categories-group-banner sapphire">
            <span className="categories-group-title">٣ · الأعراض النسبية السبع (٧ مقولات)</span>
            <span className="categories-group-desc">
              الأين · المتى · الوضع · الملك · الإضافة · أن يفعل · أن ينفعل — اعتبارية عند جمهور المتكلمين إلا الأين (الأكوان).
            </span>
          </div>
        </div>

        <div className="categories-grid">
          {visibleCategories.map((cat) => {
            const isActive = cat.id === selectedId;
            return (
              <button
                key={cat.id}
                type="button"
                className={`category-node-card tone-${cat.tone} ${isActive ? 'active' : ''}`}
                onClick={() => setSelectedId(cat.id)}
              >
                <div className="category-node-top">
                  <span className="category-node-num">{cat.numberLabel}</span>
                  <span
                    className={`pill ${
                      cat.tone === 'gold'
                        ? 'pill-gold'
                        : cat.tone === 'emerald'
                        ? 'pill-emerald'
                        : 'pill-muted'
                    }`}
                    style={{ fontSize: '0.68rem', padding: '0.12rem 0.45rem' }}
                  >
                    {cat.group === 'jawhar'
                      ? 'جوهر'
                      : cat.group === 'non-rel-accident'
                      ? 'غير نسبي'
                      : 'نسبي'}
                  </span>
                </div>
                <div className="category-node-name">{cat.name}</div>
                <div className="category-node-witness">«{cat.coupletWitness}»</div>
                <div
                  style={{
                    fontSize: '0.72rem',
                    color: 'var(--ink-secondary)',
                    marginTop: 'auto',
                    paddingTop: '0.25rem',
                    borderTop: '1px dashed var(--border-subtle)'
                  }}
                >
                  {cat.stanceBadge}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Inspector Panel */}
      <article className="category-inspector">
        <div className="category-inspector-head">
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center', marginBottom: '0.35rem' }}>
              <span
                className={`pill ${
                  activeCategory.tone === 'gold'
                    ? 'pill-gold'
                    : activeCategory.tone === 'emerald'
                    ? 'pill-emerald'
                    : 'pill-muted'
                }`}
              >
                المقولة {activeCategory.numberLabel} · {activeCategory.groupLabel}
              </span>
              <span className="pill pill-muted">شاهد البيت: «{activeCategory.coupletWitness}»</span>
            </div>
            <h4
              style={{
                margin: 0,
                fontFamily: 'var(--font-matn)',
                fontSize: '1.7rem',
                lineHeight: 1.3
              }}
            >
              {activeCategory.name}
              {activeCategory.altName && (
                <span
                  style={{
                    fontSize: '0.96rem',
                    fontWeight: 400,
                    color: 'var(--ink-muted)',
                    marginInlineStart: '0.55rem'
                  }}
                >
                  ({activeCategory.altName})
                </span>
              )}
            </h4>
          </div>

          <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
            التوثيق: {activeCategory.sourceNote}
          </span>
        </div>

        <div className="category-inspector-grid">
          <div className="category-detail-block">
            <span className="category-detail-label">الحد الصناعي (التعريف)</span>
            <p className="category-detail-text">{activeCategory.definition}</p>
          </div>

          <div className="category-detail-block">
            <span className="category-detail-label">الأقسام الفرعية والضابط</span>
            <p className="category-detail-text">{activeCategory.subdivisions}</p>
          </div>

          <div className="category-detail-block">
            <span className="category-detail-label">المثال التراثي</span>
            <p className="category-detail-text">{activeCategory.example}</p>
          </div>
        </div>

        <div className="verification-box" style={{ marginTop: 0 }}>
          <div className="verification-box-title">
            <Scale size={15} />
            موقف المتكلمين مقابل الحكماء المشائين ({activeCategory.stanceBadge})
          </div>
          <p className="verification-box-text">{activeCategory.kalamVsFalasifa}</p>
        </div>

        <div className="category-inspector-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onSelectLesson(activeCategory.lessonId, 'reader')}
          >
            <BookOpen size={14} />
            افتح {activeCategory.lessonLabel}
            <ArrowLeft size={14} />
          </button>

          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onSelectLesson(activeCategory.lessonId, 'board')}
          >
            <Presentation size={14} />
            افتح السبورة العلمية
          </button>

          {activeCategory.secondaryLessonId && activeCategory.secondaryLessonLabel && (
            <button
              type="button"
              className="btn btn-sm btn-gold"
              onClick={() => onSelectLesson(activeCategory.secondaryLessonId!, 'reader')}
            >
              <BookOpen size={14} />
              اربط بـ {activeCategory.secondaryLessonLabel}
            </button>
          )}
        </div>
      </article>
    </section>
  );
};
