import "dotenv/config";
import { hash } from "bcryptjs";
import { db, cities, branches, users, accounts, groups, groupMembers, events, eventGroups, attendance, materials, announcements, announcementGroups, sessions } from "./index";

// ─── Name Pools ──────────────────────────────────────────────────────────────
const FIRST_NAMES = [
  "Ahmet", "Mehmet", "Ali", "Ayşe", "Fatma", "Mustafa", "Zeynep", "Can",
  "Elif", "Emre", "Selin", "Burak", "İrem", "Oğuz", "Defne", "Kaan",
  "Ece", "Deniz", "Aslı", "Onur", "Merve", "Tolga", "Derya", "Cem",
  "Pınar", "Umut", "Gizem", "Berk", "Cansu", "Eren", "Sude", "Kerem",
  "İlayda", "Mert", "Büşra", "Ozan", "Hande", "Gökhan", "Simge", "Tuncay",
  "Meltem", "Serkan", "Çağla", "Levent", "Özge", "Volkan", "Gamze", "Fırat",
  "Duygu", "Koray", "Şebnem", "Barış", "Nazlı", "Hakan", "Sibel", "İlker",
  "Aylin", "Uğur", "Berna", "Yavuz",
];

const LAST_NAMES = [
  "Yılmaz", "Demir", "Kaya", "Çelik", "Arslan", "Öztürk", "Aydın", "Koç",
  "Şahin", "Yıldız", "Akın", "Kara", "Güneş", "Aslan", "Doğan", "Kurt",
  "Özdemir", "Can", "Polat", "Şen", "Erdoğan", "Aksoy", "Taş", "Bulut",
  "Keskin", "Özer", "Işık", "Aydoğdu", "Bayrak", "Tekin", "Ceylan", "Ergin",
  "Yalçın", "Sezer", "Güler", "Uysal", "Sönmez", "Duman", "Acar", "Eren",
  "Karadeniz", "Korkmaz", "Yıldırım", "Aktaş", "Özkan", "Kılıç", "Çetin", "Taşçı",
  "Bilgin", "Ayhan",
];

const SCHOOLS: Record<string, string[]> = {
  istanbul: [
    "Kadıköy Anadolu Lisesi", "Beşiktaş Fen Lisesi", "İstanbul Lisesi",
    "Kabataş Erkek Lisesi", "Cağaloğlu Anadolu Lisesi", "Üsküdar Lisesi",
  ],
  ankara: [
    "Ankara Fen Lisesi", "Çankaya Anadolu Lisesi", "Gazi Anadolu Lisesi",
    "Kocatepe Lisesi", "Yenimahalle Lisesi",
  ],
  izmir: [
    "İzmir Fen Lisesi", "Bornova Anadolu Lisesi", "Karşıyaka Lisesi",
    "Konak Lisesi", "Özel Türk Koleji",
  ],
};

const EVENT_TEMPLATES: [string, string, string][] = [
  ["Türev ve İntegral Çalışması", "TYT türev-integral konusu işlenecek. Örnek soru çözümleri yapılacak.", "A sınıfı"],
  ["Olasılık Problemleri", "AYT olasılık soruları çözülecek, karmaşık problemler üzerinde durulacak.", "B sınıfı"],
  ["Geometri Workshop", "Analitik geometri ve çember sorularına giriş yapılacak.", "A sınıfı"],
  ["Paragraf ve Anlatım", "TYT paragraf teknikleri, anlatım bozuklukları ve yazılı anlatım.", "B sınıfı"],
  ["Kimya Temelleri", "Periyodik tablo, kimyasal bağlar ve temel kavramlar.", "Lab 1"],
  ["Fizik Deneyleri", "Basit elektrik devreleri deneyi, Ohm kanunu uygulamaları.", "Laboratuvar"],
  ["Robotik Atölyesi", "Arduino ile temel robotik ve sensör okuma.", "Maker Lab"],
  ["Programlama Temelleri", "Python ile değişkenler, döngüler ve fonksiyonlar.", "Bilgisayar Labı"],
  ["Tarih Söyleşisi", "Cumhuriyet dönemi Türkiye tarihi üzerine tartışma.", "Konferans Salonu"],
  ["Felsefi Metinler", "Platon ve Aristoteles okumaları, etik üzerine tartışma.", "Kütüphane"],
  ["İngilizce Speaking Club", "Haftalık İngilizce konuşma pratiği, güncel konular.", "Dil Labı"],
  ["Resim Çalışması", "Karakalem teknikleri, perspektif ve kompozisyon.", "Sanat Atölyesi"],
  ["Müzik Dinletisi", "Enstrüman tanıtımı, ritim çalışması ve birlikte şarkı söyleme.", "Müzik Odası"],
  ["Satranç Turnuvası", "Satranç stratejileri ve mini turnuva.", "Etkinlik Salonu"],
  ["Drama ve Doğaçlama", "Sahne çalışmaları, rol yapma ve doğaçlama teknikleri.", "Sahne"],
  ["Astronomi Gözlemi", "Teleskopla gökyüzü gözlemi, gezegenler ve yıldızlar.", "Çatı Teras"],
  ["Münazara Hazırlık", "Münazara teknikleri, argüman oluşturma ve sunum.", "Toplantı Odası"],
  ["Fotoğrafçılık Teknikleri", "Işık, kompozisyon ve fotoğraf düzenleme temelleri.", "Stüdyo"],
  ["Edebiyat Sohbetleri", "Modern Türk edebiyatı, şiir tahlili ve yazarlar.", "Kütüphane"],
  ["KHAN Academy Çalışması", "KHAN Academy üzerinden bireysel çalışma ve rehberlik.", "Bilgisayar Labı"],
];

const ANNOUNCEMENT_TEMPLATES = {
  general: [
    ["Yaz Programı Başlıyor", "Tüm şubelerimizde yaz programı 1 Temmuz'da başlayacaktır. Detaylar için grup liderlerinize başvurunuz."],
    ["Yeni Dönem Kayıtları", "2026-2027 dönemi kayıtları başlamıştır. Kayıt yaptırmak için şubenize başvurabilirsiniz."],
    ["Sınav Takvimi Açıklandı", "Ara sınav ve dönem sonu sınav takvimi yayınlanmıştır. Web sitemizden takip edebilirsiniz."],
    ["Veli Toplantısı", "Tüm velilerimizin katılımına açık genel veli toplantısı 20 Mayıs'ta Merkez Ofis'te yapılacaktır."],
    ["Başarı Belgesi Töreni", "Dönem sonu başarı belgesi töreni 15 Haziran'da gerçekleşecektir."],
    ["Yeni Branş Açılışı", "Maltepe ve Bornova şubelerimiz hizmete açılmıştır. Yeni kayıtlarda %10 indirim uygulanmaktadır."],
  ],
  urgent: [
    ["Ders Programı Değişikliği", "15 Mayıs'taki tüm dersler ileri bir tarihe ertelenmiştir. Yeni program için duyuruları takip ediniz."],
    ["Kötü Hava Koşulları", "Yoğun kar yağışı nedeniyle yarınki tüm etkinlikler iptal edilmiştir."],
    ["Elektrik Kesintisi", "Kadıköy şubemizde planlı elektrik kesintisi nedeniyle bugünkü dersler çevrim içi yapılacaktır."],
  ],
  group: [
    ["Haftalık Ders Programı", "Bu haftadan itibaren ders programımız güncellenmiştir. Yeni programı duyuru panosunda bulabilirsiniz."],
    ["Proje Teslim Tarihi", "Dönem projelerinin teslim tarihi 20 Mayıs'tır. Projelerinizi zamanında teslim etmeyi unutmayın."],
    ["Ek Ders Talebi", "Sınav haftası nedeniyle ek ders talep edenlerin liderlerine bildirmesi rica olunur."],
    ["Grup Fotoğrafı", "Haftaya ders öncesi grup fotoğrafı çekimi yapılacaktır. Katılım zorunludur."],
    ["Materyal Uyarısı", "Gelecek ders için belirtilen materyalleri getirmeyi unutmayın. Listeyi etkinlik detayında bulabilirsiniz."],
  ],
};

const MATERIAL_TEMPLATES: [string, string, string | null, string | null][] = [
  ["Ders Notları — Hafta 1", "text", null, "# Hafta 1: Temel Kavramlar\n\n1. Konuya giriş\n2. Temel tanımlar\n3. Örnek sorular\n\nAlıştırma: Sayfa 12-15 arasındaki soruları çözünüz."],
  ["Ders Notları — Hafta 2", "text", null, "# Hafta 2: İleri Konular\n\n1. Önceki haftanın tekrarı\n2. Yeni konular\n3. Karma soru çözümü"],
  ["Çalışma Soruları", "text", null, "1. Soru 1\n2. Soru 2\n3. Soru 3\n4. Soru 4\n5. Soru 5\n\nCevaplar bir sonraki derste paylaşılacaktır."],
  ["Ek Kaynak: Video", "pdf", "https://youtube.com/playlist?example=1", null],
  ["Ek Kaynak: Makale", "pdf", "https://example.edu.org/makale.pdf", null],
  ["Alıştırma Çözümleri", "text", null, "# Çözümler\n\nSoru 1: Adım adım çözüm...\nSoru 2: Adım adım çözüm...\n\nHer sorunun alternatif çözüm yöntemleri için derste not almayı unutmayın."],
  ["Ödev", "text", null, "## Bu Haftanın Ödevi\n\nAşağıdaki soruları defterinize çözerek bir sonraki derse getiriniz.\n\n1. Soru 1\n2. Soru 2\n3. Soru 3"],
  ["Konu Özeti", "text", null, "# Konu Özeti\n\n## Önemli Formüller\n\n## Püf Noktaları\n\n## Sık Yapılan Hatalar"],
];

// ─── Yardımcılar ─────────────────────────────────────────────────────────────
function pick<T>(arr: T[], idx: number): T {
  return arr[idx % arr.length];
}

function getBranchName(branches: { id: number; name: string }[], branchId: number): string {
  return branches.find((b) => b.id === branchId)?.name ?? "Merkez";
}

async function seed() {
  const PASSWORD_HASH = await hash("Test1234!", 12);
  console.log("🌱 Seed başlatılıyor...\n");

  // ─── 1. Temizlik (FK-safe order) ───────────────────────────────────────────
  await db.delete(eventGroups);
  await db.delete(announcementGroups);
  await db.delete(attendance);
  await db.delete(materials);
  await db.delete(announcements);
  await db.delete(events);
  await db.delete(groupMembers);
  await db.delete(groups);
  await db.delete(sessions);
  await db.delete(accounts);
  await db.delete(users);
  await db.delete(branches);
  await db.delete(cities);
  console.log("✓ Eski veriler temizlendi");

  // ─── 2. Şehirler ────────────────────────────────────────────────────────────
  const [cityIst, cityAnk, cityIzmir] = await db
    .insert(cities)
    .values([{ name: "İstanbul" }, { name: "Ankara" }, { name: "İzmir" }])
    .returning();
  console.log("✓ 3 şehir oluşturuldu");

  // ─── 3. Şubeler (10) ────────────────────────────────────────────────────────
  const branchSeed = [
    { name: "Kadıköy Şubesi", cityId: cityIst.id },
    { name: "Beşiktaş Şubesi", cityId: cityIst.id },
    { name: "Üsküdar Şubesi", cityId: cityIst.id },
    { name: "Maltepe Şubesi", cityId: cityIst.id },
    { name: "Çankaya Şubesi", cityId: cityAnk.id },
    { name: "Keçiören Şubesi", cityId: cityAnk.id },
    { name: "Yenimahalle Şubesi", cityId: cityAnk.id },
    { name: "Konak Şubesi", cityId: cityIzmir.id },
    { name: "Karşıyaka Şubesi", cityId: cityIzmir.id },
    { name: "Bornova Şubesi", cityId: cityIzmir.id },
  ];
  const branchRows = await db.insert(branches).values(branchSeed).returning();
  const b = branchRows; // shorthand
  console.log("✓ 10 şube oluşturuldu");

  // ─── 4. Kullanıcılar (60) + Hesaplar ────────────────────────────────────────
  const userSeed: (typeof users.$inferInsert)[] = [];
  const cityKey = (branchId: number) =>
    branchId <= 4 ? "istanbul" as const : branchId <= 7 ? "ankara" as const : "izmir" as const;

  let idx = 0;
  // Admin
  userSeed.push({ email: "admin@edu-ngo.org", firstName: "Ahmet", lastName: "Yılmaz", phoneNumber: "555-0000", role: "admin", status: "active", school: null, gradeLevel: null, branchId: b[0].id });

  // 6 Group Leaders
  for (let i = 0; i < 6; i++) {
    userSeed.push({ email: `leader${i + 1}@edu-ngo.org`, firstName: pick(FIRST_NAMES, idx++), lastName: pick(LAST_NAMES, idx++), phoneNumber: `555-${String(100 + i).slice(-4)}`, role: "group_leader", status: "active", school: null, gradeLevel: null, branchId: b[i < 4 ? i : i + 2].id });
  }

  // 45 Active Students
  for (let i = 0; i < 45; i++) {
    const bi = i % 10;
    const ck = cityKey(b[bi].id);
    const schools = SCHOOLS[ck];
    userSeed.push({
      email: `student${i + 1}@edu-ngo.org`,
      firstName: pick(FIRST_NAMES, idx++),
      lastName: pick(LAST_NAMES, idx++),
      phoneNumber: `555-${String(200 + i).slice(-4)}`,
      role: "student",
      status: "active",
      school: pick(schools, i),
      gradeLevel: 9 + (i % 4),
      branchId: b[bi].id,
    });
  }

  // 5 Pending Students
  for (let i = 0; i < 5; i++) {
    userSeed.push({ email: `pending${i + 1}@edu-ngo.org`, firstName: pick(FIRST_NAMES, idx++), lastName: pick(LAST_NAMES, idx++), phoneNumber: null, role: "student", status: "pending", school: null, gradeLevel: null, branchId: b[i % 10].id });
  }

  // 3 Suspended Students
  for (let i = 0; i < 3; i++) {
    userSeed.push({ email: `suspended${i + 1}@edu-ngo.org`, firstName: pick(FIRST_NAMES, idx++), lastName: pick(LAST_NAMES, idx++), phoneNumber: null, role: "student", status: "suspended", school: null, gradeLevel: null, branchId: b[(i + 3) % 10].id });
  }

  const userRows = await db.insert(users).values(userSeed).returning();
  console.log(`✓ ${userRows.length} kullanıcı oluşturuldu`);

  // Accounts
  await db.insert(accounts).values(userRows.map((u) => ({ userId: u.id, password: PASSWORD_HASH })));
  console.log(`✓ ${userRows.length} hesap oluşturuldu`);

  // Extract references
  const adminUser = userRows[0];
  const leaders = userRows.slice(1, 7);
  const activeStudents = userRows.slice(7, 52);
  const pendingStudents = userRows.slice(52, 57);
  const suspendedStudents = userRows.slice(57, 60);

  // ─── 5. Gruplar (12) ────────────────────────────────────────────────────────
  const groupSeed: (typeof groups.$inferInsert)[] = [];

  // İstanbul branch groups
  groupSeed.push({ name: "Matematik Atölyesi", description: "Haftalık matematik problem çözme ve konu anlatımı grubu", branchId: b[0].id, leaderId: leaders[0].id });
  groupSeed.push({ name: "Yazılım Kulübü", description: "Python ve web geliştirme atölyesi", branchId: b[0].id, leaderId: leaders[0].id });
  groupSeed.push({ name: "Edebiyat Atölyesi", description: "Türk ve dünya edebiyatı okumaları", branchId: b[1].id, leaderId: leaders[1].id });
  groupSeed.push({ name: "Tarih ve Kültür", description: "Tarih söyleşileri ve kültürel geziler", branchId: b[1].id, leaderId: leaders[1].id });
  // Ankara branch groups
  groupSeed.push({ name: "Bilim Kulübü", description: "Deney ve bilim projeleri grubu", branchId: b[4].id, leaderId: leaders[2].id });
  groupSeed.push({ name: "Robotik Takımı", description: "Arduino, sensör ve robotik projeleri", branchId: b[4].id, leaderId: leaders[2].id });
  groupSeed.push({ name: "Münazara Topluluğu", description: "Münazara teknikleri ve tartışma kulübü", branchId: b[5].id, leaderId: leaders[3].id });
  groupSeed.push({ name: "Astronomi Kulübü", description: "Gökyüzü gözlemi ve uzay bilimleri", branchId: b[6].id, leaderId: leaders[4].id });
  // İzmir branch groups
  groupSeed.push({ name: "Resim Atölyesi", description: "Karakalem, yağlı boya ve dijital çizim", branchId: b[7].id, leaderId: leaders[5].id });
  groupSeed.push({ name: "Müzik Atölyesi", description: "Enstrüman eğitimi ve birlikte müzik", branchId: b[7].id, leaderId: leaders[3].id });
  groupSeed.push({ name: "Satranç Kulübü", description: "Satranç stratejileri ve turnuva hazırlığı", branchId: b[8].id, leaderId: leaders[5].id });
  groupSeed.push({ name: "Fotoğrafçılık", description: "Dijital fotoğrafçılık ve düzenleme atölyesi", branchId: b[9].id, leaderId: leaders[0].id });

  const groupRows = await db.insert(groups).values(groupSeed).returning();
  console.log(`✓ ${groupRows.length} grup oluşturuldu`);

  // ─── 6. Üye Atamaları (her öğrenci 1 asıl grup + ~8 öğrenci 2. grup) ─────────
  // Assign each active student to a primary group (round-robin)
  const memberSeed: { groupId: string; userId: string }[] = [];
  for (let i = 0; i < activeStudents.length; i++) {
    const gIdx = i % groupRows.length;
    memberSeed.push({ groupId: groupRows[gIdx].id, userId: activeStudents[i].id });
  }
  // Some students in a second group (every 5th student)
  for (let i = 0; i < activeStudents.length; i += 5) {
    const gIdx = (i + 3) % groupRows.length;
    memberSeed.push({ groupId: groupRows[gIdx].id, userId: activeStudents[i].id });
  }
  await db.insert(groupMembers).values(memberSeed);
  console.log(`✓ ${memberSeed.length} üye ataması yapıldı`);

  // ─── 7. Etkinlikler (40) ────────────────────────────────────────────────────
  const now = new Date();
  const eventSeed: (typeof events.$inferInsert)[] = [];
  const eventGroupLinks: { eventId: string; groupId: string }[] = [];

  for (let gi = 0; gi < groupRows.length; gi++) {
    const group = groupRows[gi];
    const leader = leaders.find((l) => l.id === group.leaderId) ?? leaders[0];
    const groupTemplates = EVENT_TEMPLATES.slice(gi * 2, gi * 2 + 4); // 3-4 per group

    for (let ei = 0; ei < groupTemplates.length; ei++) {
      const [title, desc, room] = groupTemplates[ei];
      const weeksAgo = Math.floor(Math.random() * 10) + 1;
      const offset = [-(weeksAgo * 7), -(weeksAgo * 7 - 2), 0, 7, 14][ei % 5];
      const date = new Date(now.getTime() + offset * 24 * 60 * 60 * 1000);
      eventSeed.push({
        groupId: group.id,
        title,
        description: desc,
        scheduledAt: date,
        location: `${getBranchName(b, group.branchId)}, ${room}`,
        createdBy: leader.id,
      });
    }
  }

  // Public events (3) — no groupId
  for (let i = 0; i < 3; i++) {
    const future = new Date(now.getTime() + (7 + i * 7) * 24 * 60 * 60 * 1000);
    eventSeed.push({
      groupId: null,
      title: `Genel Etkinlik ${i + 1}: ${i === 0 ? "Tanışma Toplantısı" : i === 1 ? "Kariyer Günleri" : "Yıl Sonu Şenliği"}`,
      description: i === 0 ? "Tüm öğrencilerin katılımına açık tanışma ve oryantasyon etkinliği." : i === 1 ? "Farklı meslek gruplarından konuklarla kariyer söyleşisi." : "Yıl boyunca yapılan çalışmaların sergileneceği şenlik.",
      scheduledAt: future,
      location: "Merkez Ofis, Konferans Salonu",
      createdBy: adminUser.id,
    });
  }

  // Cross-group events (2) — use event_groups join table
  const crossGroupEvents: { title: string; description: string; targetGroups: number[] }[] = [
    { title: "Şubeler Arası Bilgi Yarışması", description: "Tüm şubelerden takımların katılacağı bilgi yarışması.", targetGroups: [0, 4, 8] },
    { title: "Sosyal Sorumluluk Projesi", description: "Birlikte yürütülecek çevre temizliği ve farkındalık projesi.", targetGroups: [1, 5, 9] },
  ];

  const crossGroupEventsList: typeof events.$inferSelect[] = [];
  for (let i = 0; i < crossGroupEvents.length; i++) {
    const cge = crossGroupEvents[i];
    const future = new Date(now.getTime() + (21 + i * 7) * 24 * 60 * 60 * 1000);
    const [evt] = await db.insert(events).values({
      groupId: null,
      title: cge.title,
      description: cge.description,
      scheduledAt: future,
      location: "Merkez Ofis",
      createdBy: adminUser.id,
    }).returning();
    crossGroupEventsList.push(evt);
    for (const gidx of cge.targetGroups) {
      eventGroupLinks.push({ eventId: evt.id, groupId: groupRows[gidx].id });
    }
  }

  const eventRows = await db.insert(events).values(eventSeed).returning();
  const allEvents = [...crossGroupEventsList, ...eventRows];

  // Insert event_groups links for cross-group events
  if (eventGroupLinks.length > 0) {
    await db.insert(eventGroups).values(eventGroupLinks);
  }
  console.log(`✓ ${allEvents.length} etkinlik oluşturuldu (${crossGroupEventsList.length} çapraz grup)`);

  // ─── 8. Yoklama (~200 kayıt) ────────────────────────────────────────────────
  const attendanceSeed: (typeof attendance.$inferInsert)[] = [];

  for (const evt of allEvents) {
    if (new Date(evt.scheduledAt) > now) continue; // only past events
    if (!evt.groupId) continue; // skip public events (no explicit members)

    const members = memberSeed.filter((m) => m.groupId === evt.groupId);
    if (members.length === 0) continue;

    const creator = leaders.find((l) => l.id === evt.createdBy) ?? adminUser;
    for (const m of members) {
      // ~75% present using deterministic hash
      const hash = (evt.id.charCodeAt(0) + m.userId.charCodeAt(0)) % 4;
      attendanceSeed.push({
        eventId: evt.id,
        userId: m.userId,
        status: hash === 0 ? "absent" : "present",
        markedBy: creator.id,
      });
    }
  }

  await db.insert(attendance).values(attendanceSeed);
  console.log(`✓ ${attendanceSeed.length} yoklama kaydı oluşturuldu`);

  // ─── 9. Materyaller (~40) ───────────────────────────────────────────────────
  const materialSeed: (typeof materials.$inferInsert)[] = [];
  for (const evt of allEvents.slice(0, -5)) { // skip newest 5 events
    const count = 1 + (allEvents.indexOf(evt) % 3); // 1-3 per event
    const creator = leaders.find((l) => l.id === evt.createdBy) ?? adminUser;
    for (let mi = 0; mi < count; mi++) {
      const tmplIdx = (allEvents.indexOf(evt) * 3 + mi) % MATERIAL_TEMPLATES.length;
      const [title, type, fileUrl, content] = MATERIAL_TEMPLATES[tmplIdx];
      materialSeed.push({
        eventId: evt.id,
        title: `${title} — ${new Date(evt.scheduledAt).toLocaleDateString("tr-TR")}`,
        type: type as "text" | "pdf",
        fileUrl,
        content,
        sortOrder: mi,
        uploadedBy: creator.id,
      });
    }
  }
  await db.insert(materials).values(materialSeed);
  console.log(`✓ ${materialSeed.length} materyal oluşturuldu`);

  // ─── 10. Duyurular (24) ─────────────────────────────────────────────────────
  const announcementSeed: (typeof announcements.$inferInsert)[] = [];
  const announcementGroupLinks: { announcementId: string; groupId: string }[] = [];

  // General (admin)
  for (let i = 0; i < ANNOUNCEMENT_TEMPLATES.general.length; i++) {
    const [title, body] = ANNOUNCEMENT_TEMPLATES.general[i];
    announcementSeed.push({ title, body, type: "general", groupId: null, createdBy: adminUser.id });
  }

  // Urgent (admin)
  for (let i = 0; i < ANNOUNCEMENT_TEMPLATES.urgent.length; i++) {
    const [title, body] = ANNOUNCEMENT_TEMPLATES.urgent[i];
    announcementSeed.push({ title, body, type: "urgent", groupId: null, createdBy: adminUser.id });
  }

  // Group announcements (1 per group from leaders)
  for (let gi = 0; gi < groupRows.length; gi++) {
    const tpl = ANNOUNCEMENT_TEMPLATES.group[gi % ANNOUNCEMENT_TEMPLATES.group.length];
    announcementSeed.push({
      title: tpl[0],
      body: tpl[1],
      type: "group",
      groupId: groupRows[gi].id,
      createdBy: groupRows[gi].leaderId!,
    });
  }

  // Cross-group announcements (using announcement_groups join table)
  const crossGroupAnnouncements: { title: string; body: string; targetGroups: number[] }[] = [
    { title: "Şubeler Arası Etkinlik", body: "Tüm şubelerimizi kapsayan ortak etkinlik duyurusu. Katılım için liderinize başvurun.", targetGroups: [0, 1, 2] },
    { title: "Yaz Kampı Başvuruları", body: "Yaz kampı başvuruları başlamıştır. Kontenjan sınırlıdır, erken başvuru yapınız.", targetGroups: [4, 5, 6] },
    { title: "Proje Yarışması", body: "Tüm grupların katılabileceği proje yarışması başvuruları açılmıştır.", targetGroups: [0, 4, 8] },
    { title: "Mentörlük Programı", body: "Yeni öğrenciler için mentörlük programı başvuruları başlamıştır.", targetGroups: [2, 6, 10] },
  ];

  let crossGroupAnnouncementCount = 0;
  for (let i = 0; i < crossGroupAnnouncements.length; i++) {
    const cga = crossGroupAnnouncements[i];
    const [ann] = await db.insert(announcements).values({
      title: cga.title, body: cga.body, type: "group", groupId: null, createdBy: adminUser.id,
    }).returning();
    crossGroupAnnouncementCount++;
    for (const gidx of cga.targetGroups) {
      announcementGroupLinks.push({ announcementId: ann.id, groupId: groupRows[gidx].id });
    }
  }

  await db.insert(announcements).values(announcementSeed);
  if (announcementGroupLinks.length > 0) {
    await db.insert(announcementGroups).values(announcementGroupLinks);
  }
  console.log(`✓ ${announcementSeed.length + crossGroupAnnouncementCount} duyuru oluşturuldu (${crossGroupAnnouncementCount} çapraz grup)`);

  // ─── Özet ───────────────────────────────────────────────────────────────────
  console.log("\n🎉 Seed tamamlandı!");
  console.log("\n📋 Giriş bilgileri (tüm şifreler: Test1234!):");
  console.log(`   Admin:     admin@edu-ngo.org`);
  for (let i = 0; i < leaders.length; i++) console.log(`   Leader${i + 1}:  leader${i + 1}@edu-ngo.org`);
  for (let i = 0; i < activeStudents.length; i++) console.log(`   Student${i + 1}: student${i + 1}@edu-ngo.org`);
  for (let i = 0; i < pendingStudents.length; i++) console.log(`   Pending${i + 1}: pending${i + 1}@edu-ngo.org (giriş yapamaz)`);
  for (let i = 0; i < suspendedStudents.length; i++) console.log(`   Suspended${i + 1}: suspended${i + 1}@edu-ngo.org (giriş yapamaz)`);
  console.log(`\n📊 İstatistikler:`);
  console.log(`   ${branchRows.length} şube, ${groupRows.length} grup, ${userRows.length} kullanıcı`);
  console.log(`   ${allEvents.length} etkinlik, ${attendanceSeed.length} yoklama, ${materialSeed.length} materyal`);
  console.log(`   ${announcementSeed.length + crossGroupAnnouncementCount} duyuru`);
}

seed().catch((err) => {
  console.error("Seed hatası:", err);
  process.exit(1);
});
