import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { createHash } from 'crypto'

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

export async function GET() {
  return NextResponse.json({ message: 'أرسل طلب POST لبذر البيانات' })
}

export async function POST() {
  try {
    // Always ensure users exist
    const userCount = await db.user.count()
    if (userCount === 0) {
      await db.user.createMany({ data: [
        { name: 'مدير النظام', email: 'admin@syria-orgs.gov', password: hashPassword('admin123'), role: 'مسؤول', isActive: true },
        { name: 'سارة أحمد', email: 'sara@syria-orgs.gov', password: hashPassword('sara123'), role: 'محرر', isActive: true },
        { name: 'محمد خالد', email: 'mohammed@syria-orgs.gov', password: hashPassword('mohammed123'), role: 'مشاهد', isActive: true },
      ]})
    }

    const orgCount = await db.organization.count()
    if (orgCount > 0) {
      return NextResponse.json({ message: 'البيانات موجودة مسبقاً' })
    }

    const governorates = [
      { name: 'دمشق', nameEn: 'Damascus', region: 'جنوب', population: 2100000, capital: 'دمشق', description: 'العاصمة ومركز الحكم والإدارة في سوريا', projects: 45, organizations: 28 },
      { name: 'ريف دمشق', nameEn: 'Rif Dimashq', region: 'جنوب', population: 2800000, capital: 'دمشق', description: 'المحافظة المحيطة بالعاصمة', projects: 32, organizations: 20 },
      { name: 'حلب', nameEn: 'Aleppo', region: 'شمال', population: 4600000, capital: 'حلب', description: 'أكبر مدن سوريا', projects: 58, organizations: 35 },
      { name: 'حمص', nameEn: 'Homs', region: 'وسط', population: 2200000, capital: 'حمص', description: 'المدينة الصناعية الثالثة', projects: 38, organizations: 22 },
      { name: 'حماة', nameEn: 'Hama', region: 'وسط', population: 1500000, capital: 'حماة', description: 'محافظة زراعية وصناعية', projects: 22, organizations: 14 },
      { name: 'اللاذقية', nameEn: 'Latakia', region: 'غرب', population: 1300000, capital: 'اللاذقية', description: 'الميناء الرئيسي لسوريا', projects: 28, organizations: 18 },
      { name: 'طرطوس', nameEn: 'Tartus', region: 'غرب', population: 1000000, capital: 'طرطوس', description: 'محافظة ساحلية', projects: 20, organizations: 12 },
      { name: 'إدلب', nameEn: 'Idlib', region: 'شمال', population: 3200000, capital: 'إدلب', description: 'محافظة في شمال غرب سوريا', projects: 65, organizations: 40 },
      { name: 'دير الزور', nameEn: 'Deir ez-Zor', region: 'شرق', population: 1200000, capital: 'دير الزور', description: 'محافظة في شرق سوريا', projects: 18, organizations: 10 },
      { name: 'الرقة', nameEn: 'Raqqa', region: 'شرق', population: 900000, capital: 'الرقة', description: 'محافظة في شمال شرق سوريا', projects: 25, organizations: 15 },
      { name: 'الحسكة', nameEn: 'Al-Hasakah', region: 'شرق', population: 1500000, capital: 'الحسكة', description: 'محافظة في شمال شرق سوريا', projects: 22, organizations: 13 },
      { name: 'درعا', nameEn: 'Daraa', region: 'جنوب', population: 1000000, capital: 'درعا', description: 'محافظة في جنوب سوريا', projects: 15, organizations: 10 },
      { name: 'السويداء', nameEn: 'Suwayda', region: 'جنوب', population: 400000, capital: 'السويداء', description: 'محافظة في جنوب سوريا', projects: 10, organizations: 7 },
      { name: 'القنيطرة', nameEn: 'Quneitra', region: 'جنوب', population: 90000, capital: 'القنيطرة', description: 'محافظة في جنوب غرب سوريا', projects: 5, organizations: 4 },
    ]
    await db.governorate.createMany({ data: governorates })

    const organizations = [
      { name: 'مفوضية الأمم المتحدة السامية لشؤون اللاجئين', nameEn: 'UNHCR', type: 'UN', sector: 'الحماية', description: 'منظمة أممية متخصصة في حماية اللاجئين', headquarters: 'جنيف، سويسرا', establishedDate: '1950', website: 'www.unhcr.org', email: 'syria@unhcr.org', phone: '+963-11-1234567', status: 'نشط', governorate: 'دمشق', budget: 450000000, staffCount: 850 },
      { name: 'برنامج الأغذية العالمي', nameEn: 'WFP', type: 'UN', sector: 'الإغاثة', description: 'أكبر منظمة إنسانية لمكافحة الجوع', headquarters: 'روما، إيطاليا', establishedDate: '1961', website: 'www.wfp.org', email: 'syria@wfp.org', phone: '+963-11-2345678', status: 'نشط', governorate: 'دمشق', budget: 780000000, staffCount: 1200 },
      { name: 'منظمة الصحة العالمية', nameEn: 'WHO', type: 'UN', sector: 'الصحة', description: 'الوكالة الأممية للصحة العامة', headquarters: 'جنيف، سويسرا', establishedDate: '1948', website: 'www.who.int', email: 'syria@who.int', phone: '+963-11-3456789', status: 'نشط', governorate: 'دمشق', budget: 320000000, staffCount: 450 },
      { name: 'اليونيسف', nameEn: 'UNICEF', type: 'UN', sector: 'التعليم', description: 'صندوق الأمم المتحدة للأنفال', headquarters: 'نيويورك، أمريكا', establishedDate: '1946', website: 'www.unicef.org', email: 'syria@unicef.org', phone: '+963-11-4567890', status: 'نشط', governorate: 'دمشق', budget: 520000000, staffCount: 680 },
      { name: 'الهلال الأحمر السوري', nameEn: 'SARC', type: 'RedCross', sector: 'الإغاثة', description: 'المنظمة الإنسانية الوطنية', headquarters: 'دمشق، سوريا', establishedDate: '1942', website: 'www.sarc.sy', email: 'info@sarc.sy', phone: '+963-11-5678901', status: 'نشط', governorate: 'دمشق', budget: 150000000, staffCount: 3500 },
      { name: 'منظمة أطباء بلا حدود', nameEn: 'MSF', type: 'INGO', sector: 'الصحة', description: 'منظمة إنسانية مستقلة', headquarters: 'جنيف، سويسرا', establishedDate: '1971', website: 'www.msf.org', email: 'syria@msf.org', phone: '+963-11-6789012', status: 'نشط', governorate: 'حلب', budget: 95000000, staffCount: 320 },
      { name: 'اللجنة الدولية للصليب الأحمر', nameEn: 'ICRC', type: 'RedCross', sector: 'الحماية', description: 'منظمة مستقلة ومحايدة', headquarters: 'جنيف، سويسرا', establishedDate: '1863', website: 'www.icrc.org', email: 'damascus@icrc.org', phone: '+963-11-7890123', status: 'نشط', governorate: 'دمشق', budget: 180000000, staffCount: 420 },
      { name: 'برنامج الأمم المتحدة الإنمائي', nameEn: 'UNDP', type: 'UN', sector: 'التنمية', description: 'برنامج الأمم المتحدة الإنمائي', headquarters: 'نيويورك، أمريكا', establishedDate: '1965', website: 'www.undp.org', email: 'syria@undp.org', phone: '+963-11-8901234', status: 'نشط', governorate: 'دمشق', budget: 280000000, staffCount: 380 },
      { name: 'منظمة إنقاذ الطفولة', nameEn: 'Save the Children', type: 'INGO', sector: 'التعليم', description: 'منظمة لحماية الأطفال', headquarters: 'لندن، بريطانيا', establishedDate: '1919', website: 'www.savethechildren.org', email: 'syria@savethechildren.org', phone: '+963-11-9012345', status: 'نشط', governorate: 'حلب', budget: 120000000, staffCount: 540 },
      { name: 'المفوضية الأوروبية', nameEn: 'ECHO', type: 'Government', sector: 'الإغاثة', description: 'ذراع الاتحاد الأوروبي للإغاثة', headquarters: 'بروكسل، بلجيكا', establishedDate: '1992', website: 'ec.europa.eu/echo', email: 'echo-syria@ec.europa.eu', phone: '+963-11-0123456', status: 'نشط', governorate: 'دمشق', budget: 650000000, staffCount: 85 },
      { name: 'منظمة الإغاثة الإسلامية', nameEn: 'Islamic Relief', type: 'INGO', sector: 'الإغاثة', description: 'منظمة إنسانية إسلامية', headquarters: 'برمنغهام، بريطانيا', establishedDate: '1984', website: 'www.islamic-relief.org', email: 'syria@islamic-relief.org', phone: '+963-11-1122334', status: 'نشط', governorate: 'إدلب', budget: 75000000, staffCount: 280 },
      { name: 'منظمة أوكسفام', nameEn: 'Oxfam', type: 'INGO', sector: 'التنمية', description: 'منظمة للقضاء على الفقر', headquarters: 'أكسفورد، بريطانيا', establishedDate: '1942', website: 'www.oxfam.org', email: 'syria@oxfam.org', phone: '+963-11-2233445', status: 'نشط', governorate: 'حمص', budget: 55000000, staffCount: 190 },
    ]
    const orgRecords: { id: string }[] = []
    for (const org of organizations) orgRecords.push(await db.organization.create({ data: org }))

    await db.project.createMany({ data: [
      { title: 'برنامج المساعدات الغذائية الطارئة', titleEn: 'Emergency Food Assistance', description: 'توفير المواد الغذائية للأسر المتضررة', organizationId: orgRecords[1].id, sector: 'الإغاثة', status: 'قيد التنفيذ', startDate: '2024-01-15', endDate: '2025-12-31', budget: 250000000, spentBudget: 145000000, beneficiaries: 4200000, governorate: 'حلب', progress: 58 },
      { title: 'برنامج التعليم في حالات الطوارئ', titleEn: 'Education in Emergencies', description: 'دعم التعليم للأطفال المتضررين', organizationId: orgRecords[3].id, sector: 'التعليم', status: 'قيد التنفيذ', startDate: '2024-03-01', endDate: '2025-06-30', budget: 85000000, spentBudget: 42000000, beneficiaries: 850000, governorate: 'إدلب', progress: 49 },
      { title: 'برنامج الرعاية الصحية الأولية', titleEn: 'Primary Health Care', description: 'تقديم خدمات الرعاية الصحية', organizationId: orgRecords[2].id, sector: 'الصحة', status: 'قيد التنفيذ', startDate: '2024-02-01', endDate: '2025-12-31', budget: 120000000, spentBudget: 67000000, beneficiaries: 3200000, governorate: 'حمص', progress: 56 },
      { title: 'برنامج حماية اللاجئين والنازحين', titleEn: 'Refugee Protection', description: 'تقديم الحماية القانونية', organizationId: orgRecords[0].id, sector: 'الحماية', status: 'قيد التنفيذ', startDate: '2024-01-01', endDate: '2025-12-31', budget: 180000000, spentBudget: 98000000, beneficiaries: 5800000, governorate: 'دمشق', progress: 54 },
      { title: 'برنامج المياه والصرف الصحي', titleEn: 'Water and Sanitation', description: 'تأهيل البنية التحتية', organizationId: orgRecords[11].id, sector: 'التنمية', status: 'قيد التنفيذ', startDate: '2024-04-01', endDate: '2025-09-30', budget: 35000000, spentBudget: 15000000, beneficiaries: 1200000, governorate: 'حماة', progress: 43 },
      { title: 'برنامج الدعم النفسي الاجتماعي', titleEn: 'Psychosocial Support', description: 'الدعم النفسي للأطفال والنساء', organizationId: orgRecords[8].id, sector: 'الحماية', status: 'قيد التنفيذ', startDate: '2024-02-15', endDate: '2025-08-31', budget: 28000000, spentBudget: 14000000, beneficiaries: 450000, governorate: 'حلب', progress: 50 },
      { title: 'برنامج التعافي المبكر', titleEn: 'Early Recovery', description: 'تأهيل البنية التحتية', organizationId: orgRecords[7].id, sector: 'التنمية', status: 'مكتمل', startDate: '2023-06-01', endDate: '2024-12-31', budget: 65000000, spentBudget: 61000000, beneficiaries: 780000, governorate: 'اللاذقية', progress: 94 },
      { title: 'برنامج الاستجابة الشتوية', titleEn: 'Winter Response', description: 'توزيع المستلزمات الشتوية', organizationId: orgRecords[4].id, sector: 'الإغاثة', status: 'مكتمل', startDate: '2023-10-01', endDate: '2024-03-31', budget: 22000000, spentBudget: 21500000, beneficiaries: 350000, governorate: 'إدلب', progress: 98 },
      { title: 'برنامج تدريب الكوادر الصحية', titleEn: 'Health Training', description: 'تدريب العاملين الصحيين', organizationId: orgRecords[5].id, sector: 'الصحة', status: 'قيد التنفيذ', startDate: '2024-05-01', endDate: '2025-10-31', budget: 18000000, spentBudget: 7500000, beneficiaries: 3200, governorate: 'حلب', progress: 42 },
      { title: 'برنامج دعم سبل العيش', titleEn: 'Livelihoods Support', description: 'المنح الصغيرة والتدريب', organizationId: orgRecords[7].id, sector: 'التنمية', status: 'قيد التنفيذ', startDate: '2024-01-01', endDate: '2025-06-30', budget: 42000000, spentBudget: 23000000, beneficiaries: 180000, governorate: 'درعا', progress: 55 },
      { title: 'برنامج التطعيم والحصانات', titleEn: 'Immunization', description: 'حملات التطعيم', organizationId: orgRecords[2].id, sector: 'الصحة', status: 'قيد التنفيذ', startDate: '2024-01-01', endDate: '2025-12-31', budget: 45000000, spentBudget: 28000000, beneficiaries: 2100000, governorate: 'دمشق', progress: 62 },
      { title: 'برنامج إعادة إعمار المدارس', titleEn: 'School Reconstruction', description: 'تأهيل المدارس المتضررة', organizationId: orgRecords[9].id, sector: 'التعليم', status: 'مخطط', startDate: '2025-01-01', endDate: '2026-12-31', budget: 95000000, spentBudget: 0, beneficiaries: 250000, governorate: 'إدلب', progress: 5 },
    ]})

    await db.employee.createMany({ data: [
      { name: 'د. أحمد الخطيب', nameEn: 'Dr. Ahmad Al-Khatib', position: 'مدير المكتب القطري', organizationId: orgRecords[0].id, email: 'a.khatib@unhcr.org', phone: '+963-955-111111', nationality: 'سوري', gender: 'ذكر', startDate: '2020-03-15', contractType: 'دائم', status: 'نشط' },
      { name: 'سارة محمد', nameEn: 'Sara Mohammed', position: 'مسؤولة البرامج', organizationId: orgRecords[1].id, email: 's.mohammed@wfp.org', phone: '+963-955-222222', nationality: 'سورية', gender: 'أنثى', startDate: '2021-06-01', contractType: 'دائم', status: 'نشط' },
      { name: 'جون سميث', nameEn: 'John Smith', position: 'منسق المشاريع', organizationId: orgRecords[2].id, email: 'j.smith@who.int', phone: '+963-955-333333', nationality: 'بريطاني', gender: 'ذكر', startDate: '2022-01-10', contractType: 'مؤقت', status: 'نشط' },
      { name: 'مريم العلي', nameEn: 'Mariam Al-Ali', position: 'مسؤولة التعليم', organizationId: orgRecords[3].id, email: 'm.ali@unicef.org', phone: '+963-955-444444', nationality: 'سورية', gender: 'أنثى', startDate: '2021-09-01', contractType: 'دائم', status: 'نشط' },
      { name: 'كريم حسن', nameEn: 'Kareem Hassan', position: 'مسؤول الإغاثة', organizationId: orgRecords[4].id, email: 'k.hassan@sarc.sy', phone: '+963-955-555555', nationality: 'سوري', gender: 'ذكر', startDate: '2019-04-20', contractType: 'دائم', status: 'نشط' },
      { name: 'كلود دوبوا', nameEn: 'Claude Dubois', position: 'طبيب مشرف', organizationId: orgRecords[5].id, email: 'c.dubois@msf.org', phone: '+963-955-666666', nationality: 'فرنسي', gender: 'ذكر', startDate: '2023-02-01', contractType: 'استشاري', status: 'نشط' },
      { name: 'لينا شاهين', nameEn: 'Lina Shaheen', position: 'محامية حماية', organizationId: orgRecords[6].id, email: 'l.shaheen@icrc.org', phone: '+963-955-777777', nationality: 'سورية', gender: 'أنثى', startDate: '2020-11-15', contractType: 'دائم', status: 'نشط' },
      { name: 'ماركوس فيبر', nameEn: 'Marcus Weber', position: 'مستشار تنمية', organizationId: orgRecords[7].id, email: 'm.weber@undp.org', phone: '+963-955-888888', nationality: 'ألماني', gender: 'ذكر', startDate: '2022-07-01', contractType: 'مؤقت', status: 'نشط' },
      { name: 'نادية السعيد', nameEn: 'Nadia Al-Saeed', position: 'مسؤولة حماية الطفولة', organizationId: orgRecords[8].id, email: 'n.saeed@savethechildren.org', phone: '+963-955-999999', nationality: 'سورية', gender: 'أنثى', startDate: '2021-03-01', contractType: 'دائم', status: 'نشط' },
      { name: 'بيتر مولر', nameEn: 'Peter Mueller', position: 'مستشار مالي', organizationId: orgRecords[9].id, email: 'p.mueller@ec.europa.eu', phone: '+963-955-000111', nationality: 'ألماني', gender: 'ذكر', startDate: '2023-05-15', contractType: 'استشاري', status: 'نشط' },
      { name: 'عمر الفارس', nameEn: 'Omar Al-Fares', position: 'مسؤول لوجستي', organizationId: orgRecords[10].id, email: 'o.fares@islamic-relief.org', phone: '+963-955-000222', nationality: 'سوري', gender: 'ذكر', startDate: '2022-08-01', contractType: 'دائم', status: 'نشط' },
      { name: 'هدى المصري', nameEn: 'Huda Al-Masri', position: 'مسؤولة مياه وبيئة', organizationId: orgRecords[11].id, email: 'h.masri@oxfam.org', phone: '+963-955-000333', nationality: 'سورية', gender: 'أنثى', startDate: '2023-01-01', contractType: 'مؤقت', status: 'نشط' },
    ]})

    await db.report.createMany({ data: [
      { title: 'التقرير الإنساني الشهري - يناير 2025', description: 'تقرير شامل عن الأوضاع الإنسانية', organizationId: orgRecords[0].id, type: 'شهري', status: 'معتمد', date: '2025-01-31' },
      { title: 'تقرير الأمن الغذائي ربع السنوي', description: 'تحليل وضع الأمن الغذائي', organizationId: orgRecords[1].id, type: 'ربع سنوي', status: 'معتمد', date: '2025-03-31' },
      { title: 'التقرير الصحي السنوي 2024', description: 'تقرير سنوي عن الوضع الصحي', organizationId: orgRecords[2].id, type: 'سنوي', status: 'منشور', date: '2024-12-31' },
      { title: 'تقرير التعليم في حالات الطوارئ', description: 'تقييم وضع التعليم', organizationId: orgRecords[3].id, type: 'خاص', status: 'معتمد', date: '2025-02-15' },
      { title: 'تقرير الاستجابة الشتوية', description: 'تقييم نتائج حملة الاستجابة', organizationId: orgRecords[4].id, type: 'خاص', status: 'معلق', date: '2025-04-01' },
      { title: 'التقرير المالي السنوي 2024', description: 'التقرير المالي الشامل', organizationId: orgRecords[7].id, type: 'سنوي', status: 'معلق', date: '2025-05-15' },
    ]})

    await db.donation.createMany({ data: [
      { donorName: 'الاتحاد الأوروبي', donorCountry: 'بلجيكا', organizationId: orgRecords[0].id, amount: 120000000, currency: 'EUR', purpose: 'دعم برامج الحماية', date: '2024-06-15', status: 'مستلم' },
      { donorName: 'الولايات المتحدة', donorCountry: 'أمريكا', organizationId: orgRecords[1].id, amount: 350000000, currency: 'USD', purpose: 'المساعدات الغذائية', date: '2024-03-20', status: 'مستلم' },
      { donorName: 'ألمانيا', donorCountry: 'ألمانيا', organizationId: orgRecords[2].id, amount: 85000000, currency: 'EUR', purpose: 'دعم القطاع الصحي', date: '2024-05-10', status: 'مستلم' },
      { donorName: 'المملكة المتحدة', donorCountry: 'بريطانيا', organizationId: orgRecords[3].id, amount: 65000000, currency: 'GBP', purpose: 'برامج التعليم', date: '2024-04-01', status: 'مستلم' },
      { donorName: 'اليابان', donorCountry: 'اليابان', organizationId: orgRecords[4].id, amount: 28000000, currency: 'JPY', purpose: 'المساعدات الإنسانية', date: '2024-07-22', status: 'مستلم' },
      { donorName: 'السعودية', donorCountry: 'السعودية', organizationId: orgRecords[10].id, amount: 50000000, currency: 'SAR', purpose: 'المساعدات الإغاثية', date: '2024-08-15', status: 'مستلم' },
      { donorName: 'الكويت', donorCountry: 'الكويت', organizationId: orgRecords[10].id, amount: 35000000, currency: 'KWD', purpose: 'المشاريع الإنسانية', date: '2024-09-01', status: 'قيد المعالجة' },
      { donorName: 'كندا', donorCountry: 'كندا', organizationId: orgRecords[8].id, amount: 22000000, currency: 'CAD', purpose: 'حماية الأطفال', date: '2024-06-30', status: 'مستلم' },
      { donorName: 'السويد', donorCountry: 'السويد', organizationId: orgRecords[7].id, amount: 40000000, currency: 'SEK', purpose: 'برامج التعافي', date: '2024-05-15', status: 'مستلم' },
      { donorName: 'قطر', donorCountry: 'قطر', organizationId: orgRecords[4].id, amount: 18000000, currency: 'QAR', purpose: 'الإغاثة الشتوية', date: '2024-11-01', status: 'مستلم' },
    ]})

    await db.activityLog.createMany({ data: [
      { userName: 'مدير النظام', action: 'تسجيل دخول', entity: 'النظام', details: 'تم تسجيل الدخول بنجاح' },
      { userName: 'مدير النظام', action: 'إنشاء', entity: 'منظمة', details: 'تمت إضافة 12 منظمة' },
      { userName: 'مدير النظام', action: 'إنشاء', entity: 'مشروع', details: 'تمت إضافة 12 مشروع' },
    ]})

    return NextResponse.json({
      message: 'تم إنشاء البيانات التجريبية بنجاح',
      governorates: 14, organizations: 12, projects: 12, employees: 12, reports: 6, donations: 10,
    })
  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json({ error: 'فشل في إنشاء البيانات' }, { status: 500 })
  }
}