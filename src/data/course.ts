import { CourseDefinition } from '../types/lesson';
import { l1WujudIshtirakLesson } from './lessons/l1WujudIshtirak';
import { wujudMahiyyaLesson } from './lessons/wujudMahiyya';
import { l3MadumDhihniLesson } from './lessons/l3MadumDhihni';
import { l4MahiyyaJalLesson } from './lessons/l4MahiyyaJal';
import { l5WujubImkanLesson } from './lessons/l5WujubImkan';
import { l6QidamHuduthLesson } from './lessons/l6QidamHuduth';
import { l7IllaTasalsulLesson } from './lessons/l7IllaTasalsul';
import { l8JawharAradLesson } from './lessons/l8JawharArad';
import { l9TaayyunLesson } from './lessons/l9Taayyun';
import { l10WahdaKathraLesson } from './lessons/l10WahdaKathra';
import { l11TaqabulTaghayurLesson } from './lessons/l11TaqabulTaghayur';
import { l12MaqulatIntroLesson } from './lessons/l12MaqulatIntro';
import { l13KammKayfLesson } from './lessons/l13KammKayf';
import { l14MaqulatNisbiyyaLesson } from './lessons/l14MaqulatNisbiyya';
import { iqtihadWujudLesson } from './lessons/iqtisadWujud';

export const umurAmmaCourse: CourseDefinition = {
  id: 'aqida-umur-amma-full',
  title: 'مقرر «الأمور العامة» في علم الكلام المحقَّق',
  subtitle:
    'مسار تخصصي كامل في أربع عشرة مسألة مترابطة موزّعة على خمس وحدات: تبدأ من بداهة الوجود واشتراكه، مروراً بالماهية والمعدوم والإمكان والقدم والعلية وإبطال الدور والتسلسل، وبنية العالم الممكن من الجوهر والعَرَض، والوحدة والكثرة والتعيّن والتقابل، وتُتوَّج بـ«الوحدة الخامسة: علم المقولات العشر (الأجناس العالية)» مع خريطتها التفاعلية.',
  methodologyNote:
    'منهج تحقيقي مقارن موضوعي يضع النص التراثي الموثّق في المركز، ويعرض تقريرات أهل السنة (الأشاعرة والماتريدية وأهل الأثر) مع تحرير خلاف المعتزلة والفلاسفة بأمانة مصدرية وروابط مباشرة للمكتبة الشاملة.',
  units: [
    {
      id: 'unit-1',
      numberLabel: 'الوحدة الأولى',
      title: 'الوجود والعدم والماهية',
      subtitle: 'تأسيس المفاهيم الأنطولوجية الأولى: اشتراك الوجود، زيادته على الماهية، شيئية المعدوم، الجعل واعتبارات الماهية.',
      lessonIds: [
        l1WujudIshtirakLesson.id,
        wujudMahiyyaLesson.id,
        l3MadumDhihniLesson.id,
        l4MahiyyaJalLesson.id
      ]
    },
    {
      id: 'unit-2',
      numberLabel: 'الوحدة الثانية',
      title: 'المواد الثلاث والقدم والعلية',
      subtitle: 'الانتقال إلى مقدمات إثبات الصانع: الإمكان واستواء الطرفين، القدم والحدوث وعلة الاحتياج، وإبطال الدور والتسلسل.',
      lessonIds: [
        l5WujubImkanLesson.id,
        l6QidamHuduthLesson.id,
        l7IllaTasalsulLesson.id,
        iqtihadWujudLesson.id
      ]
    },
    {
      id: 'unit-3',
      numberLabel: 'الوحدة الثالثة',
      title: 'بنية العالم الممكن ومدخل الإلهيات',
      subtitle: 'تركيب الأجسام بين الجوهر الفرد والهيولى والصورة، ونفي الحال، والميزان العقدي لمنزلة المسائل الطبيعية.',
      lessonIds: [l8JawharAradLesson.id]
    },
    {
      id: 'unit-4',
      numberLabel: 'الوحدة الرابعة',
      title: 'الوحدة والكثرة والتعيّن والتقابل',
      subtitle: 'ختام الأمور العامة من «مصباح الأرواح» وشرحي الأصفهاني والعبري: التعيّن والتشخص، حقيقة الوحدة وأقسام الواحد، التغاير والتقابل الأربعة وامتناع اجتماع المثلين.',
      lessonIds: [
        l9TaayyunLesson.id,
        l10WahdaKathraLesson.id,
        l11TaqabulTaghayurLesson.id
      ]
    },
    {
      id: 'unit-5',
      numberLabel: 'الوحدة الخامسة',
      title: 'علم المقولات العشر (الأجناس العالية)',
      subtitle:
        'تتويج مباحث الجوهر والعَرَض بخريطة المقولات العشر: وجه حصرها ونقده، الكمّ المتصل والمنفصل وأقسام الكيف الأربعة، والمقولات النسبية السبع بين إثبات الحكماء وإرجاع المتكلمين لها إلى الاعتباريات والأكوان الأربعة.',
      lessonIds: [
        l12MaqulatIntroLesson.id,
        l13KammKayfLesson.id,
        l14MaqulatNisbiyyaLesson.id
      ]
    }
  ],
  lessons: [
    l1WujudIshtirakLesson,
    wujudMahiyyaLesson,
    l3MadumDhihniLesson,
    l4MahiyyaJalLesson,
    l5WujubImkanLesson,
    l6QidamHuduthLesson,
    l7IllaTasalsulLesson,
    l8JawharAradLesson,
    l9TaayyunLesson,
    l10WahdaKathraLesson,
    l11TaqabulTaghayurLesson,
    l12MaqulatIntroLesson,
    l13KammKayfLesson,
    l14MaqulatNisbiyyaLesson,
    iqtihadWujudLesson
  ]
};
