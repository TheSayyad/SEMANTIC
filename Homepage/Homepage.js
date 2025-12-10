document.addEventListener("DOMContentLoaded", async () => {
  // =================================================================
  // بخش ۱: متغیرها
  // =================================================================
  const url = "http://localhost:8000/competitions/home";
  let x = null; // competition id
  const container = document.getElementById("scroll-container");

  // فقط تغییر: کل data را برگردان، نه فقط id
  async function loadData() {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return data; // ⬅️ تغییر اصلی
    } catch (e) {
      const statusEl = document.getElementById("status") || { textContent: "" };
      statusEl.textContent = "خطا: " + e.message;
      throw e;
    }
  }

  // رندر عکس‌های previous_competitions
  function renderPreviousCompetitions(data) { // ⬅️ تابع جدید
    if (!container) return;
    container.innerHTML = ""; // اختیاری: پاک‌سازی قبل از رندر

    const prev = data?.previous_competitions ?? [];
    console.log(prev)
          console.log("s");
    if (!prev.length) return;
    

    prev.forEach(comp => {
      // کاور هر مسابقه
if (comp.cover_image) {
  const img = document.createElement("img");
  img.src = "http://127.0.0.1:8000" + comp.cover_image;
  img.alt = comp.title || "competition cover";
  img.className = "contest-poster";

  img.addEventListener("click", () => {
    // انتقال به صفحه بعدی همراه با اسم ali
  window.location.href = "../Contest/contest.html?title=" + encodeURIComponent(comp.title);


  });

  container.appendChild(img);
}
      // اگر خواستی بقیه عکس‌ها را هم بزاری:

    });
  }

  // ابتدا مسابقه را لود کن و سپس registrationData را بساز
  let data; // ⬅️ نگهداری کل پاسخ
  try {
    data = await loadData();                 // ⬅️ کل data
    x = data?.going_competitions?.[0]?.id ?? null;
    if (x == null) throw new Error("id مسابقه پیدا نشد");
    console.log("competition id =", x);

    renderPreviousCompetitions(data);        // ⬅️ همین‌جا تصاویر را رندر کن
  } catch (e) {
    // اگر نیاز بود دکمه‌ها را غیرفعال کن
  }
  // آبجکت اصلی برای نگهداری تمام اطلاعات قبل از ارسال
  let registrationData = {
    competition: x, // << همین‌جا مقدار به‌روز را می‌گذاریم
    university_name: "",
    team_name: "",
    members: [],
  };

  // گرفتن تمام المنت‌های DOM برای دسترسی آسان
  const popupOverlay = document.getElementById("popupOverlay");
  const showPopupBtn = document.getElementById("showPopupBtn");
  const homeBtn = document.getElementById("homeBtn");
  const backBtn = document.getElementById("backBtn");
  const nextBtn1 = document.getElementById("nextBtn1");
  const addPlayerBtn = document.getElementById("addPlayerBtn");
  const submitBtn = document.getElementById("submitBtn");
  const step1 = document.getElementById("step1");
  const step2 = document.getElementById("step2");
  const step3 = document.getElementById("step3");

  const teamInfoReview = document.getElementById("teamInfoReview");
  const addedPlayersHeader = document.getElementById("addedPlayersHeader");
  const playerList = document.getElementById("playerList");

  // =================================================================
  // بخش ۲: توابع کمکی (Helper Functions)
  // =================================================================

  // تابع برای نمایش پیام موقت (بهتر از alert)
  function showTempMessage(message, type = "success") {
    const tempMsg = document.createElement("div");
    tempMsg.textContent = message;
    // استایل‌های لازم برای نمایش پیام (می‌توانید در CSS هم تعریف کنید)
    Object.assign(tempMsg.style, {
        position: 'fixed', bottom: '30px', left: '50%', transform: 'translateX(-50%)',
        padding: '12px 20px', borderRadius: '6px', zIndex: '1001',
        fontWeight: '500', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
        color: 'white', transition: 'opacity 0.3s ease'
    });
    tempMsg.style.backgroundColor = type === "error" ? "#f44336" : (type === "warning" ? "#FF9800" : "#4CAF50");
    
    document.body.appendChild(tempMsg);
    setTimeout(() => {
        tempMsg.style.opacity = '0';
        setTimeout(() => tempMsg.remove(), 300);
    }, 2500);
  }

  // تابع برای نمایش بازیکنان اضافه شده در UI
  function renderAddedPlayers() {
    playerList.innerHTML = ""; // لیست قبلی را پاک کن
    const playerTagsContainer = addedPlayersHeader.querySelector('h3').nextElementSibling || addedPlayersHeader;
    
    // پاک کردن تگ‌های قبلی
    addedPlayersHeader.querySelectorAll(".player-tag").forEach(tag => tag.remove());
    
    if (registrationData.members.length > 0) {
        addedPlayersHeader.style.display = "flex";
    } else {
        addedPlayersHeader.style.display = "none";
    }

    registrationData.members.forEach((member, index) => {
      // اضافه کردن آیتم به لیست اصلی
      const playerItem = document.createElement("div");
      playerItem.className = "player-item";
      playerItem.innerHTML = `
          <button class="remove-player" data-index="${index}">×</button>
          <p><strong>نام:</strong> ${member.first_name} ${member.last_name} ${member.is_leader ? ' (سرگروه)' : ''}</p>
          <p><strong>شماره دانشجویی:</strong> ${member.student_id}</p>
      `;
      playerList.appendChild(playerItem);

      // اضافه کردن تگ به بالای فرم
      const playerTag = document.createElement("div");
      playerTag.className = "player-tag";
      playerTag.innerHTML = `
          ${member.first_name} ${member.last_name} ${member.is_leader ? '(سرگروه)' : ''}
          <span class="remove-tag" data-index="${index}">×</span>
      `;
      playerTagsContainer.appendChild(playerTag);
    });
  }

  // تابع برای ریست کردن کامل فرم
  function resetRegistrationForm() {
    registrationData = { competition: x, university_name: "", team_name: "", members: [] };
    document.getElementById("university").value = "";
    document.getElementById("teamName").value = "";
    resetPlayerForm();
    renderAddedPlayers();

    step3.classList.remove("active");
    step2.classList.remove("active");
    step1.classList.add("active");
    backBtn.style.display = "none";
  }

  // تابع برای ریست کردن فیلدهای فرم بازیکن
  function resetPlayerForm() {
    document.getElementById('step2').querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], select').forEach(input => input.value = '');
    document.getElementById('isLeader').checked = false;
  }
  
  // =================================================================
  // بخش ۳: مدیریت رویدادها (Event Listeners)
  // =================================================================

  // --- مدیریت باز و بسته شدن پاپ‌آپ ---
  showPopupBtn.addEventListener("click", () => popupOverlay.style.display = "flex");
  homeBtn.addEventListener("click", () => {
      popupOverlay.style.display = "none";
      resetRegistrationForm();
  });
  popupOverlay.addEventListener("click", (e) => {
      if (e.target === popupOverlay) {
          popupOverlay.style.display = "none";
          resetRegistrationForm();
      }
  });

  // --- مدیریت جابجایی بین مراحل فرم ---
  nextBtn1.addEventListener("click", () => {
    const university = document.getElementById("university").value.trim();
    const teamName = document.getElementById("teamName").value.trim();

    if (!university || !teamName) {
      showTempMessage("لطفاً نام دانشگاه و نام تیم را وارد کنید", "error");
      return;
    }
    registrationData.university_name = university;
    registrationData.team_name = teamName;
    
    teamInfoReview.innerHTML = `<p><strong>دانشگاه:</strong> ${university}</p><p><strong>تیم:</strong> ${teamName}</p>`;

    step1.classList.remove("active");
    step2.classList.add("active");
    backBtn.style.display = "inline-block";
  });

  backBtn.addEventListener("click", () => {
    step2.classList.remove("active");
    step1.classList.add("active");
    backBtn.style.display = "none";
  });

  // --- مدیریت اضافه و حذف کردن بازیکن ---
  addPlayerBtn.addEventListener("click", () => {
    const isLeader = document.getElementById("isLeader").checked;
    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const studentId = document.getElementById("studentId").value.trim();
    const email = document.getElementById("email").value.trim();
    const degreePersian = document.getElementById("educationLevel").value;
    const phone = document.getElementById("phone").value.trim();
    const genderPersian = document.getElementById("gender").value;
    const personalId = document.getElementById("nationalCode").value.trim();
    
    if (!firstName || !lastName || !studentId || !email || !degreePersian || !phone || !genderPersian || !personalId) {
        showTempMessage("لطفاً تمام اطلاعات بازیکن را کامل کنید", "error");
        return;
    }
    
    const hasLeader = registrationData.members.some(member => member.is_leader);
    if (isLeader && hasLeader) {
        showTempMessage("هر تیم فقط می‌تواند یک سرگروه داشته باشد", "error");
        return;
    }

    const degreeMap = { "دانش آموزی": "student", "کارشناسی": "bachelor", "کارشناسی ارشد": "master", "دکتری": "PH.D" };
    const genderMap = { "مرد": "man", "زن": "woman" };
    
    const newMember = {
        is_leader: isLeader, first_name: firstName, last_name: lastName,
        phone_number: phone, student_id: studentId, personal_id: personalId,
        gender: genderMap[genderPersian] || "", degree: degreeMap[degreePersian] || "", email: email,
    };
    
    registrationData.members.push(newMember);
    renderAddedPlayers();
    resetPlayerForm();
    showTempMessage("بازیکن با موفقیت اضافه شد", "success");
  });

  // رویداد حذف بازیکن (با event delegation برای کارایی بهتر)
  document.querySelector('.form-side').addEventListener('click', (e) => {
    if (e.target.matches('.remove-player, .remove-player *, .remove-tag, .remove-tag *')) {
        const indexToRemove = parseInt(e.target.closest('[data-index]').getAttribute('data-index'));
        registrationData.members.splice(indexToRemove, 1);
        renderAddedPlayers();
        showTempMessage("بازیکن حذف شد", "warning");
    }
  });

  // --- ارسال نهایی به سرور ---
  submitBtn.addEventListener("click", async () => {
    if (registrationData.members.length === 0) {
        showTempMessage("لطفاً حداقل یک بازیکن اضافه کنید", "error");
        return;
    }
    const leaderCount = registrationData.members.filter(m => m.is_leader).length;
    if (leaderCount !== 1) {
        showTempMessage("تیم باید دقیقاً یک سرگروه داشته باشد", "error");
        return;
    }
    
    console.log("داده نهایی برای ارسال:", JSON.stringify(registrationData, null, 2));

    try {
        const response = await fetch('http://127.0.0.1:8000/registeration/full-team-registry/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(registrationData),
        });

        if (response.ok) {
            step2.classList.remove("active");
            step3.classList.add("active");
            backBtn.style.display = "none";
        } else {
            const errorData = await response.json();
            showTempMessage(`خطا: ${JSON.stringify(errorData)}`, "error");
        }
    } catch (error) {
        console.error("خطای شبکه:", error);
        showTempMessage("ارتباط با سرور برقرار نشد", "error");
    }
  });

});

// =================================================================
// بخش ۴: توابع عمومی صفحه (خارج از DOMContentLoaded)
// این توابع چون در HTML به صورت onclick فراخوانی شده‌اند، باید در دسترس باشند
// =================================================================
function showPoster(posterNumber) {
    const postersContainer = document.getElementById("posters-container");
    const translatePercentage = (posterNumber - 1) * 100;
    postersContainer.style.transform = `translateX(-${translatePercentage}%)`;
  
    const posterButtons = document.querySelectorAll(".poster-buttons button");
    posterButtons.forEach((button, index) => {
      button.classList.toggle("active", index === posterNumber - 1);
    });
}
  
function scrollToSection(event) {
    event.preventDefault();
    const targetId = event.currentTarget.getAttribute("data-target");
    if (targetId === 'home') {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
    }
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth" });
    }
}

