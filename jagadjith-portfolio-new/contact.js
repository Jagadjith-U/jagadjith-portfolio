class ContactInvitation {
  constructor(section) {
    if (!section) return;
    this.section = section;
    this.copyButton = section.querySelector('.contact-copy');
    this.copyLabel = this.copyButton.querySelector('span');
    this.status = section.querySelector('.contact-copy-status');
    this.email = section.querySelector('.contact-email');
    this.resetTimer = null;
    this.copyButton.addEventListener('click', () => this.copyEmail());

    const observer = new IntersectionObserver((entries) => {
      section.classList.toggle('is-contact-visible', entries[0].isIntersecting);
    }, { root: document.querySelector('.homepage'), threshold: 0.15 });
    observer.observe(section);
  }

  async copyEmail() {
    window.clearTimeout(this.resetTimer);
    try {
      await navigator.clipboard.writeText(this.email.href.replace(/^mailto:/, ''));
      this.copyLabel.textContent = 'Copied';
      this.copyButton.classList.add('is-copied');
      this.status.textContent = 'Email address copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(this.email.querySelector('span'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      this.status.textContent = 'Copy the selected email address.';
    }
    this.resetTimer = window.setTimeout(() => {
      this.copyLabel.textContent = 'Copy email';
      this.copyButton.classList.remove('is-copied');
      this.status.textContent = '';
    }, 3200);
  }
}

new ContactInvitation(document.getElementById('contact'));
