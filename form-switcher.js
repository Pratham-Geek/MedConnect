(() => {
  const css = document.createElement('style');
  css.textContent = '.mc-form-switch{margin:16px 0 0;text-align:center;color:#60747a;font-size:13px}.mc-form-switch button{border:0;background:none;color:#007d77;font-weight:800;cursor:pointer;padding:0}';
  document.head.appendChild(css);
  function addSwitch() {
    const form = document.querySelector('.mc-form');
    const isLogin = document.querySelector('.mc-kicker')?.textContent.trim() === 'WELCOME BACK';
    if (form && isLogin && !form.querySelector('.mc-form-switch')) {
      form.insertAdjacentHTML('beforeend', '<p class="mc-form-switch">New to CareConnect? <button type="button" id="form-signup">Create an account</button></p>');
      document.querySelector('#form-signup').onclick = () => window.MC.go('register');
    }
  }
  new MutationObserver(addSwitch).observe(document.querySelector('#app'), {childList:true,subtree:true});
  addSwitch();
})();
