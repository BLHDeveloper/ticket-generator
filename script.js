class AvatarUploadHandler {
  constructor() {
    this.dropZone = document.getElementById('drop-zone');
    this.fileInput = document.getElementById('avatar');
    this.uploadContent = document.getElementById('upload-content');
    this.previewContent = document.getElementById('preview-content');
    this.avatarPreview = document.getElementById('avatar-preview');
    this.btnRemove = document.getElementById('btn-remove');
    this.btnChange = document.getElementById('btn-change');
    this.hintMessage = document.getElementById('avatar-hint');
    this.infoIcon = this.hintMessage.querySelector('.icon-info');
    
    this.file = null;
    this.maxSize = 500 * 1024; // 500KB

    this.initEventListeners();
  }

  initEventListeners() {
    this.dropZone.addEventListener('click', (e) => {
      if (e.target !== this.btnRemove && e.target !== this.btnChange) {
        this.fileInput.click();
      }
    });
    this.dropZone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.fileInput.click();
      }
    });

    this.dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      this.dropZone.style.borderColor = 'var(--clr-neutral-300)';
    });

    this.dropZone.addEventListener('dragleave', () => {
      this.dropZone.style.borderColor = 'var(--clr-neutral-500)';
    });

    this.dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      this.dropZone.style.borderColor = 'var(--clr-neutral-500)';
      if (e.dataTransfer.files.length > 0) {
        this.handleFile(e.dataTransfer.files[0]);
      }
    });

    this.fileInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        this.handleFile(e.target.files[0]);
      }
    });

    this.btnRemove.addEventListener('click', (e) => {
      e.stopPropagation();
      this.removeFile();
    });

    this.btnChange.addEventListener('click', (e) => {
      e.stopPropagation();
      this.fileInput.click();
    });
  }

  handleFile(file) {
    if (!this.isValidFileType(file)) {
      this.showError('Please upload a valid JPG or PNG image.');
      return;
    }
    
    if (!this.isValidFileSize(file)) {
      this.showError('File too large. Please upload a photo under 500KB.');
      return;
    }

    this.clearError();
    this.file = file;
    this.showPreview();
  }

  isValidFileType(file) {
    return file.type === 'image/jpeg' || file.type === 'image/png';
  }

  isValidFileSize(file) {
    return file.size <= this.maxSize;
  }

  showPreview() {
    const reader = new FileReader();
    reader.onload = (e) => {
      this.avatarPreview.src = e.target.result;
      this.uploadContent.classList.add('hidden');
      this.previewContent.classList.remove('hidden');
    };
    reader.readAsDataURL(this.file);
  }

  removeFile() {
    this.file = null;
    this.fileInput.value = '';
    this.avatarPreview.src = '';
    this.uploadContent.classList.remove('hidden');
    this.previewContent.classList.add('hidden');
    this.clearError();
  }

  showError(message) {
    this.hintMessage.classList.add('error');
    this.hintMessage.querySelector('span').textContent = message;
    this.infoIcon.src = './assets/images/icon-info.svg'; 
    this.infoIcon.style.filter = 'invert(52%) sepia(82%) saturate(3025%) hue-rotate(345deg) brightness(101%) contrast(97%)';
  }

  clearError() {
    this.hintMessage.classList.remove('error');
    this.hintMessage.querySelector('span').textContent = 'Upload your photo (JPG or PNG, max size: 500KB).';
    this.infoIcon.style.filter = 'none';
  }

  getFileDataUrl() {
    return this.avatarPreview.src;
  }

  hasFile() {
    return this.file !== null;
  }
}

class FormValidator {
  constructor(form, avatarHandler) {
    this.form = form;
    this.avatarHandler = avatarHandler;
    this.inputs = {
      fullname: document.getElementById('fullname'),
      email: document.getElementById('email'),
      github: document.getElementById('github')
    };
    
    this.initValidation();
  }

  initValidation() {
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.validateAll()) {
        const formData = {
          avatar: this.avatarHandler.getFileDataUrl(),
          fullname: this.inputs.fullname.value.trim(),
          email: this.inputs.email.value.trim(),
          github: this.inputs.github.value.trim()
        };
        document.dispatchEvent(new CustomEvent('form-success', { detail: formData }));
      }
    });

    Object.values(this.inputs).forEach(input => {
      input.addEventListener('input', () => this.clearError(input));
    });
  }

  validateAll() {
    let isValid = true;

    if (!this.avatarHandler.hasFile()) {
      this.avatarHandler.showError('Please upload an avatar image.');
      isValid = false;
    }

    if (!this.validateRequired(this.inputs.fullname)) isValid = false;
    if (!this.validateEmail(this.inputs.email)) isValid = false;
    if (!this.validateRequired(this.inputs.github)) isValid = false;

    return isValid;
  }

  validateRequired(input) {
    if (input.value.trim() === '') {
      this.showError(input, 'This field is required');
      return false;
    }
    return true;
  }

  validateEmail(input) {
    if (input.value.trim() === '') {
      this.showError(input, 'This field is required');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(input.value.trim())) {
      this.showError(input, 'Please enter a valid email address');
      return false;
    }
    return true;
  }

  showError(input, message) {
    input.classList.add('error');
    const errorDiv = document.getElementById(`${input.id}-error`);
    errorDiv.innerHTML = `<img src="./assets/images/icon-info.svg" style="filter: invert(52%) sepia(82%) saturate(3025%) hue-rotate(345deg) brightness(101%) contrast(97%)" alt=""> <span>${message}</span>`;
    errorDiv.classList.add('active');
  }

  clearError(input) {
    input.classList.remove('error');
    const errorDiv = document.getElementById(`${input.id}-error`);
    errorDiv.textContent = '';
    errorDiv.classList.remove('active');
  }
}

class TicketGenerator {
  constructor() {
    this.formSection = document.getElementById('form-section');
    this.ticketSection = document.getElementById('ticket-section');
    
    // Display elements
    this.displayName = document.getElementById('ticket-name-display');
    this.displayEmail = document.getElementById('ticket-email-display');
    this.ticketAvatar = document.getElementById('ticket-avatar');
    this.ticketFullName = document.getElementById('ticket-fullname');
    this.ticketGithub = document.getElementById('ticket-github');
    this.ticketNumber = document.getElementById('ticket-number');

    this.initListener();
  }

  initListener() {
    document.addEventListener('form-success', (e) => {
      this.generateTicket(e.detail);
    });
  }

  generateTicket(data) {
    // Populate data
    this.displayName.textContent = data.fullname;
    this.displayEmail.textContent = data.email;
    this.ticketAvatar.src = data.avatar;
    this.ticketFullName.textContent = data.fullname;
    
    // Ensure github handle starts with @
    const githubHandle = data.github.startsWith('@') ? data.github : `@${data.github}`;
    this.ticketGithub.textContent = githubHandle;

    // Generate random ticket number
    const randomNum = Math.floor(Math.random() * 90000) + 10000;
    this.ticketNumber.textContent = `#${randomNum}`;

    // Switch views
    this.formSection.classList.remove('active');
    this.ticketSection.classList.add('active');
  }
}

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  const avatarHandler = new AvatarUploadHandler();
  const form = document.getElementById('ticket-form');
  new FormValidator(form, avatarHandler);
  new TicketGenerator();
});
