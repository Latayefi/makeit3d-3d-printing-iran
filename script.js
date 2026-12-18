(() => {
  'use strict';

  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#mainNav');
  const orderForm = document.querySelector('#orderForm');
  const copyButton = document.querySelector('#copyRequest');
  const emailButton = document.querySelector('#emailRequest');
  const fileInput = document.querySelector('#projectFiles');
  const fileList = document.querySelector('#fileList');
  const formStatus = document.querySelector('#formStatus');
  const phoneInput = document.querySelector('#customerPhone');
  const requestFallback = document.querySelector('#requestFallback');
  const requestPreview = document.querySelector('#requestPreview');
  const currentYear = document.querySelector('#currentYear');

  const EMAIL = 'makeit3d.bir@gmail.com';
  const TELEGRAM_URL = 'https://t.me/MAKEIT3D_BIR';

  const toEnglishDigits = (value) => String(value).replace(/[۰-۹٠-٩]/g, (digit) => {
    const persian = '۰۱۲۳۴۵۶۷۸۹';
    const arabic = '٠١٢٣٤٥٦٧٨٩';
    const index = persian.indexOf(digit);
    return String(index >= 0 ? index : arabic.indexOf(digit));
  });

  const normalizePhone = (value) => toEnglishDigits(value).replace(/[\s\-()]/g, '');
  const isValidPhone = (value) => /^(?:(?:\+98|0098)|0)?9\d{9}$/.test(normalizePhone(value));

  const setMenuOpen = (open) => {
    if (!menuButton || !navigation) return;
    navigation.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو');
    document.body.classList.toggle('menu-is-open', open);
  };

  menuButton?.addEventListener('click', () => {
    setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
  });

  navigation?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenuOpen(false);
  });

  document.addEventListener('click', (event) => {
    if (!navigation || !menuButton || menuButton.getAttribute('aria-expanded') !== 'true') return;
    if (!navigation.contains(event.target) && !menuButton.contains(event.target)) setMenuOpen(false);
  });

  phoneInput?.addEventListener('input', () => phoneInput.setCustomValidity(''));

  fileInput?.addEventListener('change', () => {
    if (!fileList) return;
    const files = Array.from(fileInput.files || []);
    fileList.textContent = files.length
      ? `فایل‌های انتخاب‌شده: ${files.map((file) => file.name).join('، ')}`
      : '';
  });

  const getRequestData = () => {
    if (!orderForm) return null;
    const formData = new FormData(orderForm);
    return {
      name: String(formData.get('name') || '').trim(),
      phone: normalizePhone(String(formData.get('phone') || '').trim()),
      service: String(formData.get('service') || '').trim(),
      details: String(formData.get('details') || '').trim(),
      files: Array.from(fileInput?.files || []).map((file) => file.name)
    };
  };

  const buildRequestText = (data) => [
    'درخواست جدید از وب‌سایت MAKEIT3D',
    '--------------------------------',
    `نام و نام خانوادگی: ${data.name}`,
    `شماره تماس: ${data.phone}`,
    `نوع خدمت: ${data.service}`,
    `توضیحات درخواست: ${data.details || 'ذکر نشده'}`,
    `فایل‌های انتخاب‌شده: ${data.files.length ? data.files.join('، ') : 'ندارد'}`,
    '',
    data.files.length
      ? 'یادآوری: فایل‌های نام‌برده باید به‌صورت دستی در همین گفت‌وگو ارسال شوند.'
      : 'لطفاً برای بررسی و هماهنگی با من تماس بگیرید.'
  ].join('\n');

  const validateRequest = () => {
    if (!orderForm || !orderForm.reportValidity()) return false;
    if (phoneInput && !isValidPhone(phoneInput.value)) {
      phoneInput.setCustomValidity('شماره تماس معتبر وارد کنید؛ برای نمونه 09121234567.');
      phoneInput.reportValidity();
      phoneInput.setCustomValidity('');
      return false;
    }
    return true;
  };

  const copyText = async (value) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
    const temporaryField = document.createElement('textarea');
    temporaryField.value = value;
    temporaryField.setAttribute('readonly', '');
    temporaryField.style.position = 'fixed';
    temporaryField.style.opacity = '0';
    document.body.appendChild(temporaryField);
    temporaryField.select();
    const copied = document.execCommand('copy');
    temporaryField.remove();
    return copied;
  };

  const showManualCopy = (value) => {
    if (!requestFallback || !requestPreview) return;
    requestPreview.value = value;
    requestFallback.hidden = false;
    requestPreview.focus();
    requestPreview.select();
  };

  const prepareRequest = () => {
    if (!validateRequest()) return null;
    const value = buildRequestText(getRequestData());
    requestFallback && (requestFallback.hidden = true);
    return value;
  };

  orderForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const requestText = prepareRequest();
    if (!requestText) return;

    // Open the chat synchronously from the user click to avoid popup blocking.
    window.open(TELEGRAM_URL, '_blank', 'noopener,noreferrer');

    try {
      const copied = await copyText(requestText);
      if (copied) {
        if (formStatus) formStatus.textContent = 'متن درخواست کپی شد. در گفت‌وگوی تلگرام MAKEIT3D آن را جای‌گذاری کنید و فایل‌ها را جداگانه پیوست کنید.';
      } else {
        showManualCopy(requestText);
        if (formStatus) formStatus.textContent = 'کپی خودکار در دسترس نیست؛ متن درخواست در کادر زیر انتخاب شده است. آن را کپی و در تلگرام جای‌گذاری کنید.';
      }
    } catch (error) {
      showManualCopy(requestText);
      if (formStatus) formStatus.textContent = 'کپی خودکار انجام نشد؛ متن درخواست را از کادر زیر کپی و در تلگرام جای‌گذاری کنید.';
    }
  });

  emailButton?.addEventListener('click', () => {
    const requestText = prepareRequest();
    if (!requestText) return;
    const subject = encodeURIComponent('درخواست سفارش جدید - MAKEIT3D');
    const body = encodeURIComponent(requestText);
    if (formStatus) formStatus.textContent = 'برنامه ایمیل باز می‌شود. فایل‌های انتخاب‌شده را پس از باز شدن پیام، دستی پیوست کنید.';
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  });

  copyButton?.addEventListener('click', async () => {
    const requestText = prepareRequest();
    if (!requestText) return;
    try {
      const copied = await copyText(requestText);
      if (copied) {
        if (formStatus) formStatus.textContent = 'متن درخواست کپی شد؛ اکنون می‌توانید آن را در تلگرام یا ایمیل جای‌گذاری کنید.';
      } else {
        showManualCopy(requestText);
        if (formStatus) formStatus.textContent = 'متن درخواست در کادر زیر قرار گرفت؛ آن را به‌صورت دستی کپی کنید.';
      }
    } catch (error) {
      showManualCopy(requestText);
      if (formStatus) formStatus.textContent = 'متن درخواست در کادر زیر قرار گرفت؛ آن را به‌صورت دستی کپی کنید.';
    }
  });

  currentYear && (currentYear.textContent = String(new Date().getFullYear()));

  // The canonical is explicitly configured for the published GitHub Pages URL.
  const canonicalUrl = 'https://latayefi.github.io/makeit3d-3d-printing-birjand/';
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = canonicalUrl;
  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.content = canonicalUrl;
})();
