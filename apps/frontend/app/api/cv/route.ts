import { NextResponse } from "next/server";

interface LocalizedString {
  id?: string;
  en?: string;
  ja?: string;
  [key: string]: string | undefined;
}

function getText(val: any, lang = "id", fallback = ""): string {
  if (!val) return fallback;
  if (typeof val === "string") return val;
  return val[lang] || val.id || val.en || fallback;
}

export async function GET(request: Request) {
  const backendBase =
    process.env.INTERNAL_API_URL?.trim().replace(/\/+$/, "") ||
    "https://demo-portfolio-backend.josapratama.com/api";

  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") || "id";

  try {
    const fetchOpts = {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
    };

    const [profileRes, expRes, eduRes, skillsRes, certRes] =
      await Promise.allSettled([
        fetch(`${backendBase}/profile`, fetchOpts).then((r) => r.json()),
        fetch(`${backendBase}/experiences`, fetchOpts).then((r) => r.json()),
        fetch(`${backendBase}/educations`, fetchOpts).then((r) => r.json()),
        fetch(`${backendBase}/skills`, fetchOpts).then((r) => r.json()),
        fetch(`${backendBase}/certificates`, fetchOpts).then((r) => r.json()),
      ]);

    const profileData =
      profileRes.status === "fulfilled" && profileRes.value?.success
        ? profileRes.value.data
        : null;

    const experiencesData =
      expRes.status === "fulfilled" && expRes.value?.success
        ? expRes.value.data
        : [];

    const educationsData =
      eduRes.status === "fulfilled" && eduRes.value?.success
        ? eduRes.value.data
        : [];

    const skillsData =
      skillsRes.status === "fulfilled" && skillsRes.value?.success
        ? skillsRes.value.data
        : [];

    const certsData =
      certRes.status === "fulfilled" && certRes.value?.success
        ? certRes.value.data
        : [];

    // Construct standardized CV JSON Schema
    const fullName = profileData?.name?.trim() || "Demo Portfolio";
    const title = getText(profileData?.title, lang, "Lulusan S1 Teknik Informatika");
    const summary = getText(
      profileData?.description,
      lang,
      "Lulusan Universitas Demo Nusantara dengan IPK 3,90. Terbiasa bekerja terstruktur, teliti mengolah data, dan berkomitmen mengembangkan kompetensi secara profesional."
    );

    const personalInfo = {
      fullName,
      email: profileData?.email || "demo@example.com",
      phone: profileData?.phone || "081234567890",
      location: profileData?.location || "Jakarta, Indonesia",
      professionalSummary: summary,
      website: "https://demo-portfolio.josapratama.com/",
      socialLinks: (profileData?.socialLinks || []).map((s: any) => ({
        platform: s.name,
        url: s.url,
      })),
    };

    const workExperiences = (experiencesData || []).map((exp: any) => ({
      jobTitle: getText(exp.title, lang, "Mahasiswa Praktik PLP"),
      company: getText(exp.organization, lang, "SMA Srijaya Negara Palembang"),
      location: getText(exp.location, lang, "Palembang, Sumatera Selatan"),
      startDate: exp.startDate || "2024",
      endDate: exp.isCurrent ? "Present" : exp.endDate || "2024",
      description: getText(
        exp.description,
        lang,
        "Merancang perangkat pembelajaran, memfasilitasi kegiatan praktikum laboratorium kimia, dan mengevaluasi hasil asesmen belajar siswa."
      ),
    }));

    const educations = (educationsData || []).map((edu: any) => ({
      degree: getText(edu.degree, lang, "S1 Teknik Informatika"),
      field: getText(edu.field, lang, "Teknik Informatika"),
      school: getText(edu.institution, lang, "Universitas Demo Nusantara (UDN)"),
      location: getText(edu.location, lang, "Indralaya, Sumatera Selatan"),
      graduationDate: edu.endYear ? String(edu.endYear) : "2026",
      description: `IPK ${edu.gpa || "3,90"} / 4,00. Predikat Kelulusan: Dengan Pujian (Cumlaude).`,
    }));

    const skills: Array<{
      category: string;
      skillName: string;
      proficiency: string;
    }> = [];

    // Parse skills
    (skillsData || []).forEach((cat: any) => {
      const catLabel = getText(cat.label, lang, cat.category === "soft" ? "Soft Skills" : "Technical Skills");
      if (Array.isArray(cat.items)) {
        cat.items.forEach((item: any) => {
          skills.push({
            category: catLabel,
            skillName: item.name || item,
            proficiency: item.level >= 85 ? "expert" : item.level >= 70 ? "advanced" : "intermediate",
          });
        });
      }
    });

    // Add profile traits as soft skills if not present
    if (Array.isArray(profileData?.aboutTraits)) {
      profileData.aboutTraits.forEach((trait: any) => {
        const traitName = getText(trait, lang, "");
        if (traitName && !skills.some((s) => s.skillName.toLowerCase() === traitName.toLowerCase())) {
          skills.push({
            category: "Soft Skills",
            skillName: traitName,
            proficiency: "expert",
          });
        }
      });
    }

    const certifications = (certsData || []).map((c: any) => ({
      certificationName: getText(c.title, lang, "Sertifikat Keahlian"),
      issuer: getText(c.issuer, lang, "Lembaga Terakreditasi"),
      issueDate: c.year ? String(c.year) : "2024",
      expiryDate: null,
      link: c.fileUrl || null,
    }));

    const customSections = [
      {
        category: "Sorotan Akademik & Prestasi",
        title: "Wisudawan Berprestasi (Cumlaude)",
        subtitle: "Universitas Demo Nusantara (UDN)",
        date: "2026",
        description: "Menyelesaikan studi sarjana S1 Teknik Informatika dengan Indeks Prestasi Kumulatif 3,90 dalam kurun waktu tepat waktu.",
      },
    ];

    const cvPayload = {
      success: true,
      suggestedTitle: `CV ${fullName} - ${title}`,
      source: "https://demo-portfolio.josapratama.com/",
      exportedAt: new Date().toISOString(),
      personalInfo,
      workExperiences,
      educations,
      skills,
      certifications,
      customSections,
    };

    return NextResponse.json(cvPayload, {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to generate CV payload",
      },
      {
        status: 500,
        headers: {
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
