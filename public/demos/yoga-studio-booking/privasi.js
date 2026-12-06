(function () {
  var lang = 'id';
  try { lang = localStorage.getItem('sanggaryoga-lang') || ((navigator.language || 'id').toLowerCase().indexOf('id') === 0 ? 'id' : 'en'); } catch (e) {}
  var t = document.getElementById('t');
  function apply() { document.documentElement.lang = lang; t.textContent = lang === 'id' ? 'EN' : 'ID'; }
  t.addEventListener('click', function () { lang = lang === 'id' ? 'en' : 'id'; try { localStorage.setItem('sanggaryoga-lang', lang); } catch (e) {} apply(); });
  apply();
})();
