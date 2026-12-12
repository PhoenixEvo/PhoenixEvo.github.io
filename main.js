(() => {
  const root = document.documentElement;
  const header = document.querySelector("[data-header]");
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const languageToggle = document.querySelector("[data-lang-toggle]");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const navMenu = document.querySelector("[data-nav-menu]");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const allSections = Array.from(document.querySelectorAll("main section[id]"));
  const navSectionIds = new Set(navLinks.map((link) => link.getAttribute("href")?.slice(1)).filter(Boolean));
  const trackedSections = allSections.reduce((items, section) => {
    const sectionId = section.id;
    const navId = sectionId === "featured" ? "research"
      : navSectionIds.has(sectionId) ? sectionId : items[items.length - 1]?.navId;

    if (navId) {
      items.push({ section, navId });
    }

    return items;
  }, []);
  const newsToggle = document.querySelector("[data-news-toggle]");
  const newsList = document.getElementById("news-list");
  const awardsTbody = document.getElementById("awards-tbody");
  const paperList = document.getElementById("paper-list");
  const projectGrid = document.getElementById("project-grid");
  const experienceList = document.getElementById("experience-list");
  const galleryTrack = document.querySelector("[data-carousel-track]");
  const detailModal = document.querySelector("[data-detail-modal]");
  const detailPanel = document.querySelector(".detail-modal__panel");
  const lightbox = document.querySelector("[data-lightbox]");
  const lightboxFigure = document.querySelector(".lightbox__figure");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const siteData = window.SiteData || { news: [], experiences: [], awards: [], details: {}, papers: [], projects: [], gallery: [] };
  const detailContent = siteData.details || {};
  // Auto-build gallery from all details.images + siteData.gallery overrides
  const buildGalleryFromDetails = () => {
    const seen = new Set();
    const items = [];

    // First, keep manually curated gallery entries (siteData.gallery)
    (siteData.gallery || []).forEach((item) => {
      seen.add(item.src);
      items.push(item);
    });

    // Then append any images in details not already in gallery
    Object.values(siteData.details || {}).forEach((detail) => {
      (detail.images || []).forEach((src) => {
        if (!seen.has(src)) {
          seen.add(src);
          const titleEn = detail.en?.title || "";
          const titleVi = detail.vi?.title || titleEn;
          items.push({ src, alt: titleEn, captionEn: titleEn, captionVi: titleVi });
        }
      });
    });

    return items;
  };

  let galleryItems = buildGalleryFromDetails();
  let newsExtras = Array.from(document.querySelectorAll(".news-extra"));
  let activeTheme = "light";
  let currentLanguage = localStorage.getItem("lang") || "en";
  let activeDetailId = null;
  let activeGalleryIndex = 0;
  let activeSectionFrame = null;
  let revealObserver = null;
  let previousFocus = null;

  const translations = {
    en: {
      "cv.view": "View CV",
      "portrait": "Animate portrait of Nguyen Nhat Phat",
      "timeline": "Research timeline",
      "explore": "Explore research",
      "all.research": "View all research",
      "bicycle": "Bicycle scene rendered with ADP at 50% pruning",
      "jump": "Jump to a paper",
      "role": "My role",
      "author": "First author",
      "copy": "Copy email",
      "copied": "Copied",
      "top": "Top",
      "search": "Search portfolio",
      "find": "Search portfolio (Ctrl + K)",
      "dismiss": "Close",
      "open.pdf": "Open PDF",
      "empty": "No matches",
      "paper.figure": "View figure",
      "orbit.featured": "Featured research",
      "orbit.demo": "360° comparison",
      "orbit.method": "Method overview",
      "orbit.reduction": "Pruning",
      "orbit.hint": "Drag the divider or use the arrow keys to compare the same camera angle.",
      "orbit.scores": "Mip-NeRF 360 · Bicycle test views",
      "orbit.source": "Held-out scores at 30,000 iterations. The orbit is a visual illustration.",
      "orbit.all": "Average across 9 Mip-NeRF 360 scenes",
      "orbit.play": "Play",
      "orbit.pause": "Pause",
      "orbit.restart": "Restart",
      "orbit.full": "Fullscreen",
      "orbit.exit": "Exit fullscreen",
      "orbit.loading": "Loading orbit…",
      "orbit.error": "Video unavailable. Showing the matched stills.",
      "orbit.missing": "Comparison unavailable. Open the method overview.",
      "orbit.slider": "Compare original 3DGS with ADP",
      "orbit.count": "Gaussians",
      "orbit.actual": "Actual reduction",
      "paper.abstract": "Full abstract",
      "paper.collapse": "Close abstract",
      "paper.zoom": "Zoom in",
      "paper.fit": "Fit image",
      "paper.close": "Close viewer",
      "paper.sample": "HRF sample",
      "paper.original": "Original",
      "paper.prediction": "Prediction",
      "paper.truth": "Ground truth",
      "paper.drag": "Drag to compare",
      "paper.compare": "Compare with",
      "skip": "Skip to main content",
      "nav.home": "Home",
      "nav.news": "News",
      "nav.about": "About",
      "nav.education": "Education",
      "nav.research": "Research",
      "nav.projects": "Projects",
      "nav.experience": "Experience",
      "nav.awards": "Awards",
      "nav.contact": "Contact",
      "nav.cv": "CV",
      "hero.name": "Nguyen Nhat Phat",
      "hero.eyebrow": "AI & Computer Vision Researcher",
      "hero.title": "B.Eng. Student in Information Technology, specializing in Artificial Intelligence",
      "hero.internship": "Currently a Research Intern at National Chung Cheng University, Taiwan",
      "hero.tagline": "Pursuing Computer Vision is like chasing the holy grail of perception — where optimization meets understanding.",
      "hero.link.email": "Email",
      "hero.link.personal_email": "Personal Email",
      "hero.link.university_email": "University Email",
      "hero.link.cv": "Download CV",
      "hero.research": "View Research",
      "hero.contact": "Contact Me",
      "stats.published": "Published papers",
      "stats.accepted": "Accepted papers",
      "stats.preprint": "Preprints",
      "stats.singlePreprint": "Preprint",
      "stats.awards": "Awards",
      "stats.projects": "Projects",
      "cv.canva_title": "General CV",
      "cv.canva_sub": "Standard Profile",
      "cv.industry_title": "Industry CV",
      "cv.industry_sub": "Software & Engineering",
      "cv.research_title": "Research CV",
      "cv.research_sub": "Academia & Research",
      "hero.link.github": "GitHub",
      "hero.link.linkedin": "LinkedIn",
      "hero.link.facebook": "Facebook",
      "hero.link.orcid": "ORCID",
      "hero.link.scholar": "Scholar",
      "news.kicker": "Updates",
      "news.heading": "News",
      "news.see_all": "See all news",
      "news.collapse": "Show less",
      "about.kicker": "Profile",
      "about.heading": "About",
      "about.statement": "My research focuses on efficient 3D scene understanding and medical image analysis — using geometry-aware deep learning to make visual AI systems more compact, accurate, and clinically useful.",
      "about.p1": "I am a final-year B.Eng. Student in Information Technology at HCMC University of Technology and Engineering, concentrating in Artificial Intelligence and Computer Vision. My academic work focuses on intelligent visual systems that can analyze, reconstruct, and reason about complex visual data.",
      "about.internship": "I’m currently researching computer vision in Prof. Wen-Nung Lie’s lab at National Chung Cheng University, Taiwan, through the Taiwan Experience Education Program (TEEP).",
      "about.publish_name.before": "I publish under the name",
      "about.publish_name.after": ".",
      "about.p2": "My current research spans efficient 3D reconstruction with 3D Gaussian Splatting, geometry-aware model compression, and medical image analysis. I have completed independent research on adaptive density pruning for 3DGS and university research on retinal vessel segmentation using deep learning.",
      "about.p3": "I am building a research foundation toward graduate study and international collaboration, with an interest in practical AI systems that remain rigorous, efficient, and useful in real-world scientific and clinical contexts.",
      "about.interests": "Research Interests",
      "interest.3d_reconstruction": "3D Reconstruction",
      "interest.medical_image": "Medical Image Analysis",
      "interest.retinal": "Retinal Vessel Segmentation",
      "interest.deep_learning": "Deep Learning",
      "interest.object_detection": "Object Detection",
      "interest.computer_vision": "Computer Vision",
      "education.kicker": "Background",
      "education.heading": "Education",
      "education.degree": "B.Eng. in Information Technology (Specialization: Artificial Intelligence)",
      "education.meta": "2023 – Expected 2027 · Faculty of Advanced Education (FAE)",
      "education.gpa_label": "GPA",
      "education.ielts_label": "IELTS",
      "education.toeic_label": "TOEIC L&R",
      "research.kicker": "Publications & Preprints",
      "research.heading": "Research",
      "research.note.before": "Author lines follow academic convention;",
      "research.note.after": "is bolded throughout.",
      "research.supervisor_note": "† Corresponding author is also the research supervisor.",
      "research.corresponding_note": "* corresponding author  ·  † research supervisor",
      "badge.rated_good": "Rated: Good",
      "badge.conference": "Conference",
      "link.code": "Code",
      "link.presentation": "Presentation Details",
      "projects.kicker": "Open-Source & Coursework",
      "projects.heading": "Projects",
      "status.research": "Research",
      "status.completed": "Completed",
      "experience.kicker": "Academic & Professional Experience",
      "experience.heading": "Experience",
      "experience.exchange.type": "International Exchange",
      "experience.exchange.meta": "University of Ulsan, South Korea · January 2026",
      "experience.exchange.desc": "Inbound academic exchange focused on digital twins and AI-based industrial simulation.",
      "experience.leadership.type": "Leadership",
      "experience.leadership.title": "Youth Union Secretary",
      "experience.leadership.meta": "Class 23110FIE1, HCMUTE · 2023-Present",
      "experience.leadership.desc": "Class-level youth leadership role supporting student activities, academic communication, and community engagement.",
      "experience.volunteer.type": "Volunteer & Community",
      "experience.volunteer.title": "Campus and Social Activities",
      "experience.volunteer.desc": "Spring Volunteer Campaigns, Exam Season Support Program, and HCMUTE Running 21km completion in 2024.",
      "experience.volunteer.score": "Volunteer social work score: 99/100 for 2024-2025.",
      "awards.kicker": "Recognition",
      "awards.heading": "Awards",
      "awards.caption": "Awards and honors for Nguyen Nhat Phat",
      "awards.table.year": "Year",
      "awards.table.award": "Award",
      "awards.table.level": "Level",
      "awards.table.details": "Details",
      "skills.kicker": "Toolkit",
      "skills.heading": "Skills",
      "skills.languages": "Languages",
      "skills.ml": "ML / Deep Learning",
      "skills.cv": "Computer Vision",
      "skills.tools": "Tools & Platforms",
      "skills.web": "Database & Web",
      "skills.soft": "Languages & Soft Skills",
      "skill.vietnamese": "Vietnamese",
      "skill.english": "English",
      "skill.teamwork": "Teamwork",
      "skill.leadership": "Leadership",
      "skill.problem_solving": "Problem-Solving",
      "contact.kicker": "Get in Touch",
      "contact.heading": "Contact",
      "contact.text": "Open to research collaborations, internship opportunities, and academic discussions in AI, Computer Vision, 3D reconstruction, and medical image analysis.",
      "contact.academic_email": "Academic Email",
      "contact.personal_label": "Personal:",
      "contact.university_label": "University:",
      "details.see": "See details",
      "details.external": "External link",
      "gallery.kicker": "Certificates",
      "gallery.heading": "Certificates & Gallery",
      "footer.role": "- AI & Computer Vision Researcher",
      "footer.rights": "All rights reserved.",
      "footer.updated": "Last updated:"
    },
    vi: {
      "cv.view": "Xem CV",
      "portrait": "Kích hoạt hiệu ứng ảnh Nguyễn Nhật Phát",
      "timeline": "Các mốc nghiên cứu",
      "explore": "Khám phá công trình",
      "all.research": "Tất cả nghiên cứu",
      "bicycle": "Cảnh Bicycle được dựng bằng ADP với mức cắt tỉa 50%",
      "jump": "Chuyển đến bài nghiên cứu",
      "role": "Vai trò của tôi",
      "author": "Tác giả thứ nhất",
      "copy": "Sao chép email",
      "copied": "Đã sao chép",
      "top": "Đầu",
      "search": "Tìm kiếm hồ sơ",
      "find": "Tìm kiếm hồ sơ (Ctrl + K)",
      "dismiss": "Đóng",
      "open.pdf": "Mở PDF",
      "empty": "Không tìm thấy kết quả",
      "paper.figure": "Xem hình",
      "orbit.featured": "Nghiên cứu nổi bật",
      "orbit.demo": "So sánh 360°",
      "orbit.method": "Sơ đồ phương pháp",
      "orbit.reduction": "Cắt tỉa",
      "orbit.hint": "Kéo thanh chia hoặc dùng phím mũi tên để so sánh cùng một góc nhìn.",
      "orbit.scores": "Mip-NeRF 360 · Tập kiểm thử Bicycle",
      "orbit.source": "Kết quả trên các góc nhìn kiểm thử sau 30.000 vòng lặp huấn luyện. Video chỉ dùng để minh họa.",
      "orbit.all": "Trung bình trên 9 cảnh Mip-NeRF 360",
      "orbit.play": "Phát",
      "orbit.pause": "Tạm dừng",
      "orbit.restart": "Xem lại",
      "orbit.full": "Toàn màn hình",
      "orbit.exit": "Thu nhỏ",
      "orbit.loading": "Đang tải video…",
      "orbit.error": "Không phát được video. Đang hiển thị cặp ảnh cùng góc nhìn.",
      "orbit.missing": "Không tải được ảnh so sánh. Bạn có thể xem sơ đồ phương pháp.",
      "orbit.slider": "So sánh 3DGS gốc với ADP",
      "orbit.count": "Số Gaussian",
      "orbit.actual": "Mức giảm thực tế",
      "paper.abstract": "Xem toàn bộ tóm tắt",
      "paper.collapse": "Thu gọn",
      "paper.zoom": "Phóng to",
      "paper.fit": "Vừa màn hình",
      "paper.close": "Đóng trình xem",
      "paper.sample": "Mẫu HRF",
      "paper.original": "Ảnh gốc",
      "paper.prediction": "Dự đoán",
      "paper.truth": "Nhãn chuẩn",
      "paper.drag": "Kéo để so sánh",
      "paper.compare": "So sánh với",
      "skip": "Chuyển đến nội dung chính",
      "nav.home": "Trang chủ",
      "nav.news": "Tin tức",
      "nav.about": "Giới thiệu",
      "nav.education": "Học vấn",
      "nav.research": "Nghiên cứu",
      "nav.projects": "Dự án",
      "nav.experience": "Kinh nghiệm",
      "nav.awards": "Giải thưởng",
      "nav.contact": "Liên hệ",
      "nav.cv": "CV",
      "hero.name": "Nguyễn Nhật Phát",
      "hero.eyebrow": "Nhà nghiên cứu AI & Thị giác máy tính",
      "hero.title": "Sinh viên B.Eng. ngành Công nghệ thông tin, chuyên ngành Trí tuệ nhân tạo",
      "hero.internship": "Đang thực tập nghiên cứu tại Đại học Quốc lập Trung Chính, Đài Loan",
      "hero.tagline": "Dấn thân vào Thị giác Máy tính tựa như hành trình tìm kiếm chén thánh của tri giác — nơi tiến trình tối ưu tiến đến sự giác ngộ.",
      "hero.link.email": "Email",
      "hero.link.personal_email": "Email cá nhân",
      "hero.link.university_email": "Email trường",
      "hero.link.cv": "Tải CV",
      "hero.research": "Xem nghiên cứu",
      "hero.contact": "Liên hệ",
      "stats.published": "Bài đã công bố",
      "stats.accepted": "Bài đã chấp nhận",
      "stats.preprint": "Bản thảo",
      "stats.singlePreprint": "Bản thảo",
      "stats.awards": "Giải thưởng",
      "stats.projects": "Dự án",
      "cv.canva_title": "CV Tổng Quan",
      "cv.canva_sub": "Hồ sơ tổng quan",
      "cv.industry_title": "CV Doanh Nghiệp",
      "cv.industry_sub": "Công nghiệp & Phần mềm",
      "cv.research_title": "CV Nghiên Cứu",
      "cv.research_sub": "Học thuật & Nghiên cứu",
      "hero.link.github": "GitHub",
      "hero.link.linkedin": "LinkedIn",
      "hero.link.facebook": "Facebook",
      "hero.link.orcid": "ORCID",
      "hero.link.scholar": "Scholar",
      "news.kicker": "Cập nhật",
      "news.heading": "Tin tức",
      "news.see_all": "Xem tất cả tin tức",
      "news.collapse": "Thu gọn",
      "about.kicker": "Hồ sơ",
      "about.heading": "Giới thiệu",
      "about.statement": "Hướng nghiên cứu của tôi tập trung vào hiểu cảnh 3D hiệu quả và phân tích ảnh y khoa — ứng dụng học sâu nhận thức hình học để làm cho các hệ thống AI thị giác gọn hơn, chính xác hơn và hữu ích hơn trong lâm sàng.",
      "about.p1": "Tôi là sinh viên năm cuối chương trình B.Eng. ngành Công nghệ thông tin tại HCMC University of Technology and Engineering, định hướng Trí tuệ nhân tạo và Thị giác máy tính. Công việc học thuật của tôi tập trung vào các hệ thống thị giác thông minh có khả năng phân tích, tái dựng và suy luận từ dữ liệu hình ảnh phức tạp.",
      "about.internship": "Tôi đang thực tập nghiên cứu về thị giác máy tính tại phòng thí nghiệm của GS. Wen-Nung Lie ở Đại học Quốc lập Trung Chính, Đài Loan, theo chương trình Taiwan Experience Education Program (TEEP).",
      "about.publish_name.before": "Tôi công bố học thuật dưới tên",
      "about.publish_name.after": ".",
      "about.p2": "Nghiên cứu hiện tại của tôi xoay quanh tái dựng 3D hiệu quả với 3D Gaussian Splatting, nén mô hình dựa trên hình học, và phân tích ảnh y sinh. Tôi đã hoàn thành nghiên cứu độc lập về adaptive density pruning cho 3DGS và nghiên cứu cấp trường về phân đoạn mạch máu võng mạc bằng học sâu.",
      "about.p3": "Tôi đang xây dựng nền tảng nghiên cứu hướng đến bậc sau đại học và hợp tác quốc tế, với mối quan tâm đến các hệ thống AI thực tiễn nhưng vẫn chặt chẽ, hiệu quả và hữu ích trong bối cảnh khoa học cũng như lâm sàng.",
      "about.interests": "Hướng nghiên cứu",
      "interest.3d_reconstruction": "Tái dựng 3D",
      "interest.medical_image": "Phân tích ảnh y sinh",
      "interest.retinal": "Phân đoạn mạch máu võng mạc",
      "interest.deep_learning": "Học sâu",
      "interest.object_detection": "Phát hiện đối tượng",
      "interest.computer_vision": "Thị giác máy tính",
      "education.kicker": "Nền tảng",
      "education.heading": "Học vấn",
      "education.degree": "Kỹ sư Công nghệ Thông tin (Chuyên ngành: Trí tuệ Nhân tạo)",
      "education.meta": "2023 – Dự kiến 2027 · Khoa Đào tạo Tiên tiến (FAE)",
      "education.gpa_label": "GPA",
      "education.ielts_label": "IELTS",
      "education.toeic_label": "TOEIC L&R",
      "research.kicker": "Công bố & Bản thảo",
      "research.heading": "Nghiên cứu",
      "research.note.before": "Dòng tác giả tuân theo quy ước học thuật;",
      "research.note.after": "được in đậm xuyên suốt.",
      "research.supervisor_note": "† Tác giả liên lạc cũng là người hướng dẫn nghiên cứu.",
      "research.corresponding_note": "* tác giả liên lạc  ·  † người hướng dẫn nghiên cứu",
      "badge.rated_good": "Đánh giá: Tốt",
      "badge.conference": "Hội nghị",
      "link.code": "Mã nguồn",
      "link.presentation": "Báo cáo hội nghị",
      "projects.kicker": "Mã nguồn mở & Đồ án",
      "projects.heading": "Dự án",
      "status.research": "Nghiên cứu",
      "status.completed": "Hoàn thành",
      "experience.kicker": "Kinh nghiệm học thuật và nghề nghiệp",
      "experience.heading": "Kinh nghiệm",
      "experience.exchange.type": "Trao đổi quốc tế",
      "experience.exchange.meta": "University of Ulsan, South Korea · Tháng 01/2026",
      "experience.exchange.desc": "Chương trình trao đổi học thuật tập trung vào digital twin và mô phỏng công nghiệp dựa trên AI.",
      "experience.leadership.type": "Lãnh đạo",
      "experience.leadership.title": "Bí thư Chi đoàn",
      "experience.leadership.meta": "Lớp 23110FIE1, HCMUTE · 2023-Hiện tại",
      "experience.leadership.desc": "Vai trò lãnh đạo cấp lớp, hỗ trợ hoạt động sinh viên, truyền thông học thuật và gắn kết cộng đồng.",
      "experience.volunteer.type": "Tình nguyện & Cộng đồng",
      "experience.volunteer.title": "Hoạt động trường học và xã hội",
      "experience.volunteer.desc": "Tham gia Chiến dịch Xuân tình nguyện, chương trình Tiếp sức mùa thi và hoàn thành cự ly 21km tại HCMUTE Running 2024.",
      "experience.volunteer.score": "Điểm công tác xã hội tình nguyện: 99/100 cho năm học 2024-2025.",
      "awards.kicker": "Ghi nhận",
      "awards.heading": "Giải thưởng",
      "awards.caption": "Giải thưởng và danh hiệu của Nguyen Nhat Phat",
      "awards.table.year": "Năm",
      "awards.table.award": "Giải thưởng",
      "awards.table.level": "Cấp / Đơn vị",
      "awards.table.details": "Chi tiết",
      "skills.kicker": "Công cụ",
      "skills.heading": "Kỹ năng",
      "skills.languages": "Ngôn ngữ lập trình",
      "skills.ml": "Machine Learning / Học sâu",
      "skills.cv": "Thị giác máy tính",
      "skills.tools": "Công cụ & Nền tảng",
      "skills.web": "Cơ sở dữ liệu & Web",
      "skills.soft": "Ngôn ngữ & Kỹ năng mềm",
      "skill.vietnamese": "Tiếng Việt",
      "skill.english": "Tiếng Anh",
      "skill.teamwork": "Làm việc nhóm",
      "skill.leadership": "Lãnh đạo",
      "skill.problem_solving": "Giải quyết vấn đề",
      "contact.kicker": "Kết nối",
      "contact.heading": "Liên hệ",
      "contact.text": "Sẵn sàng trao đổi về hợp tác nghiên cứu, cơ hội thực tập và thảo luận học thuật trong AI, Thị giác máy tính, tái dựng 3D và phân tích ảnh y sinh.",
      "contact.academic_email": "Email học thuật",
      "contact.personal_label": "Cá nhân:",
      "contact.university_label": "Trường:",
      "details.see": "Xem chi tiết",
      "details.external": "Liên kết ngoài",
      "gallery.kicker": "Chứng chỉ",
      "gallery.heading": "Chứng chỉ & Thư viện ảnh",
      "footer.role": "- Nhà nghiên cứu AI & Thị giác máy tính",
      "footer.rights": "Bảo lưu mọi quyền.",
      "footer.updated": "Cập nhật lần cuối:"
    }
  };

  Object.keys(translations.vi).forEach((key) => {
    translations.vi[key] = translations.vi[key].normalize("NFC");
  });

  const STATUS_LABELS = {
    en: {
      preprint: "Preprint",
      under_review: "Under Review",
      accepted: "Accepted",
      published: "Published",
      defended: "Defended ✓"
    },
    vi: {
      preprint: "Bản thảo",
      under_review: "Đang phản biện",
      accepted: "Đã chấp nhận",
      published: "Đã công bố",
      defended: "Đã bảo vệ ✓"
    }
  };

  const refreshIcons = () => {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  };

  const iconNameForTheme = (theme) => (theme === "dark" ? "sun" : "moon");

  const localized = (item, enKey, viKey) => (
    currentLanguage === "vi" ? item[viKey] || item[enKey] : item[enKey]
  );

  const renderNews = () => {
    if (!newsList) return;

    const expanded = newsToggle?.getAttribute("aria-expanded") === "true";
    newsList.innerHTML = "";

    siteData.news.forEach((item) => {
      const listItem = document.createElement("li");
      if (item.extra) {
        listItem.classList.add("news-extra");
        listItem.hidden = !expanded;
      }

      const time = document.createElement("time");
      time.dateTime = item.datetime;
      time.textContent = localized(item, "dateEn", "dateVi");

      const text = document.createElement("span");
      text.textContent = localized(item, "en", "vi");

      listItem.append(time, text);
      newsList.append(listItem);
    });

    newsExtras = Array.from(newsList.querySelectorAll(".news-extra"));
  };

  const attachDetailTriggers = (scope = document) => {
    scope.querySelectorAll("[data-detail-id]").forEach((trigger) => {
      if (trigger.dataset.detailBound === "true") return;
      trigger.dataset.detailBound = "true";

      trigger.addEventListener("click", (event) => {
        const detailId = event.currentTarget.dataset.detailId;
        if (detailId) {
          event.stopPropagation();
          openDetailModal(detailId);
        }
      });

      trigger.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        const detailId = event.currentTarget.dataset.detailId;
        if (detailId) {
          event.preventDefault();
          openDetailModal(detailId);
        }
      });
    });
  };

  const renderAwards = () => {
    if (!awardsTbody) return;

    awardsTbody.innerHTML = "";
    const sorted = [...siteData.awards].sort((a, b) => (
      b.sortDate.localeCompare(a.sortDate)
    ));

    sorted.forEach((item) => {
      const row = document.createElement("tr");
      row.className = "award-row";
      row.dataset.detailId = item.detailId;
      row.tabIndex = 0;
      row.setAttribute("aria-haspopup", "dialog");

      const year = document.createElement("td");
      year.textContent = item.year;

      const award = document.createElement("td");
      award.textContent = localized(item, "awardEn", "awardVi");

      const level = document.createElement("td");
      level.textContent = localized(item, "levelEn", "levelVi");

      const details = document.createElement("td");
      const button = document.createElement("button");
      button.className = "detail-link";
      button.type = "button";
      button.dataset.detailId = item.detailId;
      button.dataset.i18n = "details.see";
      button.textContent = translations[currentLanguage]["details.see"];
      details.append(button);

      row.append(year, award, level, details);
      awardsTbody.append(row);
    });

    attachDetailTriggers(awardsTbody);
  };

  const renderAuthors = (authors) => {
    const fragment = document.createDocumentFragment();

    authors.forEach((author, index) => {
      if (index > 0) {
        fragment.append(document.createTextNode(", "));
      }

      const markers = `${author.corresponding ? "*" : ""}${author.supervisor ? "†" : ""}`;
      const name = `${author.name}${markers}`;
      if (author.bold) {
        const strong = document.createElement("strong");
        strong.textContent = name;
        fragment.append(strong);
      } else {
        fragment.append(document.createTextNode(name));
      }
    });

    return fragment;
  };

  const t = (key) => translations[currentLanguage][key];

  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  const resultPanel = (data) => {
    const panel = element("div", "paper-results");
    const context = element("div", "result-context", localized(data, "contextEn", "contextVi"));
    const metrics = element("div", "metrics");
    metrics.setAttribute("aria-live", "polite");
    metrics.setAttribute("aria-atomic", "true");
    const labels = localized(data, "labelsEn", "labelsVi");
    const show = (index) => {
      metrics.replaceChildren(...data.rows[index].map((value, i) => {
        const cell = element("div");
        cell.append(element("strong", "", value), element("span", "", labels[i]));
        return cell;
      }));
    };
    if (data.options) {
      const label = element("label", "result-control", localized(data, "controlEn", "controlVi"));
      const select = element("select");
      data.options.forEach((option) => select.add(new Option(option)));
      select.selectedIndex = data.initial ?? 0;
      select.addEventListener("change", () => show(select.selectedIndex));
      label.append(select);
      panel.append(label);
    }
    show(data.initial ?? 0);
    panel.append(metrics, context);
    return panel;
  };

  const renderComparison = ({ comparison, imageSize }, poster) => {
    const { width, height, columns, samples } = comparison;
    const demo = element("div", "comparison");
    const controls = element("div", "compare-controls");
    const field = (key, options) => {
      const label = element("label", "", t(key));
      const select = element("select");
      options.forEach((text) => select.add(new Option(text)));
      label.append(select);
      controls.append(label);
      return select;
    };
    const sample = field("paper.sample", samples.map(([id]) => id));
    const reference = field("paper.compare", [t("paper.original"), t("paper.truth")]);
    const stage = element("div", "compare-stage");
    stage.style.aspectRatio = width + " / " + height;
    const left = element("canvas", "compare-left");
    const right = element("canvas");
    const slider = element("input");
    slider.type = "range";
    slider.value = "50";
    const line = element("span", "compare-line");
    const names = element("div", "compare-names");
    const updateSplit = () => stage.style.setProperty("--split", slider.value + "%");
    slider.addEventListener("input", updateSplit);
    stage.append(right, left, line, slider);
    demo.append(controls, stage, names, element("div", "compare-hint", t("paper.drag")));

    // Read the aligned panels directly from the same poster used by the viewer.
    const draw = () => {
      const label = reference.value + " / " + t("paper.prediction");
      names.replaceChildren(element("span", "", reference.value), element("span", "", t("paper.prediction")));
      slider.setAttribute("aria-label", t("paper.drag") + " — " + label);
      if (!poster.complete || !poster.naturalWidth) return;
      if (poster.naturalWidth !== imageSize[0] || poster.naturalHeight !== imageSize[1]) {
        demo.hidden = true;
        return;
      }
      const y = samples[sample.selectedIndex][1];
      [left, right].forEach((canvas, i) => {
        const x = columns[i === 1 ? 1 : reference.selectedIndex * 2];
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(poster, x, y, width, height, 0, 0, width, height);
      });
    };
    sample.addEventListener("change", draw);
    reference.addEventListener("change", draw);
    poster.onload = draw;
    poster.onerror = () => { demo.hidden = true; };
    draw();
    return demo;
  };

  // The paper list is rebuilt when the language changes.
  let disposeOrbit;
  const orbitState = { rate: "50", split: 50, time: 0, method: false, playing: null };
  // Retain at most two small clips across rate switches and language changes.
  const mobileOrbits = new Map();
  const mobileClip = (src) => {
    const cached = mobileOrbits.get(src);
    if (cached && !cached.error && cached.hasAttribute("src")) return cached;
    const clip = document.createElement("video");
    clip.muted = clip.loop = clip.playsInline = true;
    clip.preload = "auto";
    clip.src = src;
    mobileOrbits.set(src, clip);
    return clip;
  };

  const renderOrbit = (data, figure) => {
    const view = document.getElementById("orbit-template").content.firstElementChild.cloneNode(true);
    const find = (selector) => view.querySelector(selector);
    const demo = find(".orbit-demo");
    const player = find(".orbit-player");
    const stage = find(".orbit-stage");
    const canvas = find("canvas");
    const context = canvas.getContext("2d", { alpha: false });
    const slider = find("input");
    const play = find("[data-play]");
    const expand = find("[data-expand]");
    const status = find(".orbit-status");
    const originalLabel = find(".orbit-label");
    const variantLabel = find("[data-variant]");
    const state = orbitState;
    const lifetime = new AbortController();
    const { signal } = lifetime;
    view.append(figure);
    let video;
    let poster;
    let visible = false;
    let failed = false;
    let callback = null;
    const wantsPlay = () => state.playing ?? !(reduceMotion.matches || navigator.connection?.saveData);
    const canPlay = () => visible && !document.hidden && !state.method && wantsPlay() && !failed;
    const full = () => document.fullscreenElement === player || player.classList.contains("expanded");
    const mobile = matchMedia("(max-width: 820px), (pointer: coarse) and (max-height: 540px)").matches;
    const progress = element("div", "orbit-buffer");
    progress.hidden = true;
    progress.setAttribute("aria-hidden", "true");
    if (mobile) stage.append(progress);
    let nearby = false;
    let buffering = false;
    let startedAt = 0;
    let fastDownload = false;
    let waitTimer;
    let preloadTimer;
    let canvasLimit = Infinity;

    const showScores = () => {
      const original = data.baseline;
      const pruned = data.variants[state.rate];
      const name = "ADP " + state.rate + "%";
      variantLabel.textContent = name;
      slider.setAttribute("aria-label", t("orbit.slider") + " " + state.rate + "%");
      view.querySelectorAll("[data-rate]").forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.rate === state.rate));
      });
      const count = (n) => n.toLocaleString(currentLanguage);
      const percent = (100 * (1 - pruned.count / original.count)).toFixed(4) + "%";
      const values = [
        ["", "Original 3DGS", name],
        [t("orbit.count"), count(original.count), count(pruned.count)],
        [t("orbit.actual"), "0%", percent],
        ["PSNR (dB)", original.psnr.toFixed(4), pruned.psnr.toFixed(4)],
        ["SSIM", original.ssim.toFixed(4), pruned.ssim.toFixed(4)],
        ["LPIPS", original.lpips.toFixed(4), pruned.lpips.toFixed(4)]
      ];
      find(".orbit-values").replaceChildren(...values.map(([label, a, b]) => {
        const column = element("div");
        column.append(element("span", "", label), element("span", "", a), element("strong", "", b));
        return column;
      }));
    };

    // Each source frame contains two complete 16:9 views, baseline first.
    const draw = () => {
      const source = !failed && video?.readyState >= 2 && !(mobile && video.seeking) ? video : poster;
      if (!source) return;
      const width = (source.videoWidth || source.naturalWidth) / 2;
      const height = source.videoHeight || source.naturalHeight;
      if (!width || !height) return;
      const split = Math.round(width * state.split / 100);
      const target = Math.min(width, canvasLimit);
      if (canvas.width !== target) {
        canvas.width = target;
        canvas.height = Math.round(target * 9 / 16);
      }
      const divider = Math.round(split * target / width);
      if (divider) context.drawImage(source, 0, 0, split, height, 0, 0, divider, canvas.height);
      if (split < width) {
        context.drawImage(source, width + split, 0, width - split, height, divider, 0, target - divider, canvas.height);
      }
    };
    const updateSplit = () => {
      state.split = Number(slider.value);
      stage.style.setProperty("--split", slider.value + "%");
      const divider = stage.clientWidth * state.split / 100;
      if (mobile) canvasLimit = full() ? Infinity : Math.max(16, Math.ceil(stage.clientWidth * Math.min(devicePixelRatio, 2) / 16) * 16);
      originalLabel.style.visibility = divider < originalLabel.offsetWidth + 18 ? "hidden" : "";
      variantLabel.style.visibility = stage.clientWidth - divider < variantLabel.offsetWidth + 18 ? "hidden" : "";
      draw();
    };
    slider.value = state.split;
    slider.oninput = updateSplit;
    updateSplit();

    const stopDrawing = () => {
      if (callback === null) return;
      if (video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(callback);
      else cancelAnimationFrame(callback);
      callback = null;
    };
    const tick = () => {
      callback = null;
      draw();
      if (video.paused || !canPlay()) return;
      callback = video.requestVideoFrameCallback
        ? video.requestVideoFrameCallback(tick)
        : requestAnimationFrame(tick);
    };
    const release = () => {
      clearTimeout(waitTimer);
      clearTimeout(preloadTimer);
      progress.hidden = true;
      buffering = false;
      if (poster) poster.onload = poster.onerror = null;
      if (!video) return;
      stopDrawing();
      if (video.readyState >= 2 && !video.seeking) state.time = video.currentTime;
      video.onplaying = video.onloadedmetadata = video.onseeked = video.onerror = null;
      video.onloadeddata = video.onwaiting = video.onpause = null;
      video.onprogress = video.onsuspend = video.oncanplay = video.onstalled = null;
      video.pause();
      if (!mobile || video.error) {
        video.removeAttribute("src");
        video.load();
      }
      video = null;
    };

    const finishBuffering = () => {
      if (!buffering) return;
      buffering = false;
      progress.hidden = true;
      sync();
    };

    const warmAlternate = () => {
      const network = navigator.connection;
      if (fastDownload && state.rate === "50" && canPlay() && !reduceMotion.matches &&
          network?.effectiveType === "4g" && network.downlink >= 8 && !network.saveData) {
        fastDownload = false;
        mobileClip(data.prefix + "30-lite.mp4");
      }
    };

    // Native media buffering lets the browser keep byte ranges and decode directly.
    const checkBuffer = () => {
      if (!video || failed) return;
      const ranges = video.buffered;
      const duration = video.duration || 6;
      let end = 0;
      for (let i = 0; i < ranges.length; i++) {
        if (ranges.start(i) <= video.currentTime + 0.04 && ranges.end(i) >= video.currentTime) {
          end = ranges.end(i);
          break;
        }
      }
      const elapsed = (performance.now() - startedAt) / 1000;
      const complete = end >= duration - 0.05;
      const ahead = Math.max(0, end - video.currentTime);
      if (buffering) {
        // Start with 2.5 s on fast links. Leave a larger margin on slower ones.
        const remaining = duration - video.currentTime;
        const speed = ahead / Math.max(elapsed, 0.01);
        const goal = Math.max(2.5, remaining * (1 - speed) + 1.5);
        progress.style.setProperty("--buffer", Math.min(1, ahead / Math.min(duration, goal)));
        if (!complete && ahead < goal) return;
        finishBuffering();
      }
      if (complete && ranges.length === 1 && ranges.start(0) === 0 && elapsed > 0.1 && elapsed < 2.5) {
        fastDownload = true;
        warmAlternate();
      }
    };

    const load = () => {
      const path = data.prefix + state.rate;
      if (!poster) {
        poster = new Image();
        poster.onload = draw;
        poster.onerror = () => {
          if (!video || failed) status.textContent = t("orbit.missing");
        };
        poster.src = path + (mobile ? "-lite.webp" : "-poster.webp");
      }
      // A paused comparison still needs the matching frame after a rate change.
      // A first visit with reduced motion or data saving only needs the poster.
      const warm = mobile && nearby && wantsPlay() && !navigator.connection?.saveData && !reduceMotion.matches;
      if (video || failed || (!canPlay() && !warm && !state.time)) return;
      const clip = mobile ? mobileClip(path + "-lite.mp4") : document.createElement("video");
      video = clip;
      if (!mobile) {
        clip.muted = clip.loop = clip.playsInline = true;
        clip.preload = "auto";
      }
      clip.onloadedmetadata = () => {
        if (state.time > 0) clip.currentTime = state.time % clip.duration;
      };
      clip.onloadeddata = clip.onseeked = () => {
        if (!clip.seeking) {
          clearTimeout(preloadTimer);
          status.textContent = "";
          draw();
          if (mobile) checkBuffer();
        }
      };
      clip.onwaiting = () => {
        if (!mobile) status.textContent = t("orbit.loading");
        else {
          clearTimeout(waitTimer);
          waitTimer = setTimeout(() => {
            if (!canPlay() || clip.paused || clip.readyState >= 3) return;
            progress.classList.add("waiting");
            progress.hidden = false;
          }, 350);
        }
      };
      clip.onplaying = () => {
        clearTimeout(waitTimer);
        progress.hidden = true;
        if (mobile) warmAlternate();
        status.textContent = "";
        stopDrawing();
        tick();
      };
      clip.onpause = () => {
        stopDrawing();
        draw();
      };
      clip.onerror = () => {
        failed = true;
        clearTimeout(preloadTimer);
        progress.hidden = true;
        stopDrawing();
        draw();
        status.textContent = t(poster.complete && !poster.naturalWidth ? "orbit.missing" : "orbit.error");
        play.textContent = t("orbit.play");
      };
      if (!mobile) {
        clip.src = path + (navigator.connection?.saveData ? "-mobile.mp4" : ".mp4");
        return;
      }
      buffering = true;
      fastDownload = false;
      progress.classList.remove("waiting");
      startedAt = performance.now();
      clip.onprogress = clip.oncanplay = checkBuffer;
      // Some mobile browsers cap preloading until play() is called.
      clip.onsuspend = clip.onstalled = finishBuffering;
      preloadTimer = setTimeout(() => {
        if (clip.readyState < 2) finishBuffering();
      }, 3000);
      if (clip.readyState >= 1) {
        clip.currentTime = state.time % clip.duration;
        draw();
      }
      checkBuffer();
    };

    const sync = () => {
      if ((visible || nearby) && !state.method && !document.hidden) load();
      play.textContent = t(wantsPlay() && !failed ? "orbit.pause" : "orbit.play");
      if (!canPlay()) {
        video?.pause();
        stopDrawing();
        progress.hidden = true;
        if (!failed) status.textContent = !mobile && video && video.readyState < 2 ? t("orbit.loading") : "";
        return;
      }
      if (buffering) {
        progress.hidden = false;
        return;
      }
      if (!video.paused) return;
      const current = video;
      if (!mobile && current.readyState < 2) status.textContent = t("orbit.loading");
      current.play().catch((error) => {
        if (current !== video || failed || error.name === "AbortError") return;
        state.playing = false;
        play.textContent = t("orbit.play");
        status.textContent = "";
      });
    };
    const setMethod = (method) => {
      state.method = method;
      demo.hidden = method;
      figure.hidden = !method;
      find("[data-demo]").setAttribute("aria-pressed", String(!method));
      find("[data-method]").setAttribute("aria-pressed", String(method));
      sync();
    };
    find("[data-method]").onclick = () => setMethod(true);
    find("[data-demo]").onclick = () => setMethod(false);
    view.querySelectorAll("[data-rate]").forEach((button) => {
      button.onclick = () => {
        if (button.dataset.rate === state.rate) return;
        release();
        state.rate = button.dataset.rate;
        failed = false;
        poster = null;
        context.clearRect(0, 0, canvas.width, canvas.height);
        showScores();
        sync();
      };
    });
    play.onclick = () => {
      state.playing = failed || !wantsPlay();
      if (failed) {
        release();
        failed = false;
      }
      sync();
    };
    find("[data-restart]").onclick = () => {
      state.time = 0;
      if (video) video.currentTime = 0;
      if (failed) play.click();
      else {
        state.playing = true;
        sync();
      }
    };
    const labelFull = () => { expand.textContent = t(full() ? "orbit.exit" : "orbit.full"); };
    const toggleExpanded = () => {
      document.body.classList.toggle("orbit-open", player.classList.toggle("expanded"));
      labelFull();
    };
    expand.onclick = async () => {
      if (document.fullscreenElement === player) await document.exitFullscreen();
      else if (!full() && document.fullscreenEnabled) {
        try { await player.requestFullscreen(); }
        catch { toggleExpanded(); }
      } else toggleExpanded();
    };
    document.addEventListener("fullscreenchange", labelFull, { signal });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && player.classList.contains("expanded")) toggleExpanded();
    }, { signal });
    document.addEventListener("visibilitychange", sync, { signal });
    reduceMotion.addEventListener("change", sync, { signal });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(stage);
    const preloader = mobile && new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      if (nearby) sync();
    }, { rootMargin: "1000px 0px" });
    if (preloader) preloader.observe(stage);
    const resize = new ResizeObserver(updateSplit);
    resize.observe(stage);
    labelFull();
    showScores();
    setMethod(state.method);
    disposeOrbit = () => {
      observer.disconnect();
      if (preloader) preloader.disconnect();
      resize.disconnect();
      lifetime.abort();
      if (player.classList.contains("expanded")) toggleExpanded();
      release();
      poster = null;
    };
    return view;
  };

  const paperLink = (item, label) => {
    const a = element("a", "", label);
    a.href = "#research-" + item.slug;
    return a;
  };

  const renderHighlights = () => {
    const featured = siteData.papers.find(item => item.slug === siteData.featuredResearch) || siteData.papers[0];
    const spot = document.getElementById("featured");
    const nav = document.querySelector(".research-index");
    nav.setAttribute("aria-label", t("jump"));
    nav.replaceChildren(...siteData.papers.map(item => paperLink(item, item.short)));
    const timeline = element("details", "milestones");
    timeline.append(element("summary", "", t("timeline")));
    const events = element("ol");
    const index = document.getElementById("research-data") || element("script");
    index.type = "application/ld+json";
    index.id = "research-data";
    index.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: t("research.heading"),
      itemListElement: siteData.papers.map((paper, i) => ({
        "@type": "ListItem", position: i + 1,
        item: {
          "@type": "ScholarlyArticle", name: paper.titleEn,
          url: "https://nhatphat.cv/#research-" + paper.slug,
          author: paper.authors.map(({name}) => ({ "@type": "Person", name }))
        }
      }))
    });
    if (!index.isConnected) document.head.append(index);
    for (const item of [...siteData.papers].reverse()) {
      const {date, en, vi} = item.milestone;
      const when = currentLanguage === "vi" ? date.replace("Dec ", "12/").replace("Jul ", "07/") : date;
      const row = element("li");
      row.append(element("strong", "", when), paperLink(item, currentLanguage === "vi" ? vi : en));
      events.append(row);
    }
    timeline.append(events);
    document.querySelector("#research .milestones")?.remove();
    nav.before(timeline);
    spot.hidden = !featured;
    if (!featured) return;
    const title = localized(featured, "titleEn", "titleVi");
    const image = new Image();
    image.loading = "lazy";
    image.src = featured.preview || featured.image;
    image.alt = featured.preview ? t("bicycle") : featured.imageAlt;
    const preview = paperLink(featured);
    preview.setAttribute("aria-label", t("explore") + " · " + title);
    preview.className = "spotlight-image";
    preview.append(image);
    if (featured.orbit) preview.append(element("span", "", "Bicycle   /   ADP 50%"));
    const copy = element("div", "spotlight-copy");
    const heading = element("h2", "", title);
    heading.id = "featured-title";
    const links = element("div", "spotlight-links");
    const all = element("a", "", t("all.research"));
    all.href = "#research";
    links.append(paperLink(featured, t("explore")), all);
    copy.append(element("p", "section-kicker", t("orbit.featured") + "  /  " + featured.venueShort),
      heading, element("p", "", localized(featured, "summaryEn", "summaryVi") || featured.milestone[currentLanguage]), links);
    spot.replaceChildren(preview, copy);
  };

  const highlightPaper = () => {
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.classList.contains("paper")) return;
    if (motionAllowed()) target.animate([
      {outline: "3px solid transparent"}, {outline: "3px solid var(--color-primary)", offset: .48},
      {outline: "3px solid transparent"}
    ], {duration: 1550, delay: 420});
  };
  window.addEventListener("hashchange", highlightPaper);

  const renderPapers = () => {
    if (!paperList) return;

    disposeOrbit?.();
    paperList.innerHTML = "";

    siteData.papers.forEach((item) => {
      const article = document.createElement("article");
      article.className = "paper reveal";
      article.id = "research-" + item.slug;
      article.tabIndex = -1;
      const title = localized(item, "titleEn", "titleVi");
      const media = element("div", "paper-media");
      const thumb = element("button", "paper-thumb");
      thumb.type = "button";
      thumb.setAttribute("aria-label", t("paper.figure") + " — " + title);
      thumb.setAttribute("aria-haspopup", "dialog");
      thumb.addEventListener("click", () => openPaperFigure(item, thumb));

      const image = document.createElement("img");
      image.src = item.image;
      image.alt = item.imageAlt;
      [image.width, image.height] = item.imageSize ?? [320, 240];
      image.loading = "lazy";
      thumb.append(image, element("span", "figure-label", t("paper.figure")));
      media.append(thumb);
      if (item.comparison) {
        thumb.classList.add("poster-thumb");
        media.prepend(renderComparison(item, image));
      }

      const content = document.createElement("div");
      content.className = "paper-content";

      const heading = document.createElement("h3");
      const titleLink = document.createElement("a");
      titleLink.href = item.links.pdf || item.links.code;
      titleLink.target = "_blank";
      titleLink.rel = "noopener";
      titleLink.textContent = title;
      heading.append(titleLink);

      const authors = document.createElement("p");
      authors.className = "authors";
      authors.append(renderAuthors(item.authors));

      const venue = document.createElement("p");
      venue.className = "venue";
      let venueText;
      if (item.venueUrl) {
        venueText = document.createElement("a");
        venueText.href = item.venueUrl;
        venueText.target = "_blank";
        venueText.rel = "noopener";
      } else {
        venueText = document.createElement("span");
      }
      venueText.textContent = localized(item, "venueEn", "venueVi");
      venue.append(venueText);

      const badges = element("div", "paper-badges");
      if (item.hasBadge && item.badgeKey) {
        const badge = document.createElement("span");
        badge.className = "badge";
        badge.dataset.i18n = item.badgeKey;
        badge.textContent = translations[currentLanguage][item.badgeKey];
        badges.append(badge);
      }

      const statusBadge = document.createElement("span");
      statusBadge.className = `paper-status paper-status--${item.status}`;
      statusBadge.textContent = STATUS_LABELS[currentLanguage][item.status];

      if (item.slug === "ct") badges.prepend(element("span", "badge", item.short));
      badges.append(statusBadge);
      const description = element("p", "paper-summary", item.summaryEn
        ? localized(item, "summaryEn", "summaryVi")
        : localized(item, "descEn", "descVi"));

      const links = document.createElement("div");
      links.className = "inline-links";

      if (item.links.pdf) {
        const pdf = document.createElement("a");
        pdf.href = item.links.pdf;
        pdf.target = "_blank";
        pdf.rel = "noopener";
        pdf.textContent = "PDF";
        links.append(pdf);
      }

      if (item.links.code) {
        const code = document.createElement("a");
        code.href = item.links.code;
        code.target = "_blank";
        code.rel = "noopener";
        code.dataset.i18n = "link.code";
        code.textContent = translations[currentLanguage]["link.code"];
        links.append(code);
      }

      if (item.presentationDetailId) {
        const presBtn = document.createElement("button");
        presBtn.type = "button";
        presBtn.className = "paper-link-btn";
        presBtn.dataset.detailId = item.presentationDetailId;
        presBtn.dataset.i18n = "link.presentation";
        presBtn.innerHTML = `<i data-lucide="presentation" aria-hidden="true"></i><span>${translations[currentLanguage]["link.presentation"]}</span>`;
        links.append(presBtn);
      }

      if (item.slug === siteData.featuredResearch) {
        article.classList.add("paper-featured");
        badges.prepend(element("span", "featured-label", t("orbit.featured")));
      }
      content.append(badges, heading, authors, venue);

      if (item.detailId) {
        const awardContainer = document.createElement("p");
        awardContainer.className = "paper-award-container";

        const awardButton = document.createElement("button");
        awardButton.type = "button";
        awardButton.className = "paper-award-btn";
        awardButton.dataset.detailId = item.detailId;
        awardButton.innerHTML = `<i data-lucide="trophy" aria-hidden="true"></i> <span>${localized(item, "awardBadgeEn", "awardBadgeVi")}</span>`;

        awardContainer.append(awardButton);
        content.append(awardContainer);
      }

      if (!item.comparison) {
        article.classList.add("paper-wide");
        content.append(item.orbit ? renderOrbit(item.orbit, media) : media);
      }
      if (item.orbit) {
        const aggregate = element("details", "paper-abstract aggregate");
        aggregate.append(element("summary", "", t("orbit.all")), resultPanel(item.results));
        content.append(aggregate);
      } else if (item.results) content.append(resultPanel(item.results));
      if (item.slug === "ct" && window.createCTViewer) content.append(window.createCTViewer(currentLanguage));
      content.append(description);
      if (item.roleEn || item.authors[0]?.bold) {
        const role = element("p", "paper-role");
        role.append(element("strong", "", t("role") + " · "), localized(item, "roleEn", "roleVi") || t("author"));
        content.append(role);
      }
      content.append(links);
      if (item.summaryEn) {
        const abstract = element("details", "paper-abstract");
        const summary = element("summary", "", t("paper.abstract"));
        abstract.append(summary, element("p", "", localized(item, "descEn", "descVi")));
        abstract.addEventListener("toggle", () => {
          summary.textContent = t(abstract.open ? "paper.collapse" : "paper.abstract");
        });
        content.append(abstract);
      }
      if (item.comparison) article.append(media);
      article.append(content);
      paperList.append(article);
    });

    attachDetailTriggers(paperList);
    refreshIcons();
  };

  const renderProjects = () => {
    if (!projectGrid) return;

    const sortedProjects = [...siteData.projects].sort((a, b) => b.year.localeCompare(a.year));

    if (projectGrid.children.length > 0) {
      Array.from(projectGrid.children).forEach((article) => {
        const item = sortedProjects[Number(article.dataset.projectIndex)];
        if (!item) return;

        const status = article.querySelector(".status");
        if (status) {
          status.textContent = translations[currentLanguage][`status.${item.status}`];
        }

        const title = article.querySelector("h3");
        if (title) {
          title.textContent = localized(item, "titleEn", "titleVi");
        }

        const description = article.querySelector(".project-body p:nth-of-type(2)");
        if (description) {
          description.innerHTML = localized(item, "descEn", "descVi");
        }
      });
      return;
    }

    sortedProjects.forEach((item, index) => {
      const article = document.createElement("article");
      article.className = "project-card reveal";
      article.dataset.projectIndex = String(index);

      const image = document.createElement("img");
      image.src = item.image;
      image.alt = item.imageAlt;
      image.width = 320;
      image.height = 240;
      image.loading = "lazy";

      const body = document.createElement("div");
      body.className = "project-body";

      const meta = document.createElement("p");
      meta.className = "project-meta";
      meta.append(document.createTextNode(`${item.year} `));
      const status = document.createElement("span");
      status.className = `status ${item.status}`;
      status.dataset.i18n = `status.${item.status}`;
      status.textContent = translations[currentLanguage][`status.${item.status}`];
      meta.append(status);

      const title = document.createElement("h3");
      if (item.titleI18n) {
        title.dataset.i18n = item.titleI18n;
      }
      title.textContent = localized(item, "titleEn", "titleVi");

      const description = document.createElement("p");
      if (item.descI18n) {
        description.dataset.i18n = item.descI18n;
      }
      description.innerHTML = localized(item, "descEn", "descVi");

      const tags = document.createElement("div");
      tags.className = "tag-list compact";
      item.tags.forEach((tag) => {
        const tagElement = document.createElement("span");
        tagElement.textContent = tag;
        tags.append(tagElement);
      });

      const link = document.createElement("a");
      link.className = "project-link";
      link.href = item.github;
      link.target = "_blank";
      link.rel = "noopener";
      link.innerHTML = '<i data-lucide="github" aria-hidden="true"></i><span data-i18n="hero.link.github">GitHub</span>';

      body.append(meta, title);

      if (item.detailId) {
        const awardContainer = document.createElement("p");
        awardContainer.className = "paper-award-container";

        const awardButton = document.createElement("button");
        awardButton.type = "button";
        awardButton.className = "paper-award-btn";
        awardButton.dataset.detailId = item.detailId;
        awardButton.innerHTML = `<i data-lucide="trophy" aria-hidden="true"></i> <span>${localized(item, "awardBadgeEn", "awardBadgeVi")}</span>`;

        awardContainer.append(awardButton);
        body.append(awardContainer);
      }

      body.append(description, tags, link);
      article.append(image, body);
      projectGrid.append(article);
    });

    attachDetailTriggers(projectGrid);
    refreshIcons();
  };

  const renderExperiences = (language = currentLanguage) => {
    if (!experienceList || !Array.isArray(siteData.experiences)) return;

    experienceList.innerHTML = "";

    siteData.experiences.forEach((experience) => {
      const copy = experience[language] || experience.en;
      if (!copy) return;

      const article = document.createElement("article");
      article.className = "experience-card detail-card";
      if (experience.featured) article.classList.add("experience-card--featured");
      if (experience.compact) article.classList.add("experience-card--compact");

      if (experience.coverImage) {
        const cover = document.createElement("div");
        cover.className = "experience-cover";
        const coverImage = document.createElement("img");
        coverImage.src = experience.coverImage;
        coverImage.alt = "";
        coverImage.loading = "lazy";
        cover.append(coverImage);
        article.append(cover);
      }

      const body = document.createElement("div");
      body.className = "experience-card__body";
      const header = document.createElement("div");
      header.className = "experience-card__header";

      if (experience.logo) {
        const logo = document.createElement("div");
        logo.className = "experience-logo";
        const logoImage = document.createElement("img");
        logoImage.src = experience.logo;
        logoImage.alt = "";
        logoImage.loading = "lazy";
        logoImage.addEventListener("error", () => logo.remove(), { once: true });
        logo.append(logoImage);
        header.append(logo);
      }

      const meta = document.createElement("div");
      meta.className = "experience-card__meta";
      const type = document.createElement("p");
      type.className = "experience-type";
      type.textContent = copy.type;
      if (copy.status) type.append(element("span", "experience-status", copy.status));
      const title = document.createElement("h3");
      title.textContent = copy.title;
      const organization = document.createElement("p");
      organization.className = "experience-org";
      organization.textContent = copy.org;
      meta.append(type, title, organization);
      if (copy.lab) meta.append(element("p", "experience-lab", copy.lab));
      const period = [copy.period, copy.location].filter(Boolean).join(" · ");
      if (copy.lab) meta.append(element("p", "experience-period", period));
      else organization.append(` · ${period}`);
      header.append(meta);

      const description = document.createElement("p");
      description.className = "experience-desc";
      description.textContent = copy.desc;

      const tags = document.createElement("div");
      tags.className = "tag-list compact";
      (copy.tags || experience.tags || []).forEach((tag) => {
        const tagElement = document.createElement("span");
        tagElement.textContent = tag;
        tags.append(tagElement);
      });

      const details = document.createElement("button");
      details.className = "detail-link";
      details.type = "button";
      details.dataset.detailId = experience.detailId;
      details.setAttribute("aria-haspopup", "dialog");
      details.setAttribute("aria-label", `${translations[language]["details.see"]} — ${copy.title}`);
      details.dataset.i18n = "details.see";
      details.textContent = translations[language]["details.see"];

      const actions = element("div", "experience-actions");
      actions.append(details);
      const link = detailContent[experience.detailId]?.link;
      if (link && copy.linkLabel) {
        const lab = element("a", "experience-lab-link", copy.linkLabel);
        lab.href = link;
        lab.target = "_blank";
        lab.rel = "noopener";
        actions.append(lab);
      }
      body.append(header);
      if (!experience.compact) body.append(description, tags);
      body.append(actions);
      article.append(body);
      experienceList.append(article);
    });

    attachDetailTriggers(experienceList);
  };

  const renderGallery = () => {
    if (!galleryTrack) return;

    galleryTrack.innerHTML = "";

    galleryItems.forEach((item, index) => {
      const slide = document.createElement("button");
      slide.className = "cert-carousel__slide reveal";
      slide.type = "button";
      slide.dataset.galleryIndex = String(index);

      const image = document.createElement("img");
      image.src = item.src;
      image.alt = item.alt;
      image.width = 400;
      image.height = 280;
      image.loading = "lazy";

      const caption = document.createElement("span");
      caption.textContent = localized(item, "captionEn", "captionVi");

      slide.append(image, caption);
      galleryTrack.append(slide);
    });

    initCertCarousel();
  };

  const initStats = () => {
    const stats = document.querySelector("[data-stats]");
    const counts = {
      published: siteData.papers.filter((p) => p.status === "published").length,
      accepted: siteData.papers.filter((p) => p.status === "accepted").length,
      preprint: siteData.papers.filter((p) => p.status === "preprint").length,
      projects: siteData.projects.length,
      awards: siteData.awards.length
    };
    const counters = [];
    Object.entries(counts).forEach(([key, total]) => {
      if (!total) return;
      const link = element("a");
      link.href = ["projects", "awards"].includes(key) ? "#" + key : "#research";
      const count = element("strong", "", total);
      const label = element("span");
      label.dataset.i18n = key === "preprint" && total === 1 ? "stats.singlePreprint" : "stats." + key;
      link.append(count, label);
      stats.append(link);
      counters.push({ count, total });
    });
    if (reduceMotion.matches || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const progress = reduceMotion.matches ? 1 : Math.min(1, Math.max(0, now - start) / 800);
        counters.forEach(({ count, total }) => {
          count.textContent = Math.round(total * (1 - (1 - progress) ** 3));
        });
        if (progress < 1) requestAnimationFrame(tick);
      };
      tick(start);
    });
    observer.observe(stats);
  };

  const applyLanguage = (language) => {
    localStorage.setItem("lang", language);
    currentLanguage = language;
    root.setAttribute("lang", language);
    labelThemeToggle();
    navToggle.setAttribute("aria-label", language === "vi"
      ? (navMenu.classList.contains("open") ? "Đóng điều hướng" : "Mở điều hướng")
      : (navMenu.classList.contains("open") ? "Close navigation menu" : "Open navigation menu"));

    renderNews();
    renderAwards();
    renderHighlights();
    renderPapers();
    updatePortraitAccessibility();
    document.querySelector(".back-top").setAttribute("aria-label", language === "vi" ? "Về đầu trang" : "Back to top");
    const stamp = document.querySelector(".footer-updated time");
    stamp.textContent = new Intl.DateTimeFormat(language === "vi" ? "vi-VN" : "en-GB", {dateStyle:"medium",timeZone:"UTC"}).format(new Date(stamp.dateTime));
    renderProjects();
    renderExperiences(language);
    renderGallery();
    setupRevealObserver();
    scheduleActiveSectionUpdate();

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.dataset.i18n;
      const value = translations[language]?.[key];
      if (value) {
        element.textContent = value;
      }
    });

    if (languageToggle) {
      const nextLanguage = language === "en" ? "vi" : "en";
      languageToggle.textContent = nextLanguage.toUpperCase();
      languageToggle.setAttribute(
        "aria-label",
        language === "en" ? "Switch to Vietnamese" : "Chuyển sang tiếng Anh"
      );
    }

    if (newsToggle) {
      const expanded = newsToggle.getAttribute("aria-expanded") === "true";
      newsToggle.textContent = expanded
        ? translations[language]["news.collapse"]
        : translations[language]["news.see_all"];
    }

    if (activeDetailId) {
      renderDetailModal(activeDetailId);
    }

    lightbox.querySelector(".lightbox__close").setAttribute("aria-label", t("paper.close"));
    if (!lightbox.hidden && !lightbox.classList.contains("paper-viewer")) {
      renderLightbox(activeGalleryIndex);
    }
  };

  const getFocusableElements = (container) => Array.from(container.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )).filter((element) => element.getClientRects().length > 0);

  const renderDetailModal = (detailId) => {
    const item = detailContent[detailId];
    if (!item || !detailModal) return;

    const copy = item[currentLanguage] || item.en;
    detailModal.querySelector("[data-modal-title]").textContent = copy.title;
    detailModal.querySelector("[data-modal-org]").textContent = copy.organization;
    detailModal.querySelector("[data-modal-date]").textContent = copy.date;
    detailModal.querySelector("[data-modal-description]").innerHTML = copy.description;

    const gallery = detailModal.querySelector("[data-modal-gallery]");
    gallery.innerHTML = "";
    gallery.classList.toggle("detail-gallery--five", item.images.length === 5);
    item.images.forEach((src, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "modal-gallery__zoom-btn";
      const photo = galleryItems.find(entry => entry.src === src);
      const label = currentLanguage === "vi" ? "Phóng to ảnh" : "Zoom image";
      const caption = photo && localized(photo, "captionEn", "captionVi");
      btn.setAttribute("aria-label", `${label} ${index + 1} — ${caption || copy.title}`);

      const img = document.createElement("img");
      img.src = src;
      img.alt = "";
      img.width = 400;
      img.height = 300;
      img.loading = "lazy";

      btn.appendChild(img);
      btn.addEventListener("click", () => {
        // Find index in galleryItems; if not found, open a one-off lightbox
        const galleryIndex = galleryItems.findIndex((g) => g.src === src);
        if (galleryIndex !== -1) {
          openLightbox(galleryIndex);
        } else {
          // Temporarily inject into galleryItems for lightbox display
          const tempItem = { src, alt: copy.title, captionEn: copy.title, captionVi: copy.title };
          const tempIndex = galleryItems.length;
          galleryItems.push(tempItem);
          openLightbox(tempIndex);
          // Clean up after lightbox closes — attach one-time listener
          const cleanup = () => {
            galleryItems.splice(tempIndex, 1);
          };
          lightbox?.addEventListener("lightbox:closed", cleanup, { once: true });
        }
      });

      gallery.appendChild(btn);
    });

    const tags = detailModal.querySelector("[data-modal-tags]");
    tags.innerHTML = "";
    (copy.tags || item.tags).forEach((tag) => {
      const span = document.createElement("span");
      span.textContent = tag;
      tags.appendChild(span);
    });

    const external = detailModal.querySelector("[data-modal-link]");
    if (item.link) {
      external.href = item.link;
      external.hidden = false;
    } else {
      external.hidden = true;
    }
  };

  const openDetailModal = (detailId) => {
    if (!detailModal || !detailContent[detailId]) return;
    previousFocus = document.activeElement;
    activeDetailId = detailId;
    renderDetailModal(detailId);
    detailModal.hidden = false;
    document.body.classList.add("modal-open");
    window.setTimeout(() => detailPanel?.focus(), 0);
  };

  const closeDetailModal = () => {
    if (!detailModal || detailModal.hidden) return;
    detailModal.hidden = true;
    activeDetailId = null;
    document.body.classList.remove("modal-open");
    previousFocus?.focus?.();
  };

  const zoom = lightbox.querySelector("[data-zoom]");
  const viewport = lightbox.querySelector(".lightbox__viewport");
  const viewerImage = lightbox.querySelector("[data-lightbox-image]");
  let viewerTrigger = null;

  const setZoom = (enabled) => {
    viewport.classList.toggle("zoomed", enabled);
    zoom.textContent = t(enabled ? "paper.fit" : "paper.zoom");
    zoom.setAttribute("aria-pressed", String(enabled));
    if (enabled) {
      viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
      viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
    }
  };

  const toggleZoom = () => setZoom(!viewport.classList.contains("zoomed"));
  zoom.addEventListener("click", toggleZoom);
  viewerImage.addEventListener("click", () => {
    if (lightbox.classList.contains("paper-viewer")) toggleZoom();
  });

  const openPaperFigure = (item, trigger) => {
    viewerTrigger = trigger;
    const box = trigger.getBoundingClientRect();
    lightbox.style.setProperty("--origin-x", (box.left + box.width / 2 - innerWidth / 2) + "px");
    lightbox.style.setProperty("--origin-y", (box.top + box.height / 2 - innerHeight / 2) + "px");
    viewerImage.src = item.image;
    viewerImage.alt = item.imageAlt;
    lightbox.querySelector("[data-lightbox-caption]").textContent = localized(item, "titleEn", "titleVi");
    lightbox.classList.add("paper-viewer");
    zoom.hidden = false;
    setZoom(false);
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    zoom.focus({ preventScroll: true });
  };

  const renderLightbox = (index) => {
    const item = galleryItems[index];
    if (!item || !lightbox) return;

    const image = lightbox.querySelector("[data-lightbox-image]");
    const caption = lightbox.querySelector("[data-lightbox-caption]");
    const captionText = localized(item, "captionEn", "captionVi");

    image.src = item.src;
    image.alt = item.alt;
    caption.textContent = captionText;
  };

  const openLightbox = (index) => {
    if (!lightbox || !galleryItems[index]) return;
    viewerTrigger = document.activeElement;
    activeGalleryIndex = index;
    renderLightbox(index);
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    window.setTimeout(() => lightboxFigure?.focus(), 0);
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lightbox.classList.remove("paper-viewer");
    zoom.hidden = true;
    setZoom(false);
    lightbox.dispatchEvent(new Event("lightbox:closed"));
    document.body.classList.remove("lightbox-open");
    viewerTrigger?.focus({ preventScroll: true });
  };

  const moveLightbox = (direction) => {
    if (lightbox.classList.contains("paper-viewer")) return;
    const detail = detailContent[activeDetailId];
    if (detail?.loopGallery && detail.images.length) {
      const images = detail.images;
      const current = images.indexOf(galleryItems[activeGalleryIndex].src);
      const src = images[(current + direction + images.length) % images.length];
      activeGalleryIndex = galleryItems.findIndex(item => item.src === src);
      renderLightbox(activeGalleryIndex);
      return;
    }
    const nextIndex = (activeGalleryIndex + direction + galleryItems.length) % galleryItems.length;
    activeGalleryIndex = nextIndex;
    renderLightbox(nextIndex);
  };

  const initCertCarousel = () => {
    const carousel = document.querySelector("[data-cert-carousel]");
    if (!carousel) return;

    const track = carousel.querySelector("[data-carousel-track]");
    const slides = Array.from(carousel.querySelectorAll(".cert-carousel__slide"));
    const prevButton = carousel.querySelector("[data-carousel-prev]");
    const nextButton = carousel.querySelector("[data-carousel-next]");
    const dotsWrap = carousel.querySelector("[data-carousel-dots]");
    if (!track || !slides.length || !dotsWrap) return;

    let activeIndex = 0;
    let scrollFrame = null;

    const setActiveDot = (index) => {
      activeIndex = Math.max(0, Math.min(index, slides.length - 1));
      dotsWrap.querySelectorAll("button").forEach((dot, dotIndex) => {
        dot.classList.toggle("active", dotIndex === activeIndex);
        dot.setAttribute("aria-selected", String(dotIndex === activeIndex));
      });
    };

    const getNearestSlideIndex = () => slides.reduce((nearest, slide, index) => {
      const distance = Math.abs(slide.offsetLeft - track.scrollLeft);
      return distance < nearest.distance ? { index, distance } : nearest;
    }, { index: 0, distance: Number.POSITIVE_INFINITY }).index;

    const scrollToSlide = (index) => {
      const nextIndex = (index + slides.length) % slides.length;
      const behavior = reduceMotion.matches ? "auto" : "smooth";
      track.scrollTo({ left: slides[nextIndex].offsetLeft, behavior });
      setActiveDot(nextIndex);
    };

    dotsWrap.innerHTML = slides.map((_, index) => (
      `<button class="dot${index === 0 ? " active" : ""}" type="button" aria-label="Go to slide ${index + 1}" aria-selected="${index === 0 ? "true" : "false"}"></button>`
    )).join("");

    slides.forEach((slide) => {
      slide.addEventListener("click", () => {
        openLightbox(Number(slide.dataset.galleryIndex));
      });
    });

    dotsWrap.querySelectorAll("button").forEach((dot, index) => {
      dot.addEventListener("click", () => scrollToSlide(index));
    });

    if (prevButton) {
      prevButton.onclick = () => scrollToSlide(activeIndex - 1);
    }

    if (nextButton) {
      nextButton.onclick = () => scrollToSlide(activeIndex + 1);
    }

    track.onscroll = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = null;
        setActiveDot(getNearestSlideIndex());
      });
    };

    if (track._carouselTouchHandlers) {
      track.removeEventListener("touchstart", track._carouselTouchHandlers.start);
      track.removeEventListener("touchend", track._carouselTouchHandlers.end);
    }

    let touchStartX = 0;
    let touchStartY = 0;
    const handleTouchStart = (event) => {
      const touch = event.touches[0];
      if (!touch) return;
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    };
    const handleTouchEnd = (event) => {
      const touch = event.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;

      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        scrollToSlide(dx < 0 ? activeIndex + 1 : activeIndex - 1);
      }
    };

    track.addEventListener("touchstart", handleTouchStart, { passive: true });
    track.addEventListener("touchend", handleTouchEnd, { passive: true });
    track._carouselTouchHandlers = { start: handleTouchStart, end: handleTouchEnd };

    setActiveDot(0);
  };

  const trapFocus = (event, container) => {
    if (event.key !== "Tab" || !container) return;

    const focusable = getFocusableElements(container);
    if (!focusable.length) {
      event.preventDefault();
      container.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const portrait = document.querySelector(".hero-portrait");
  const portraitArt = portrait.querySelector(".avatar-art");
  const motes = portraitArt.querySelector(".avatar-motes");

  // Place the lights outside the portrait, in the same coordinate system as the rings.
  for (let i = 0; i < 32; i++) {
    const angle = i * 2.4;
    const radius = 156 + i * 59 % 63;
    const mote = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    mote.setAttribute("cx", 260 + Math.round(Math.cos(angle) * radius));
    mote.setAttribute("cy", 230 + Math.round(Math.sin(angle) * radius * .95));
    mote.setAttribute("r", 1 + i % 3 * .5);
    mote.style.setProperty("--drift", i % 2 ? "12px" : "-12px");
    mote.style.setProperty("--life", (2.4 + i % 5 * .6) + "s");
    mote.style.setProperty("--delay", -i % 9 * .51 + "s");
    motes.append(mote);
  }

  portrait.addEventListener("pointermove", (event) => {
    if (!motionAllowed() || event.pointerType !== "mouse") return;
    const box = portrait.getBoundingClientRect();
    portraitArt.style.setProperty("--offset-x", ((event.clientX - box.left) / box.width - .5) * 5 + "px");
    portraitArt.style.setProperty("--offset-y", ((event.clientY - box.top) / box.height - .5) * 5 + "px");
  });

  const videos = document.querySelectorAll(".hero-video-bg video");
  const mobileScene = matchMedia("(max-aspect-ratio: 3/4) and (max-width: 820px)");
  let heroVisible = false;
  const motionAllowed = () => !reduceMotion.matches;
  const updatePortraitAccessibility = () => {
    portrait.setAttribute("aria-label", t("portrait"));
    portrait.setAttribute("aria-disabled", String(!motionAllowed()));
    portrait.tabIndex = motionAllowed() ? 0 : -1;
  };

  const syncBackground = () => {
    const active = heroVisible && !document.hidden && motionAllowed();
    if (!active) portraitArt.getAnimations({subtree: true}).forEach(animation => {
      if (animation.id === "portrait-burst") animation.cancel();
    });
    portraitArt.classList.toggle("paused", !active);
    videos.forEach(video => {
      if (!active || video.dataset.scene !== activeTheme) {
        video.pause();
        return;
      }
      const local = "./assets/hero/" + activeTheme + (mobileScene.matches ? "-mobile" : "") + ".mp4";
      if (video.dataset.local !== local) {
        video.classList.remove("ready");
        video.dataset.local = local;
        video.src = local;
      }
      // A browser that blocks autoplay can still show the scene poster and animated portrait.
      video.play().catch(() => {});
    });
  };
  videos.forEach(video => {
    video.addEventListener("loadeddata", () => video.classList.add("ready"));
    video.addEventListener("error", () => {
      video.classList.remove("ready");
      if (video.src === video.dataset.original || !video.dataset.local) return;
      video.src = video.dataset.original;
      syncBackground();
    });
  });
  mobileScene.addEventListener("change", syncBackground);

  const animatePortrait = () => {
    if (!motionAllowed() || !heroVisible || document.hidden) return;
    const dark = activeTheme === "dark";
    const flash = (target, frames, duration, delay = 0) => {
      target.getAnimations().find(animation => animation.id === "portrait-burst")?.cancel();
      target.animate(frames, { duration, delay, easing: "ease-in-out", id: "portrait-burst" });
    };
    flash(motes, [{opacity: 0, scale: ".85"}, {opacity: 1, scale: "1.16"}, {opacity: 1, scale: "1"}], 950);
    if (dark) {
      flash(portraitArt.querySelector(".flame"), {scale:["1","1.17","1"],filter:["none","drop-shadow(0 0 7px #58efff)","none"]}, 900);
      portraitArt.querySelectorAll(".plumes use").forEach((eye, i) => {
        flash(eye, {filter:["none","brightness(1.8) drop-shadow(0 0 7px cyan)","none"]}, 520, 180 + i * 165);
      });
    } else {
      portraitArt.querySelectorAll(".wing").forEach(wing => {
        flash(wing, {rotate:["0deg","10deg","-3deg","0deg"]}, 1200);
      });
      flash(portraitArt.querySelector(".floating"), {opacity:[.2,1,1], translate:["0 13px","0 -4px","0 0"]}, 1100);
    }
  };
  portrait.addEventListener("click", animatePortrait);
  portrait.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!event.repeat) animatePortrait();
    }
  });

  let themeTransition;
  const switchTheme = () => {
    const theme = activeTheme === "dark" ? "light" : "dark";
    if (!document.startViewTransition || !motionAllowed()) {
      applyTheme(theme);
      animatePortrait();
      return;
    }

    themeTransition?.skipTransition();
    const box = themeToggle.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty("--theme-x", x - innerWidth / 2 + "px");
    root.style.setProperty("--theme-y", y - innerHeight / 2 + "px");
    root.style.setProperty("--theme-diameter", Math.ceil(radius * 2 / .7) + "px");
    const transition = document.startViewTransition(() => {
      root.classList.add("revealing-theme");
      applyTheme(theme);
    });
    themeTransition = transition;
    transition.ready.then(animatePortrait, () => {});
    transition.finished.finally(() => {
      if (themeTransition !== transition) return;
      root.classList.remove("revealing-theme");
      themeTransition = null;
    });
  };

  const labelThemeToggle = () => {
    const dark = activeTheme === "dark";
    const label = currentLanguage === "vi"
      ? (dark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối")
      : (dark ? "Switch to light mode" : "Switch to dark mode");
    themeToggle.setAttribute("aria-label", label);
  };

  const applyTheme = (theme) => {
    localStorage.setItem("theme", theme);
    activeTheme = theme;
    root.dataset.theme = theme;
    syncBackground();
    document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#0b1016" : "#f8f7f4";

    if (themeToggle) {
      labelThemeToggle();
      themeToggle.innerHTML = `<i data-lucide="${iconNameForTheme(theme)}" aria-hidden="true"></i>`;
      refreshIcons();
    }
  };

  const getPreferredTheme = () => (
    localStorage.getItem("theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
  );

  const closeNav = () => {
    if (!navToggle || !navMenu) return;
    document.body.classList.remove("nav-open");
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", currentLanguage === "vi" ? "Mở điều hướng" : "Open navigation menu");
    navToggle.innerHTML = '<i data-lucide="menu" aria-hidden="true"></i>';
    refreshIcons();
  };

  const openNav = () => {
    if (!navToggle || !navMenu) return;
    document.body.classList.add("nav-open");
    navMenu.classList.add("open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", currentLanguage === "vi" ? "Đóng điều hướng" : "Close navigation menu");
    navToggle.innerHTML = '<i data-lucide="x" aria-hidden="true"></i>';
    refreshIcons();
  };

  const backTop = document.querySelector(".back-top");
  const researchSection = document.getElementById("research");
  const setScrolledState = () => {
    if (header) {
      const distance = root.scrollHeight - window.innerHeight;
      const ratio = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0;
      header.style.setProperty("--progress", ratio);
      const research = researchSection.getBoundingClientRect();
      const overPaper = innerWidth < 1240 && research.top < innerHeight && research.bottom > innerHeight - 90;
      backTop.hidden = scrollY < innerHeight || overPaper;
      backTop.style.setProperty("--read", ratio * 360 + "deg");
      if (scrollY > 60) header.classList.add("scrolled");
      else if (scrollY < 40) header.classList.remove("scrolled");
    }
  };

  const positionIndicator = (link) => {
    navMenu.style.setProperty("--active-left", link.offsetLeft + "px");
    navMenu.style.setProperty("--active-width", link.offsetWidth + "px");
  };

  const setActiveLink = (id) => {
    if (navMenu.querySelector(".active")?.hash === "#" + id) return;
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
        positionIndicator(link);
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const updateActiveSection = () => {
    if (!trackedSections.length) return;

    const headerOffset = header?.offsetHeight || 64;
    const activationPoint = window.scrollY + headerOffset + 48;
    const activeItem = trackedSections.reduce((current, item) => {
      const sectionTop = item.section.getBoundingClientRect().top + window.scrollY;
      return sectionTop <= activationPoint ? item : current;
    }, trackedSections[0]);

    if (activeItem.navId === "research") {
      const links = document.querySelectorAll(".research-index a");
      const current = Array.from(paperList.children).filter(card =>
        card.getBoundingClientRect().top < Math.max(180, innerHeight * .32)).pop();
      links.forEach(link => {
        if (current && link.hash === "#" + current.id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
    const atBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
    setActiveLink(atBottom ? "contact" : activeItem.navId);
  };

  const scheduleActiveSectionUpdate = () => {
    if (activeSectionFrame) return;

    activeSectionFrame = window.requestAnimationFrame(() => {
      activeSectionFrame = null;
      setScrolledState();
      updateActiveSection();
    });
  };

  const setupActiveSectionObserver = () => {
    if (!trackedSections.length) return;

    updateActiveSection();
    window.addEventListener("scroll", scheduleActiveSectionUpdate, { passive: true });
    window.addEventListener("resize", scheduleActiveSectionUpdate);
    window.addEventListener("load", scheduleActiveSectionUpdate);
  };

  const setupRevealObserver = () => {
    revealObserver?.disconnect();
    const items = document.querySelectorAll(
      ".reveal, .news-list, .experience-card, .table-wrap, .education-item, .skills-grid"
    );
    if (reduceMotion.matches || !window.IntersectionObserver) {
      items.forEach((item) => item.classList.remove("pending"));
      return;
    }
    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.remove("pending");
        target.classList.add("revealed");
        observer.unobserve(target);
      });
    });
    items.forEach((item) => {
      if (item.classList.contains("revealed")) return;
      item.classList.add("pending");
      revealObserver.observe(item);
    });
  };

  const initStarryCanvas = () => {
    const canvas = document.getElementById("starry-canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // A static layer lets CSS fade the sky without a continuous render loop.
    new ResizeObserver(() => {
      const scale = Math.min(window.devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * scale;
      canvas.height = canvas.clientHeight * scale;
      for (let i = 0; i < canvas.clientWidth / 9; i++) {
        ctx.beginPath();
        ctx.fillStyle = "rgba(230, 255, 255," + (0.25 + Math.random() * 0.6) + ")";
        ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height * 0.75,
          (0.4 + Math.random() * 0.8) * scale, 0, Math.PI * 2);
        ctx.fill();
      }
    }).observe(canvas);
  };

  const closeCvMenu = () => {
    const open = document.querySelector("[data-cv-dropdown].open");
    if (!open) return;
    open.classList.remove("open");
    const trigger = open.querySelector("button");
    trigger.setAttribute("aria-expanded", "false");
    return trigger;
  };

  const initTools = () => {
    const cv = document.getElementById("cv-dialog");
    const search = document.getElementById("search-dialog");
    const input = search.querySelector("input");
    const results = search.querySelector(".search-results");
    const cvLinks = [...document.querySelectorAll(".hero-copy a[download]")];
    const preview = cv.querySelector(".cv-preview");
    const showCV = link => {
      const title = link.querySelector("strong").textContent;
      cv.querySelector("h2").textContent = title;
      cv.querySelectorAll("a").forEach(a => { a.href = link.href; });
      const frame = element("iframe");
      frame.title = title;
      frame.src = link.href;
      preview.replaceChildren(frame);
      cv.showModal();
    };
    cv.addEventListener("close", () => preview.replaceChildren());
    document.querySelectorAll("[data-cv-dropdown] a").forEach(link => {
      link.addEventListener("click", e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        closeCvMenu()?.focus({preventScroll: true});
        if (navMenu.classList.contains("open")) {
          closeNav();
          navToggle.focus();
        }
        showCV(link);
      });
    });
    [search, cv].forEach(dialog => {
      dialog.querySelector("[data-dismiss]").onclick = () => dialog.close();
      dialog.onclick = event => {
        if (event.target !== dialog) return;
        const box = dialog.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
      };
    });
    const normalize = str => str.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replaceAll("đ", "d");
    let commands = [];
    const filter = () => {
      const query = normalize(input.value.trim()).split(/\s+/);
      results.replaceChildren();
      commands.forEach(([name, action]) => {
        if (!query.every(word => normalize(name).includes(word))) return;
        const button = element("button", "", name);
        button.type = "button";
        button.onclick = () => {
          search.close();
          action();
        };
        results.append(button);
      });
      if (!results.children.length) results.append(element("p", "", t("empty")));
      results.scrollTop = 0;
    };
    const jump = node => () => {
      if (node.id) location.hash = node.id;
      node.scrollIntoView({block: "start"});
      node.tabIndex = -1;
      node.focus({preventScroll: true});
    };
    const showSearch = () => {
      if (!lightbox.hidden || !detailModal.hidden || document.querySelector("dialog[open],.orbit-player.expanded")) return;
      if (navMenu.classList.contains("open")) {
        closeNav();
        navToggle.focus();
      }
      closeCvMenu();
      commands = [
        ...siteData.papers.map(item => [item.short + " · " + item.titleEn, jump(document.getElementById("research-" + item.slug))]),
        ...cvLinks.map(link => [link.querySelector("strong").textContent, () => showCV(link)]),
        ...allSections.map(section => [section.querySelector("h1,h2").textContent, jump(section)]),
        ...[...projectGrid.children].map(card => [card.querySelector("h3").textContent, jump(card)]),
        ...galleryItems.map((item, i) => [localized(item, "captionEn", "captionVi") || item.alt, () => openLightbox(i)])
      ];
      input.value = "";
      filter();
      search.showModal();
      input.focus();
    };
    document.querySelectorAll(".search-launch").forEach(button => { button.onclick = showSearch; });
    document.addEventListener("keydown", e => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      if (search.open) search.close();
      else showSearch();
    });
    input.addEventListener("input", filter);
    search.addEventListener("keydown", e => {
      const active = document.activeElement;
      if (e.key === "Enter" && active === input) {
        e.preventDefault();
        results.querySelector("button")?.click();
      }
      if (!["ArrowUp","ArrowDown"].includes(e.key)) return;
      e.preventDefault();
      if (e.key === "ArrowDown") (active === input ? results.querySelector("button") : active.nextElementSibling)?.focus();
      else (active.previousElementSibling?.matches("button") ? active.previousElementSibling : input).focus();
    });
    document.querySelectorAll('#contact a[href^="mailto:"]').forEach(link => {
      const button = element("button","copy-email",t("copy"));
      button.type = "button";
      button.dataset.i18n = "copy";
      const address = link.href.slice(7);
      button.setAttribute("aria-live","polite");
      link.id = "email-" + address.split("@")[0];
      button.setAttribute("aria-describedby", link.id);
      let timer;
      button.onclick = async () => {
        try {
          await navigator.clipboard.writeText(address);
          button.textContent = t("copied");
        } catch {
          window.prompt(t("copy"), address);
        }
        clearTimeout(timer);
        timer = setTimeout(() => {button.textContent = t("copy");}, 1800);
      };
      const row = element("div","email-row");
      link.before(row);
      row.append(link,button);
    });
  };

  const initCvDropdowns = () => {
    document.querySelectorAll("[data-cv-dropdown]").forEach((dropdown) => {
      const trigger = dropdown.querySelector("button");
      trigger.addEventListener("click", () => {
        if (closeCvMenu() === trigger) return;
        dropdown.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
      });
    });
    document.addEventListener("click", (event) => {
      if (!event.target.closest("[data-cv-dropdown] button")) closeCvMenu();
    });
    document.addEventListener("focusin", (event) => {
      if (!event.target.closest("[data-cv-dropdown].open")) closeCvMenu();
    });
  };

  initStats();
  applyTheme(getPreferredTheme());
  applyLanguage(currentLanguage);
  attachDetailTriggers();
  initCvDropdowns();
  initTools();
  if (location.hash.startsWith("#research-")) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:"instant"});
    highlightPaper();
  }
  refreshIcons();
  setScrolledState();
  setupActiveSectionObserver();
  initStarryCanvas();
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    syncBackground();
  }).observe(document.getElementById("home"));
  document.addEventListener("visibilitychange", syncBackground);
  reduceMotion.addEventListener("change", () => {
    syncBackground();
    updatePortraitAccessibility();
    setupRevealObserver();
  });

  new ResizeObserver(scheduleActiveSectionUpdate).observe(document.body);
  new ResizeObserver(() => {
    const active = navMenu.querySelector(".active");
    if (active) positionIndicator(active);
  }).observe(navMenu);

  themeToggle?.addEventListener("click", switchTheme);

  languageToggle?.addEventListener("click", () => {
    applyLanguage(currentLanguage === "en" ? "vi" : "en");
  });

  newsToggle?.addEventListener("click", () => {
    const expanded = newsToggle.getAttribute("aria-expanded") === "true";
    newsExtras = Array.from(newsList?.querySelectorAll(".news-extra") || []);
    newsExtras.forEach((item) => {
      item.hidden = expanded;
    });
    newsToggle.setAttribute("aria-expanded", String(!expanded));
    newsToggle.textContent = !expanded
      ? translations[currentLanguage]["news.collapse"]
      : translations[currentLanguage]["news.see_all"];
  });

  navToggle?.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeNav();
    } else {
      openNav();
    }
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const id = link.getAttribute("href")?.slice(1);
      if (id) {
        setActiveLink(id);
        window.setTimeout(scheduleActiveSectionUpdate, 250);
      }
      closeNav();
    });
  });

  detailModal?.querySelectorAll("[data-modal-close]").forEach((closeButton) => {
    closeButton.addEventListener("click", closeDetailModal);
  });

  lightbox?.querySelectorAll("[data-lightbox-close]").forEach((closeButton) => {
    closeButton.addEventListener("click", closeLightbox);
  });

  lightbox?.querySelector("[data-lightbox-prev]")?.addEventListener("click", () => {
    moveLightbox(-1);
  });

  lightbox?.querySelector("[data-lightbox-next]")?.addEventListener("click", () => {
    moveLightbox(1);
  });

  document.addEventListener("keydown", (event) => {
    if (document.querySelector("dialog[open]")) return;
    if (detailModal && !detailModal.hidden && lightbox.hidden) {
      trapFocus(event, detailPanel);
    }

    if (lightbox && !lightbox.hidden) {
      trapFocus(event, lightbox);
    }

    if (event.key === "Escape") {
      if (!lightbox.hidden) closeLightbox();
      else if (!detailModal.hidden) closeDetailModal();
      else if (document.querySelector("[data-cv-dropdown].open")) closeCvMenu()?.focus();
      else closeNav();
    }

    if (lightbox && !lightbox.hidden && event.key === "ArrowLeft") {
      moveLightbox(-1);
    }

    if (lightbox && !lightbox.hidden && event.key === "ArrowRight") {
      moveLightbox(1);
    }
  });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 1181px)").matches) {
      closeNav();
    }
  });

  window.addEventListener("load", refreshIcons);
})();
