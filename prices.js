// Shows a visitor their own country's prices: dollars in the US, pounds in the UK. It goes by the time zone the device
// is set to, read here in the page: nothing is stored or sent. Anywhere else, or if this file never loads, the page
// keeps what's written in it, which is both prices. The words are beside each price, in data-us and data-uk (an empty
// one hides the line).
(function () {
  var US =
    /^(US\/.+|America\/(New_York|Detroit|Louisville|Kentucky\/.+|Indianapolis|Fort_Wayne|Knox_IN|Indiana\/.+|Chicago|Menominee|North_Dakota\/.+|Denver|Boise|Shiprock|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak|Atka)|Pacific\/Honolulu)$/;
  var UK = /^(GB|GB-Eire|Europe\/(London|Belfast|Jersey|Guernsey|Isle_of_Man))$/;
  var zone = '';
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch (e) {
    // An old browser that can't say: both prices stay.
  }
  var region = US.test(zone) ? 'us' : UK.test(zone) ? 'uk' : '';
  if (!region) return;
  document.querySelectorAll('[data-' + region + ']').forEach(function (el) {
    var words = el.getAttribute('data-' + region);
    if (words) el.textContent = words;
    else el.hidden = true;
  });
})();
