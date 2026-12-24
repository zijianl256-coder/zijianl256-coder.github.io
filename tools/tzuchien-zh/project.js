const syncDescriptions = () => {
  const chinese = document.documentElement.lang === 'zh-CN';
  document.querySelectorAll('[data-alt-zh]').forEach((element) => {
    element.alt = chinese ? element.dataset.altZh : element.dataset.altEn;
  });
  document.querySelectorAll('[data-label-zh]').forEach((element) => {
    element.setAttribute('aria-label', chinese ? element.dataset.labelZh : element.dataset.labelEn);
  });
};

syncDescriptions();
new MutationObserver(syncDescriptions).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['lang'],
});
