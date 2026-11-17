/* Makes account access explicit wherever a visitor first encounters CareConnect. */
(() => {
  const style = document.createElement('style');
  style.textContent = '.mc-auth-cta{margin-top:16px;display:flex;align-items:center;gap:10px;color:#647b80;font-size:13px}.mc-auth-cta button{font:inherit}.mc-auth-cta .mc-link{font-weight:800;color:#007d77;background:none;border:0;cursor:pointer;padding:0}.mc-auth-cta .mc-secondary{padding:8px 12px;font-size:13px}.mc-auth-divider{color:#98aaac}';
  document.head.appendChild(style);
  function enhance() {
    const headerButtons = document.querySelectorAll('.mc-nav button');
    headerButtons.forEach(button => {
      if (button.textContent.trim() === 'Log in') button.textContent = 'Sign in';
      if (button.textContent.trim() === 'Get started') button.textContent = 'Sign up';
    });
    const search = document.querySelector('#heroInput')?.closest('.mc-search');
    if (search && !document.querySelector('.mc-auth-cta')) {
      search.insertAdjacentHTML('afterend', '<div class="mc-auth-cta"><span>Already have an account?</span><button class="mc-link" id="homepage-signin">Sign in</button><span class="mc-auth-divider">or</span><button class="mc-secondary" id="homepage-signup">Create an account</button></div>');
      document.querySelector('#homepage-signin').onclick = () => window.MC.go('login');
      document.querySelector('#homepage-signup').onclick = () => window.MC.go('register');
    }
  }
  new MutationObserver(enhance).observe(document.querySelector('#app'), {childList:true,subtree:true});
  enhance();
})();
