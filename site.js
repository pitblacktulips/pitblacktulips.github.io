// The "Copy" button beside the early-access address. The button itself is plain: if this file never loads, the
// mailto: link still works. Each .getit block holds the address (.mail), a button (.copy) and a polite status line.
(function () {
  function select(el) {
    var range = document.createRange();
    range.selectNodeContents(el);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }
  document.querySelectorAll('.getit').forEach(function (box) {
    var button = box.querySelector('.copy');
    var address = box.querySelector('.mail');
    var status = box.querySelector('.copy-status');
    if (!button || !address || !status) return;
    var reset;
    function say(label, message) {
      button.textContent = label;
      status.textContent = '';
      // Clearing first makes a screen reader say the message again on a second press.
      setTimeout(function () {
        status.textContent = message;
      }, 40);
      clearTimeout(reset);
      reset = setTimeout(function () {
        button.textContent = 'Copy';
      }, 2500);
    }
    button.addEventListener('click', function () {
      var text = address.textContent.trim();
      var done =
        navigator.clipboard && navigator.clipboard.writeText
          ? navigator.clipboard.writeText(text)
          : Promise.reject(new Error('no clipboard'));
      done.then(
        function () {
          say('Copied', 'Address copied.');
        },
        function () {
          // The browser said no: select the address so it can be copied by hand.
          select(address);
          say('Copy', 'Couldn’t copy automatically. The address is selected: copy it from there.');
        },
      );
    });
  });
})();
