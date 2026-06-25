/* =========================================================
 * 보장분석 DB 수집 랜딩페이지 — script.js
 * 배포 전 GOOGLE_SCRIPT_URL이 실제 발급받은 URL인지 확인하세요.
 * =======================================================*/
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycby-8gRLLwSeFjSxSu0ji7997RcrVmH-9JFo2ZIJzgxeoy7b_lNMbzpZP2G3_Ljr35RU/exec";

document.addEventListener("DOMContentLoaded", function () {
  /* ---------- 스무스 스크롤 (CTA → 폼) ---------- */
  document.querySelectorAll(".js-scroll").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      const target = document.getElementById("apply");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  /* ---------- 개인정보 동의 상세 토글 ---------- */
  const toggleBtn = document.querySelector(".js-toggle-privacy");
  const privacyBox = document.getElementById("privacy-detail");
  if (toggleBtn && privacyBox) {
    toggleBtn.addEventListener("click", function () {
      const willShow = privacyBox.hasAttribute("hidden");
      if (willShow) privacyBox.removeAttribute("hidden");
      else privacyBox.setAttribute("hidden", "");
      toggleBtn.textContent = willShow ? "접기" : "내용 보기";
    });
  }

  /* ---------- 전화번호 자동 하이픈 ---------- */
  const phoneInput = document.getElementById("phone");
  if (phoneInput) {
    phoneInput.addEventListener("input", function () {
      let v = phoneInput.value.replace(/\D/g, "").slice(0, 11);
      if (v.length < 4) {
        phoneInput.value = v;
      } else if (v.length < 8) {
        phoneInput.value = v.slice(0, 3) + "-" + v.slice(3);
      } else {
        phoneInput.value = v.slice(0, 3) + "-" + v.slice(3, 7) + "-" + v.slice(7);
      }
    });
  }

  /* ---------- 스티키 CTA: 폼 영역에서는 숨김 ---------- */
  const stickyCta = document.getElementById("sticky-cta");
  const applySection = document.getElementById("apply");
  if (stickyCta && applySection && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          stickyCta.classList.toggle("is-hidden", entry.isIntersecting);
        });
      },
      { threshold: 0.18 }
    );
    io.observe(applySection);
  }

  /* ---------- 폼 검증 & 제출 ---------- */
  const form = document.getElementById("apply-form");
  const successScreen = document.getElementById("success-screen");
  if (!form) return;

  function setError(name, message) {
    const el = form.querySelector('[data-error-for="' + name + '"]');
    if (el) el.textContent = message || "";
    const input = form.querySelector('[name="' + name + '"]');
    if (input && input.classList) input.classList.toggle("is-invalid", !!message);
  }

  function clearAllErrors() {
    form.querySelectorAll(".field__error").forEach(function (el) {
      el.textContent = "";
    });
    form.querySelectorAll(".is-invalid").forEach(function (el) {
      el.classList.remove("is-invalid");
    });
  }

  function validate() {
    clearAllErrors();
    let ok = true;
    let firstInvalid = null;

    // 이름
    const name = form.name.value.trim();
    if (!name) {
      setError("name", "이름을 입력해 주세요.");
      ok = false;
      firstInvalid = firstInvalid || form.name;
    }

    // 연락처
    const phone = form.phone.value.trim();
    const phoneOk = /^01[016789]-?\d{3,4}-?\d{4}$/.test(phone);
    if (!phone) {
      setError("phone", "연락처를 입력해 주세요.");
      ok = false;
      firstInvalid = firstInvalid || form.phone;
    } else if (!phoneOk) {
      setError("phone", "올바른 휴대폰 번호 형식이 아닙니다. (예: 010-1234-5678)");
      ok = false;
      firstInvalid = firstInvalid || form.phone;
    }

    // 관심 분야 (최소 1개)
    const interests = form.querySelectorAll('input[name="interests"]:checked');
    if (interests.length === 0) {
      setError("interests", "관심 분야를 최소 1개 이상 선택해 주세요.");
      ok = false;
      firstInvalid = firstInvalid || form.querySelector('input[name="interests"]');
    }

    // 개인정보 동의 (필수)
    if (!form.privacyAgree.checked) {
      setError("privacyAgree", "개인정보 수집·이용에 동의해 주세요.");
      ok = false;
      firstInvalid = firstInvalid || form.privacyAgree;
    }

    if (!ok && firstInvalid && firstInvalid.focus) {
      firstInvalid.focus({ preventScroll: false });
    }
    return ok;
  }

  function collectData() {
    const interests = Array.from(
      form.querySelectorAll('input[name="interests"]:checked')
    ).map(function (el) {
      return el.value;
    });

    const hasInsuranceEl = form.querySelector('input[name="hasInsurance"]:checked');
    const consultMethodEl = form.querySelector('input[name="consultMethod"]:checked');

    return {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      interests: interests.join(", "),
      hasInsurance: hasInsuranceEl ? hasInsuranceEl.value : "",
      consultMethod: consultMethodEl ? consultMethodEl.value : "",
      privacyAgree: form.privacyAgree.checked ? "동의" : "",
      marketingAgree: form.marketingAgree.checked ? "동의" : "미동의",
      submittedAt: new Date().toISOString(),
      pageUrl: location.href,
    };
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;

    const submitBtn = form.querySelector(".form__submit");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "제출 중...";
    }

    const data = collectData();

    fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data),
    })
      .then(function () {
        // no-cors 모드는 응답을 읽을 수 없으므로 요청 성공 시 완료 처리
        showSuccess();
      })
      .catch(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "신청서 제출하기";
        }
        alert("일시적인 오류로 제출에 실패했습니다. 잠시 후 다시 시도해 주세요.");
      });
  });

  function showSuccess() {
    form.setAttribute("hidden", "");
    if (successScreen) {
      successScreen.removeAttribute("hidden");
      successScreen.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }
});
