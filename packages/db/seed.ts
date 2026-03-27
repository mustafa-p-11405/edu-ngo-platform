import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { hash } from "bcryptjs";
import { sql } from "drizzle-orm";
import * as schema from "./schema";
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });
const PASSWORD_HASH = await hash("Test1234!", 12);
async function seed() {
    console.log("🌱 Seed başlatılıyor...\n");
    await db.delete(schema.attendance);
    await db.delete(schema.materials);
    await db.delete(schema.announcements);
    await db.delete(schema.events);
    await db.delete(schema.groupMembers);
    await db.delete(schema.groups);
    await db.delete(schema.sessions);
    await db.delete(schema.pushTokens);
    await db.delete(schema.users);
    await db.delete(schema.branches);
    await db.delete(schema.cities);
    console.log("✓ Eski veriler temizlendi");
    const [istanbul, ankara, izmir] = await db
        .insert(schema.cities)
        .values([{ name: "İstanbul" }, { name: "Ankara" }, { name: "İzmir" }])
        .returning();
    console.log("✓ 3 şehir oluşturuldu");
    const branchData = [
        { name: "Kadıköy Şubesi", cityId: istanbul.id },
        { name: "Beşiktaş Şubesi", cityId: istanbul.id },
        { name: "Çankaya Şubesi", cityId: ankara.id },
        { name: "Keçiören Şubesi", cityId: ankara.id },
        { name: "Konak Şubesi", cityId: izmir.id },
        { name: "Karşıyaka Şubesi", cityId: izmir.id },
    ];
    const branchRows = await db.insert(schema.branches).values(branchData).returning();
    console.log("✓ 6 şube oluşturuldu");
    const [admin] = await db
        .insert(schema.users)
        .values({
        email: "admin@edu-ngo.org",
        passwordHash: PASSWORD_HASH,
        firstName: "Ahmet",
        lastName: "Yılmaz",
        phone: "555-0001",
        role: "admin",
        status: "active",
        branchId: branchRows[0].id,
    })
        .returning();
    const [leader1] = await db
        .insert(schema.users)
        .values({
        email: "leader1@edu-ngo.org",
        passwordHash: PASSWORD_HASH,
        firstName: "Elif",
        lastName: "Demir",
        phone: "555-0002",
        role: "group_leader",
        status: "active",
        branchId: branchRows[0].id,
    })
        .returning();
    const [leader2] = await db
        .insert(schema.users)
        .values({
        email: "leader2@edu-ngo.org",
        passwordHash: PASSWORD_HASH,
        firstName: "Mehmet",
        lastName: "Kaya",
        phone: "555-0003",
        role: "group_leader",
        status: "active",
        branchId: branchRows[2].id,
    })
        .returning();
    const students = await db
        .insert(schema.users)
        .values([
        { email: "student1@edu-ngo.org", passwordHash: PASSWORD_HASH, firstName: "Zeynep", lastName: "Arslan", role: "student" as const, status: "active" as const, school: "Kadıköy Anadolu Lisesi", gradeLevel: 10, branchId: branchRows[0].id },
        { email: "student2@edu-ngo.org", passwordHash: PASSWORD_HASH, firstName: "Can", lastName: "Öztürk", role: "student" as const, status: "active" as const, school: "Beşiktaş Fen Lisesi", gradeLevel: 11, branchId: branchRows[0].id },
        { email: "student3@edu-ngo.org", passwordHash: PASSWORD_HASH, firstName: "Selin", lastName: "Aydın", role: "student" as const, status: "active" as const, school: "Çankaya Lisesi", gradeLevel: 9, branchId: branchRows[2].id },
        { email: "student4@edu-ngo.org", passwordHash: PASSWORD_HASH, firstName: "Emre", lastName: "Çelik", role: "student" as const, status: "active" as const, school: "Keçiören Lisesi", gradeLevel: 12, branchId: branchRows[3].id },
        { email: "student5@edu-ngo.org", passwordHash: PASSWORD_HASH, firstName: "Ayşe", lastName: "Koç", role: "student" as const, status: "pending" as const, school: "Konak Lisesi", gradeLevel: 10, branchId: branchRows[4].id },
    ])
        .returning();
    console.log("✓ 8 kullanıcı oluşturuldu (1 admin, 2 leader, 5 student)");
    const [group1] = await db
        .insert(schema.groups)
        .values({
        name: "Matematik Atölyesi",
        description: "Haftalık matematik problem çözme grubu",
        branchId: branchRows[0].id,
        leaderId: leader1.id,
    })
        .returning();
    const [group2] = await db
        .insert(schema.groups)
        .values({
        name: "Bilim Kulübü",
        description: "Deney ve bilim projeleri grubu",
        branchId: branchRows[2].id,
        leaderId: leader2.id,
    })
        .returning();
    console.log("✓ 2 grup oluşturuldu");
    await db.insert(schema.groupMembers).values([
        { groupId: group1.id, userId: students[0].id },
        { groupId: group1.id, userId: students[1].id },
        { groupId: group2.id, userId: students[2].id },
        { groupId: group2.id, userId: students[3].id },
    ]);
    console.log("✓ 4 üye ataması yapıldı");
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneDay = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const inTwoWeeks = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    const eventRows = await db
        .insert(schema.events)
        .values([
        { groupId: group1.id, title: "Türev ve İntegral Çalışması", description: "TYT türev-integral konusu işlenecek", scheduledAt: oneWeekAgo, location: "Kadıköy Şube, A sınıfı", createdBy: leader1.id },
        { groupId: group1.id, title: "Olasılık ve Kombinatorik", description: "AYT olasılık soruları çözülecek", scheduledAt: oneDay, location: "Kadıköy Şube, B sınıfı", createdBy: leader1.id },
        { groupId: group1.id, title: "Geometri Workshop", scheduledAt: nextWeek, location: "Kadıköy Şube, A sınıfı", createdBy: leader1.id },
        { groupId: group2.id, title: "Fizik Deneyler", description: "Basit elektrik devreleri deneyi", scheduledAt: oneWeekAgo, location: "Çankaya Şube, Laboratuvar", createdBy: leader2.id },
        { groupId: group2.id, title: "Kimya Temelleri", scheduledAt: nextWeek, location: "Çankaya Şube, Lab 2", createdBy: leader2.id },
        { groupId: group2.id, title: "Robotik Atölyesi", description: "Arduino ile temel robotik", scheduledAt: inTwoWeeks, location: "Çankaya Şube, Maker Lab", createdBy: leader2.id },
    ])
        .returning();
    console.log("✓ 6 etkinlik oluşturuldu");
    await db.insert(schema.attendance).values([
        { eventId: eventRows[0].id, userId: students[0].id, status: "present" as const, markedBy: leader1.id },
        { eventId: eventRows[0].id, userId: students[1].id, status: "present" as const, markedBy: leader1.id },
        { eventId: eventRows[1].id, userId: students[0].id, status: "present" as const, markedBy: leader1.id },
        { eventId: eventRows[1].id, userId: students[1].id, status: "absent" as const, markedBy: leader1.id },
        { eventId: eventRows[3].id, userId: students[2].id, status: "present" as const, markedBy: leader2.id },
        { eventId: eventRows[3].id, userId: students[3].id, status: "present" as const, markedBy: leader2.id },
    ]);
    console.log("✓ 6 yoklama kaydı oluşturuldu");
    await db.insert(schema.materials).values([
        { eventId: eventRows[0].id, title: "Türev Formülleri", type: "text" as const, content: "# Türev Kuralları\n\n1. f(x) = xⁿ → f'(x) = nxⁿ⁻¹\n2. f(x) = eˣ → f'(x) = eˣ\n3. f(x) = ln(x) → f'(x) = 1/x", sortOrder: 0, uploadedBy: leader1.id },
        { eventId: eventRows[0].id, title: "Pratik Sorular", type: "text" as const, content: "1. y = 3x² + 2x - 5  →  y' = ?\n2. y = sin(2x)  →  y' = ?\n3. y = eˣ · ln(x)  →  y' = ?", sortOrder: 1, uploadedBy: leader1.id },
        { eventId: eventRows[3].id, title: "Devre Şeması", type: "text" as const, content: "# Basit Seri Devre\n\nPil (+) → Anahtar → Direnç 1 → Direnç 2 → Pil (-)\n\nToplam direnç: R = R₁ + R₂", sortOrder: 0, uploadedBy: leader2.id },
    ]);
    console.log("✓ 3 materyal oluşturuldu");
    await db.insert(schema.announcements).values([
        { title: "Yaz Programı Başlıyor", body: "Tüm şubelerimizde yaz programı 1 Temmuz'da başlayacaktır. Detaylar için grup liderlerinize başvurunuz.", type: "general" as const, createdBy: admin.id },
        { title: "Kayıt Dönemi Hatırlatma", body: "Yeni dönem kayıtları 15 Haziran'a kadar devam etmektedir.", type: "urgent" as const, createdBy: admin.id },
        { title: "Haftalık Ders Programı Güncellendi", body: "Bu haftadan itibaren Cumartesi dersleri saat 10:00'da başlayacaktır.", type: "group" as const, groupId: group1.id, createdBy: leader1.id },
        { title: "Deney Malzemeleri", body: "Bir sonraki derse laboratuvar önlüğü ve not defteri getirmeyi unutmayın.", type: "group" as const, groupId: group2.id, createdBy: leader2.id },
    ]);
    console.log("✓ 4 duyuru oluşturuldu");
    console.log("\n🎉 Seed tamamlandı!");
    console.log("\n📋 Giriş bilgileri (tüm şifreler: Test1234!):");
    console.log("   Admin:   admin@edu-ngo.org");
    console.log("   Leader1: leader1@edu-ngo.org");
    console.log("   Leader2: leader2@edu-ngo.org");
    console.log("   Student: student1@edu-ngo.org ... student5@edu-ngo.org");
    console.log("   (student5 pending durumda — giriş yapamaz)");
    await pool.end();
}
seed().catch((err) => {
    console.error("Seed hatası:", err);
    process.exit(1);
});
