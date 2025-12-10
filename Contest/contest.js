document.addEventListener("DOMContentLoaded", async () => {
  const arrBtn = document.querySelector(".arrbtn");
  const mainDiv = document.querySelector(".main");
  const sections = document.querySelectorAll(".section");
  const sidebar = document.querySelector(".sidebar");
  const sidebarButtons = document.querySelectorAll(".sidebar-btn");
  const semanticBtn = document.getElementById("Semantic");
  const toggleButton = document.querySelector(".sidebar-toggle");
  const overlay = document.createElement("div");
  const params = new URLSearchParams(window.location.search);
  const url = "http://localhost:8000/competitions/home";
  const container = document.getElementById("gal");
  const container_award = document.getElementById("award");
  const container_hami = document.getElementById("hami");

  let x = null; // competition id
  const title = params.get("title");
  function renderPreviousCompetitions(data) {
    // ⬅️ تابع جدید

    const prev = data?.previous_competitions ?? [];

    console.log(prev);
    if (!prev.length) return;

    prev.forEach((comp) => {
      // کاور هر مسابقه
      if (comp.title === title) {
        const link = document.getElementById("score");
        link.id = "score";
        link.href = "http://127.0.0.1:8000" + comp.scoreboard;
        link.className = "scoreboard-btn";
        const firstDiv = document.getElementById("first");
        firstDiv.innerHTML += comp.detail_content;
        const first_image = document.getElementById("image_first");
        first_image.src = "http://127.0.0.1:8000" + comp.content_image;
        /*   const logo = document.getElementById('logo');
  logo.src = "http://127.0.0.1:8000" + comp.competition_logo;
 */

        comp.competition_images.forEach((comp_1) => {
          if (comp_1.tag === "gallery") {
            const img = document.createElement("img");
            img.src = "http://127.0.0.1:8000" + comp_1.image;

            container.appendChild(img);
          }
          if (comp_1.tag === "main_prize_laptop") {
            const img_2 = document.createElement("img");
            img_2.className = "awardsDesktop";
            img_2.src = "http://127.0.0.1:8000" + comp_1.image;
            container_award.prepend(img_2);
          }
          if (comp_1.tag === "main_prize_phone") {
            const img_2 = document.createElement("img");
            img_2.className = "awardsMobile";
            img_2.src = "http://127.0.0.1:8000" + comp_1.image;
            img_2.style = "display: none;";
            container_award.prepend(img_2);
          }
          if (comp_1.tag === "other_prize") {
            const img_2 = document.createElement("img");
            img_2.className = "giftsDesktop";
            img_2.src = "http://127.0.0.1:8000" + comp_1.image;
            container_award.appendChild(img_2);
            const img3 = document.createElement("img");
            img3.className = "giftsMobile";
            img3.src = "http://127.0.0.1:8000" + comp_1.image;
            img3.style = "display: none;";
            container_award.appendChild(img3);
          }
          if (comp_1.tag === "sponsor") {
            const img_2 = document.createElement("img");
            img_2.className = "sponsor-img";
            img_2.src = "http://127.0.0.1:8000" + comp_1.image;
            container_hami.prepend(img_2);
          }
        });
      }
      comp.competition_videos.forEach((comp_2) => {
        if (comp.title === title) {
          const video = document.createElement("video");
          video.className = "video-thumbnail"; // کلاس روی video
          video.setAttribute("width", "320");
          video.setAttribute("height", "180");
          video.setAttribute("controls", "true"); // نمایش کنترل‌ها

          // ساخت <source>
          const source = document.createElement("source");
          source.src = "http://127.0.0.1:8000" + comp_2.video_file;
          source.type = "video/mp4";

          // اضافه کردن source به video
          video.appendChild(source);

          // اضافه کردن video به صفحه (مثلا داخل یه container)
          document.getElementById("vid_modal").appendChild(video);
        }
      });
    });
  }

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
  let data; // ⬅️ نگهداری کل پاسخ
  try {
    data = await loadData(); // ⬅️ کل data
    x = data?.previous_competitions?.[0];

    console.log("competition id =", x);

    renderPreviousCompetitions(data); // ⬅️ همین‌جا تصاویر را رندر کن
  } catch (e) {
    // اگر نیاز بود دکمه‌ها را غیرفعال کن
  }
  // گرفتن مقدار title

  // تست
  console.log("Competition title:", title);

  // مثلا بذارش داخل یک div
  document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("competition-title");
    if (container) {
      container.textContent = title;
    }
  });

  // Create and style the overlay
  overlay.classList.add("overlay");
  document.body.appendChild(overlay);

  // Function to highlight the active sidebar button
  function highlightButton(button) {
    sidebarButtons.forEach(
      (btn) => (btn.style.backgroundColor = "transparent")
    );
    button.style.backgroundColor = "#e7327c";
  }

  // Function to show a specific section
  function showSection(sectionToShow) {
    sections.forEach((section) => {
      section.style.opacity = "0";
      setTimeout(() => (section.style.display = "none"), 500);
    });
    setTimeout(() => {
      sectionToShow.style.display = "flex";
      setTimeout(() => (sectionToShow.style.opacity = "1"), 10);
    }, 500);
  }

  // Function to show the main section
  function showMainSection() {
    sections.forEach((section) => {
      section.style.opacity = "0";
      setTimeout(() => (section.style.display = "none"), 500);
    });
    setTimeout(() => {
      mainDiv.style.display = "block";
      sidebar.style.display = "none";
      setTimeout(() => (mainDiv.style.opacity = "1"), 10);
    }, 500);
  }

  // Function to open the sidebar
  function openSidebar() {
    sidebar.style.transform = "translateX(-50%)";
    overlay.style.display = "block";
    setTimeout(() => (overlay.style.opacity = "1"), 10);
  }

  // Function to close the sidebar
  function closeSidebar() {
    sidebar.style.transform = "translateX(100%)";
    overlay.style.opacity = "0";
    setTimeout(() => (overlay.style.display = "none"), 300);
  }

  // Event listener for the toggle button to open the sidebar
  toggleButton.addEventListener("click", openSidebar);

  // Event listener for the overlay to close the sidebar
  overlay.addEventListener("click", closeSidebar);

  // Event listener for the Semantic button to return to the main section
  semanticBtn.addEventListener("click", function () {
    closeSidebar();
    showMainSection();
  });

  // Event listeners for sidebar buttons to show specific sections
  sidebarButtons.forEach((button) => {
    button.addEventListener("click", function () {
      const sectionClass = button.classList[1].replace("-btn", "");
      showSection(document.querySelector(`.${sectionClass}`));
      highlightButton(button);
      closeSidebar();
    });
  });

  // Event listener for the "arrbtn" button to switch to the contest section
  arrBtn.addEventListener("click", function () {
    mainDiv.style.opacity = "0";
    setTimeout(() => {
      mainDiv.style.display = "none";
      sidebar.style.display = "flex";
      showSection(document.querySelector(".contest"));
      highlightButton(document.querySelector(".contest-btn"));
    }, 500);
  });

  // FAQ toggle functionality
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    item.querySelector(".faq-question").addEventListener("click", () => {
      item.classList.toggle("active");
      const icon = item.querySelector(".faq-icon");
      icon.textContent = item.classList.contains("active") ? "-" : "+";
    });
  });

  // Video popup functionality
  document.querySelectorAll(".video-thumbnail").forEach((item) => {
    item.addEventListener("click", function () {
      let videoSrc = this.getAttribute("data-video");
      let popup = document.getElementById("popup");
      let popupVideo = document.getElementById("popupVideo");
      popupVideo.src = videoSrc;
      popup.style.display = "flex";
      popupVideo.play();
    });
  });

  // Close video popup
  function closePopup() {
    let popup = document.getElementById("popup");
    let popupVideo = document.getElementById("popupVideo");
    popupVideo.pause();
    popupVideo.src = "";
    popup.style.display = "none";
  }

  // Image modal functionality
  const images = document.querySelectorAll(".gallery-container img");
  const modal = document.getElementById("imageModal");
  const modalImg = modal.querySelector("img");

  images.forEach((img) => {
    img.addEventListener("click", () => {
      modal.style.display = "flex";
      modalImg.src = img.src;
    });
  });

  modal.addEventListener("click", () => {
    modal.style.display = "none";
    modalImg.src = "";
  });
});
