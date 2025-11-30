class CrewConnect {
  constructor() {
    this.currentPage = 'signin';
    this.currentUser = null;
    this.token = localStorage.getItem('token');
    this.apiUrl = 'http://localhost:3000/api';
    this.profileStorageKey = 'crewconnectProfile';
    this.messagesStorageKey = 'crewconnectMessages';
    this.userProfile = this.loadProfile();
    this.currentConversation = null;
    this.init();
  }

  async init() {
    this.setupNavigation();
    this.setupForms();
    this.setupVerificationControls();
    this.setupProfileEditor();
    this.setupMessaging();
    this.setupLogout();
    this.renderPortfolio();
    
    // Check for email verification token in URL
    const urlParams = new URLSearchParams(window.location.search);
    const verificationToken = urlParams.get('token');
    const resetToken = urlParams.get('resetToken');
    
    if (verificationToken) {
      await this.verifyEmail(verificationToken);
      // Clean URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (resetToken) {
      // Show reset password page if reset token is in URL
      this.showPage('resetpassword');
      // Update URL to use 'token' parameter for consistency
      window.history.replaceState({}, document.title, `${window.location.pathname}?token=${resetToken}`);
    }
    
    // Check if user is already logged in
    if (this.token) {
      try {
        const user = await this.getCurrentUser();
        if (user) {
          this.currentUser = user;
          this.updatePortfolioName();
          this.updateVerificationStatus();
          this.showPage('dashboard');
          
          // Show verification reminder if not verified
          if (!user.emailVerified) {
            setTimeout(() => {
              this.showVerificationReminder();
            }, 1000);
          }
          return;
        }
      } catch (error) {
        console.error('Failed to get current user:', error);
        localStorage.removeItem('token');
        this.token = null;
      }
    }
    
    this.showPage('signin');
  }

  setupNavigation() {
    document.querySelectorAll('[data-page]').forEach(element => {
      element.addEventListener('click', (e) => {
        e.preventDefault();
        const page = element.getAttribute('data-page');
        this.showPage(page);
      });
    });

    document.querySelectorAll('.logo').forEach(logo => {
      logo.addEventListener('click', () => {
        this.showPage(this.currentUser ? 'dashboard' : 'signin');
      });
    });
  }

  showPage(pageName) {
    document.querySelectorAll('.page').forEach(page => {
      page.classList.remove('active');
    });

    const page = document.getElementById(pageName);
    if (page) {
      page.classList.add('active');
      this.currentPage = pageName;
    }

    document.querySelectorAll('.nav-links a').forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('data-page') === pageName) {
        link.classList.add('active');
      }
    });

    const mainNav = document.getElementById('mainNav');
    const authNav = document.getElementById('authNav');

    const isAuthPage = pageName === 'signin' || pageName === 'signup' || pageName === 'forgotpassword' || pageName === 'resetpassword';
    if (isAuthPage) {
      if (mainNav) mainNav.style.display = 'none';
      if (authNav) authNav.style.display = 'flex';
    } else {
      if (mainNav) mainNav.style.display = 'flex';
      if (authNav) authNav.style.display = 'none';
    }

    const authBackground = document.getElementById('authBackground');
    if (authBackground) {
      authBackground.classList.toggle('active', isAuthPage);
    }

    // Update user-specific content when navigating to portfolio
    if (pageName === 'portfolio') {
      this.updatePortfolioName();
      this.renderPortfolio();
    }

    // Update messages page
    if (pageName === 'messages') {
      this.renderConversations();
      this.updateMessageBadge();
    }

    // Update leaderboard page
    if (pageName === 'leaderboard') {
      this.renderLeaderboard();
    }

    // Update dashboard page
    if (pageName === 'dashboard') {
      this.loadUserProjects();
    }

    window.scrollTo(0, 0);
  }

  setupForms() {
    // Forgot password link
    const forgotPasswordLink = document.getElementById('forgotPasswordLink');
    if (forgotPasswordLink) {
      forgotPasswordLink.addEventListener('click', (e) => {
        e.preventDefault();
        this.showPage('forgotpassword');
      });
    }

    // Forgot password form
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    if (forgotPasswordForm) {
      forgotPasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('forgotPasswordEmail').value;

        if (!this.validateEmail(email)) {
          this.showNotification('Invalid email format', 'error');
          return;
        }

        try {
          const response = await fetch(`${this.apiUrl}/auth/forgot-password`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email }),
          });

          const data = await response.json();

          if (response.ok) {
            this.showNotification(data.message || 'Password reset link sent to your email!', 'success');
            forgotPasswordForm.reset();
            setTimeout(() => {
              this.showPage('signin');
            }, 2000);
          } else {
            this.showNotification(data.error || 'Failed to send reset link', 'error');
          }
        } catch (error) {
          console.error('Forgot password error:', error);
          this.showNotification('Connection error. Please check if the server is running.', 'error');
        }
      });
    }

    // Reset password form
    const resetPasswordForm = document.getElementById('resetPasswordForm');
    if (resetPasswordForm) {
      resetPasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const newPassword = document.getElementById('resetPasswordNew').value;
        const confirmPassword = document.getElementById('resetPasswordConfirm').value;

        if (newPassword.length < 6) {
          this.showNotification('Password must be at least 6 characters', 'error');
          return;
        }

        if (newPassword !== confirmPassword) {
          this.showNotification('Passwords do not match', 'error');
          return;
        }

        // Get token from URL
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get('token');

        if (!token) {
          this.showNotification('Invalid or missing reset token', 'error');
          return;
        }

        try {
          const response = await fetch(`${this.apiUrl}/auth/reset-password`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ token, password: newPassword }),
          });

          const data = await response.json();

          if (response.ok) {
            this.showNotification(data.message || 'Password reset successfully!', 'success');
            resetPasswordForm.reset();
            // Clean URL
            window.history.replaceState({}, document.title, window.location.pathname);
            setTimeout(() => {
              this.showPage('signin');
            }, 2000);
          } else {
            this.showNotification(data.error || 'Failed to reset password', 'error');
          }
        } catch (error) {
          console.error('Reset password error:', error);
          this.showNotification('Connection error. Please check if the server is running.', 'error');
        }
      });
    }

    const signinForm = document.getElementById('signinForm');
    if (signinForm) {
      signinForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('signinEmail').value;
        const password = document.getElementById('signinPassword').value;

        if (!this.validateEmail(email)) {
          this.showNotification('Invalid email format', 'error');
          return;
        }

        if (password.length < 6) {
          this.showNotification('Password must be at least 6 characters', 'error');
          return;
        }

        try {
          const response = await fetch(`${this.apiUrl}/auth/signin`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
          });

          const data = await response.json();

          if (response.ok) {
            this.token = data.token;
            localStorage.setItem('token', this.token);
            this.currentUser = data.user;
            this.updatePortfolioName();
            this.updateVerificationStatus();
            this.renderPortfolio();
            this.updateMessageBadge();
            this.updateLeaderboardData();
            this.loadUserProjects();
            this.showPage('dashboard');
            this.showNotification('Welcome back!', 'success');
            signinForm.reset();
          } else {
            this.showNotification(data.error || 'Sign in failed', 'error');
          }
        } catch (error) {
          console.error('Sign in error:', error);
          this.showNotification('Connection error. Please check if the server is running.', 'error');
        }
      });
    }

    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
      signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('signupConfirmPassword').value;

        if (!this.validateEmail(email)) {
          this.showNotification('Invalid email format', 'error');
          return;
        }

        if (password.length < 6) {
          this.showNotification('Password must be at least 6 characters', 'error');
          return;
        }

        if (password !== confirmPassword) {
          this.showNotification('Passwords do not match', 'error');
          return;
        }

        try {
          const response = await fetch(`${this.apiUrl}/auth/signup`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, email, password }),
          });

          const data = await response.json();

          if (response.ok) {
            this.token = data.token;
            localStorage.setItem('token', this.token);
            this.currentUser = data.user;
            this.updatePortfolioName();
            this.updateVerificationStatus();
            this.renderPortfolio();
            this.updateMessageBadge();
            this.updateLeaderboardData();
            this.loadUserProjects();
            this.showPage('dashboard');
            this.showNotification(
              data.message || `Account created! We've sent a verification link to ${email}.`,
              'success'
            );
            signupForm.reset();
            
            // Show verification reminder if email not verified
            if (!data.user.emailVerified) {
              setTimeout(() => {
                this.showNotification('Please verify your email. Check your inbox!', 'error');
              }, 2000);
            }
          } else {
            this.showNotification(data.error || 'Sign up failed', 'error');
          }
        } catch (error) {
          console.error('Sign up error:', error);
          this.showNotification('Connection error. Please check if the server is running.', 'error');
        }
      });
    }

    const projectForm = document.getElementById('projectForm');
    if (projectForm) {
      projectForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Check if user is logged in
        if (!this.token) {
          this.showNotification('Please sign in to create a project', 'error');
          this.showPage('signin');
          return;
        }

        // Get form values
        const name = document.getElementById('projectName')?.value?.trim();
        const description = document.getElementById('projectDescription')?.value?.trim();
        const category = document.getElementById('projectCategory')?.value;
        const techStack = document.getElementById('projectTechStack')?.value?.trim() || '';
        const teamSizeNeeded = document.getElementById('projectTeamSize')?.value;
        const duration = document.getElementById('projectDuration')?.value;

        // Validation
        if (!name || !description || !category || !teamSizeNeeded || !duration) {
          this.showNotification('Please fill in all required fields', 'error');
          return;
        }

        try {
          const response = await fetch(`${this.apiUrl}/projects`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${this.token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              name,
              description,
              category,
              techStack,
              teamSizeNeeded: parseInt(teamSizeNeeded),
              duration,
            }),
          });

          const data = await response.json();

          if (response.ok) {
            this.showNotification(data.message || 'Project created successfully!', 'success');
            projectForm.reset();
            // Refresh dashboard to show new project
            this.loadUserProjects();
            setTimeout(() => {
              this.showPage('dashboard');
            }, 1500);
          } else {
            this.showNotification(data.error || 'Failed to create project', 'error');
          }
        } catch (error) {
          console.error('Create project error:', error);
          this.showNotification('Connection error. Please check if the server is running.', 'error');
        }
      });
    }

    const chatForm = document.getElementById('chatForm');
    if (chatForm) {
      chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('chatInput');
        const message = input.value.trim();

        if (message) {
          this.addChatMessage('You', message);
          input.value = '';

          setTimeout(() => {
            const responses = [
              'Great idea! Let me work on that.',
              'I agree! That would improve our project.',
              'Let\'s discuss this in our next meeting.',
              'Thanks for the update!'
            ];
            const randomResponse = responses[Math.floor(Math.random() * responses.length)];
            this.addChatMessage('Team Member', randomResponse);
          }, 1000);
        }
      });
    }

    const fileUpload = document.getElementById('fileUpload');
    if (fileUpload) {
      fileUpload.addEventListener('change', (e) => {
        const files = e.target.files;
        if (files.length > 0) {
          this.showNotification(`Uploaded: ${files[0].name}`, 'success');
        }
      });
    }

    this.setupKanbanDragDrop();
  }

  setupVerificationControls() {
    const resendBtn = document.getElementById('verificationResendBtn');
    if (!resendBtn) {
      return;
    }

    resendBtn.addEventListener('click', async () => {
      if (resendBtn.disabled) {
        return;
      }

      const defaultText = 'Resend verification email';
      resendBtn.disabled = true;
      resendBtn.textContent = 'Sending...';

      const success = await this.resendVerificationEmail();

      if (success) {
        resendBtn.textContent = 'Email sent!';
        setTimeout(() => {
          resendBtn.textContent = defaultText;
          resendBtn.disabled = false;
        }, 2000);
      } else {
        resendBtn.textContent = defaultText;
        resendBtn.disabled = false;
      }
    });
  }

  updateVerificationStatus() {
    const card = document.getElementById('verificationCard');
    const emailEl = document.getElementById('verificationStatusEmail');
    const messageEl = document.getElementById('verificationStatusMessage');
    const badgeEl = document.getElementById('verificationStatusBadge');
    const resendBtn = document.getElementById('verificationResendBtn');

    if (!card) {
      return;
    }

    if (!this.currentUser) {
      card.style.display = 'none';
      return;
    }

    card.style.display = 'block';

    if (emailEl && this.currentUser.email) {
      emailEl.textContent = this.currentUser.email;
    }

    if (this.currentUser.emailVerified) {
      if (badgeEl) {
        badgeEl.textContent = 'Verified';
        badgeEl.classList.remove('badge-pink');
        badgeEl.classList.add('badge-green');
      }
      if (messageEl) {
        messageEl.textContent = 'Your email is verified. You now have full access to CrewConnect.';
      }
      if (resendBtn) {
        resendBtn.style.display = 'none';
      }
    } else {
      if (badgeEl) {
        badgeEl.textContent = 'Pending verification';
        badgeEl.classList.remove('badge-green');
        badgeEl.classList.add('badge-pink');
      }
      if (messageEl) {
        messageEl.textContent = 'Check your inbox (and spam folder) for the verification link. Need a fresh one? Click below to resend.';
      }
      if (resendBtn) {
        resendBtn.style.display = 'block';
        resendBtn.disabled = false;
        resendBtn.textContent = 'Resend verification email';
      }
    }
  }

  addChatMessage(user, message) {
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
      const messageEl = document.createElement('div');
      messageEl.className = 'message';
      messageEl.innerHTML = `
        <div class="message-user">${user}</div>
        <div>${message}</div>
      `;
      chatMessages.appendChild(messageEl);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }
  }

  setupKanbanDragDrop() {
    const cards = document.querySelectorAll('.kanban-card');

    cards.forEach(card => {
      card.setAttribute('draggable', 'true');

      card.addEventListener('dragstart', (e) => {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', card.innerHTML);
        card.style.opacity = '0.4';
      });

      card.addEventListener('dragend', () => {
        card.style.opacity = '1';
      });
    });

    const columns = document.querySelectorAll('.kanban-column');

    columns.forEach(column => {
      column.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
      });

      column.addEventListener('drop', (e) => {
        e.preventDefault();
        const data = e.dataTransfer.getData('text/html');
        const newCard = document.createElement('div');
        newCard.className = 'kanban-card';
        newCard.setAttribute('draggable', 'true');
        newCard.innerHTML = data;
        column.appendChild(newCard);
        this.setupKanbanDragDrop();
        this.showNotification('Task moved!', 'success');
      });
    });
  }

  async getCurrentUser() {
    try {
      const response = await fetch(`${this.apiUrl}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        return data.user;
      } else {
        throw new Error('Failed to get user');
      }
    } catch (error) {
      console.error('Get current user error:', error);
      throw error;
    }
  }

  updatePortfolioName() {
    const portfolioNameElement = document.getElementById('portfolioUserName');
    if (!portfolioNameElement) {
      return;
    }

    const profileName = this.userProfile?.name?.trim();
    const fallbackName = profileName || this.currentUser?.name?.trim() || 'Add your name';
    const hasCustomName = Boolean(profileName || this.currentUser?.name);
    this.setTextWithPlaceholder(portfolioNameElement, fallbackName, 'Add your name', hasCustomName);
  }

  async verifyEmail(token) {
    try {
      const response = await fetch(`${this.apiUrl}/auth/verify-email?token=${token}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (response.ok) {
        this.showNotification('Email verified successfully!', 'success');
        // Update current user if logged in
        if (this.currentUser) {
          this.currentUser.emailVerified = true;
          this.updateVerificationStatus();
        }
      } else {
        this.showNotification(data.error || 'Email verification failed', 'error');
      }
    } catch (error) {
      console.error('Email verification error:', error);
      this.showNotification('Error verifying email. Please try again.', 'error');
    }
  }

  async resendVerificationEmail() {
    if (!this.token) {
      this.showNotification('Please sign in first', 'error');
      return false;
    }

    try {
      const response = await fetch(`${this.apiUrl}/auth/resend-verification`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (response.ok) {
        const targetEmail = this.currentUser?.email ? ` ${this.currentUser.email}` : '';
        this.showNotification(`Verification email sent! Please check${targetEmail ? ` ${targetEmail}` : ' your inbox'}.`, 'success');
        return true;
      } else {
        this.showNotification(data.error || 'Failed to send verification email', 'error');
        return false;
      }
    } catch (error) {
      console.error('Resend verification error:', error);
      this.showNotification('Error sending verification email', 'error');
      return false;
    }
  }

  showVerificationReminder() {
    const reminder = document.createElement('div');
    reminder.className = 'verification-reminder';
    reminder.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(255, 165, 0, 0.2);
      border: 1px solid #ffa500;
      color: #ffa500;
      padding: 1rem 2rem;
      border-radius: 10px;
      box-shadow: 0 0 20px rgba(255, 165, 0, 0.3);
      z-index: 10001;
      max-width: 500px;
      text-align: center;
    `;
    reminder.innerHTML = `
      <div style="margin-bottom: 0.5rem;">
        <strong>⚠️ Email Not Verified</strong>
      </div>
      <div style="font-size: 0.9rem; margin-bottom: 1rem;">
        Please verify your email address to access all features.
      </div>
      <button id="resendVerificationBtn" style="
        background: #ffa500;
        color: #0a0f1f;
        border: none;
        padding: 0.5rem 1.5rem;
        border-radius: 5px;
        cursor: pointer;
        font-weight: bold;
        margin-right: 0.5rem;
      ">Resend Email</button>
      <button id="dismissVerificationBtn" style="
        background: transparent;
        color: #ffa500;
        border: 1px solid #ffa500;
        padding: 0.5rem 1.5rem;
        border-radius: 5px;
        cursor: pointer;
      ">Dismiss</button>
    `;

    document.body.appendChild(reminder);

    // Add event listeners
    document.getElementById('resendVerificationBtn').addEventListener('click', () => {
      this.resendVerificationEmail();
      reminder.remove();
    });

    document.getElementById('dismissVerificationBtn').addEventListener('click', () => {
      reminder.remove();
    });
  }

  setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        this.logout();
      });
    }
  }

  logout() {
    this.token = null;
    this.currentUser = null;
    localStorage.removeItem('token');
    this.updateVerificationStatus();
    this.renderPortfolio();
    this.showPage('signin');
    this.showNotification('Logged out successfully', 'success');
  }

  validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 100px;
      right: 20px;
      background: ${type === 'success' ? 'rgba(138, 255, 0, 0.2)' : 'rgba(255, 0, 127, 0.2)'};
      border: 1px solid ${type === 'success' ? '#8aff00' : '#ff007f'};
      color: ${type === 'success' ? '#8aff00' : '#ff007f'};
      padding: 1rem 2rem;
      border-radius: 10px;
      box-shadow: 0 0 20px ${type === 'success' ? 'rgba(138, 255, 0, 0.3)' : 'rgba(255, 0, 127, 0.3)'};
      z-index: 10000;
      animation: slideIn 0.3s;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  setupProfileEditor() {
    const panel = document.getElementById('editProfilePanel');
    const form = document.getElementById('profileForm');
    const editBtn = document.getElementById('editProfileBtn');
    if (!panel || !form || !editBtn) {
      return;
    }

    const closeBtn = document.getElementById('closeProfilePanel');
    const cancelBtn = document.getElementById('cancelProfileEdit');
    const photoInput = document.getElementById('profilePhotoInput');
    const cameraBtn = document.getElementById('cameraBtn');
    const photoPreview = document.getElementById('profilePhotoPreview');
    const photoPreviewImg = document.getElementById('profilePhotoPreviewImg');
    const removePhotoBtn = document.getElementById('removePhotoBtn');

    const openPanel = () => {
      this.populateProfileForm();
      panel.classList.add('open');
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    editBtn.addEventListener('click', () => {
      if (panel.classList.contains('open')) {
        panel.classList.remove('open');
      } else {
        openPanel();
      }
    });

    closeBtn?.addEventListener('click', () => {
      panel.classList.remove('open');
    });

    cancelBtn?.addEventListener('click', () => {
      panel.classList.remove('open');
      this.populateProfileForm();
    });

    // Handle photo upload from file input
    if (photoInput) {
      photoInput.addEventListener('change', (e) => {
        this.handlePhotoFile(e.target.files[0]);
      });
    }

    // Handle camera button click - opens camera directly
    if (cameraBtn) {
      cameraBtn.addEventListener('click', () => {
        if (photoInput) {
          // Create a temporary file input with camera capture
          const tempInput = document.createElement('input');
          tempInput.type = 'file';
          tempInput.accept = 'image/*';
          tempInput.capture = 'user'; // Use front-facing camera
          tempInput.style.display = 'none';
          document.body.appendChild(tempInput);
          
          tempInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
              this.handlePhotoFile(file);
              // Also update the main input for consistency
              const dataTransfer = new DataTransfer();
              dataTransfer.items.add(file);
              photoInput.files = dataTransfer.files;
            }
            document.body.removeChild(tempInput);
          });
          
          tempInput.click();
        }
      });
    }

    // Handle photo removal
    if (removePhotoBtn) {
      removePhotoBtn.addEventListener('click', () => {
        if (photoInput) {
          photoInput.value = '';
        }
        if (photoPreviewImg) {
          photoPreviewImg.src = '';
        }
        if (photoPreview) {
          photoPreview.style.display = 'none';
        }
        // Also remove from profile data
        if (this.userProfile) {
          this.userProfile.photo = '';
          this.saveProfile();
        }
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.userProfile = this.getProfileFormData();
      this.saveProfile();
      this.renderPortfolio();
      this.updateLeaderboardData();
      panel.classList.remove('open');
      this.showNotification('Portfolio updated successfully!', 'success');
    });

    this.populateProfileForm();
  }

  handlePhotoFile(file) {
    if (!file) return;

    const photoInput = document.getElementById('profilePhotoInput');
    const photoPreviewImg = document.getElementById('profilePhotoPreviewImg');
    const photoPreview = document.getElementById('profilePhotoPreview');

    // Check file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      this.showNotification('Image size must be less than 5MB', 'error');
      if (photoInput) photoInput.value = '';
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      this.showNotification('Please select a valid image file', 'error');
      if (photoInput) photoInput.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Image = event.target.result;
      if (photoPreviewImg) {
        photoPreviewImg.src = base64Image;
      }
      if (photoPreview) {
        photoPreview.style.display = 'block';
      }
    };
    reader.onerror = () => {
      this.showNotification('Error reading image file', 'error');
      if (photoInput) photoInput.value = '';
    };
    reader.readAsDataURL(file);
  }

  populateProfileForm() {
    const profile = this.userProfile || this.getDefaultProfile();
    const profileNameInput = document.getElementById('profileNameInput');
    const titleInput = document.getElementById('profileTitleInput');
    const bioInput = document.getElementById('profileBioInput');
    const skillsInput = document.getElementById('profileSkillsInput');
    const projectsInput = document.getElementById('profileProjectsInput');
    const achievementsInput = document.getElementById('profileAchievementsInput');
    const githubInput = document.getElementById('profileGithubInput');
    const linkedinInput = document.getElementById('profileLinkedinInput');
    const photoInput = document.getElementById('profilePhotoInput');
    const photoPreview = document.getElementById('profilePhotoPreview');
    const photoPreviewImg = document.getElementById('profilePhotoPreviewImg');

    if (profileNameInput) {
      profileNameInput.value = profile.name || this.currentUser?.name || '';
    }
    if (titleInput) {
      titleInput.value = profile.title || '';
    }
    if (bioInput) {
      bioInput.value = profile.bio || '';
    }
    if (skillsInput) {
      skillsInput.value = (profile.skills || []).join(', ');
    }
    if (projectsInput) {
      projectsInput.value = this.formatProjectsForInput(profile.projects);
    }
    if (achievementsInput) {
      achievementsInput.value = this.formatAchievementsForInput(profile.achievements);
    }
    if (githubInput) {
      githubInput.value = profile.github || '';
    }
    if (linkedinInput) {
      linkedinInput.value = profile.linkedin || '';
    }
    
    // Handle profile photo
    if (photoInput) {
      photoInput.value = ''; // Reset file input
    }
    if (profile.photo) {
      if (photoPreviewImg) {
        photoPreviewImg.src = profile.photo;
      }
      if (photoPreview) {
        photoPreview.style.display = 'block';
      }
    } else {
      if (photoPreview) {
        photoPreview.style.display = 'none';
      }
    }
  }

  getProfileFormData() {
    const name = document.getElementById('profileNameInput')?.value?.trim() || '';
    const title = document.getElementById('profileTitleInput')?.value?.trim() || '';
    const bio = document.getElementById('profileBioInput')?.value?.trim() || '';
    const skillsInput = document.getElementById('profileSkillsInput')?.value || '';
    const projectsRaw = document.getElementById('profileProjectsInput')?.value || '';
    const achievementsRaw = document.getElementById('profileAchievementsInput')?.value || '';
    const github = document.getElementById('profileGithubInput')?.value?.trim() || '';
    const linkedin = document.getElementById('profileLinkedinInput')?.value?.trim() || '';
    const photoPreviewImg = document.getElementById('profilePhotoPreviewImg');
    const photo = photoPreviewImg?.src || this.userProfile?.photo || '';

    const skills = skillsInput
      .split(',')
      .map(skill => skill.trim())
      .filter(Boolean);

    return {
      name,
      title,
      bio,
      skills,
      projects: this.parseProjectsInput(projectsRaw),
      achievements: this.parseAchievementsInput(achievementsRaw),
      github,
      linkedin,
      photo,
    };
  }

  renderPortfolio() {
    const profile = this.userProfile || this.getDefaultProfile();
    this.updatePortfolioName();

    // Render profile photo
    this.renderPortfolioPhoto(profile.photo);

    this.setTextWithPlaceholder(
      document.getElementById('portfolioUserTitle'),
      profile.title?.trim(),
      'Add your role or headline'
    );

    this.setTextWithPlaceholder(
      document.getElementById('portfolioUserBio'),
      profile.bio?.trim(),
      'Share a short summary about your work and goals.'
    );

    this.renderPortfolioSkills(profile.skills);
    this.renderPortfolioSocialLinks(profile.github, profile.linkedin);

    this.renderPortfolioProjects(profile.projects);
    this.renderPortfolioAchievements(profile.achievements);
  }

  renderPortfolioPhoto(photoUrl) {
    const photoImg = document.getElementById('portfolioPhoto');
    const photoPlaceholder = document.getElementById('portfolioPhotoPlaceholder');

    if (photoUrl && photoImg && photoPlaceholder) {
      photoImg.src = photoUrl;
      photoImg.style.display = 'block';
      photoPlaceholder.style.display = 'none';
    } else if (photoImg && photoPlaceholder) {
      photoImg.style.display = 'none';
      photoPlaceholder.style.display = 'flex';
    }
  }

  renderPortfolioSkills(skills = []) {
    const container = document.getElementById('portfolioSkillBadges');
    if (!container) {
      return;
    }

    container.innerHTML = '';
    if (!skills.length) {
      container.textContent = 'Add skills to display them here.';
      container.classList.add('placeholder-text');
      return;
    }

    container.classList.remove('placeholder-text');
    skills.forEach((skill, index) => {
      const badge = document.createElement('span');
      const badgeClasses = ['badge'];
      if (index % 3 === 0) {
        badgeClasses.push('badge-cyan');
      } else if (index % 3 === 1) {
        badgeClasses.push('badge-pink');
      } else {
        badgeClasses.push('badge-green');
      }
      badge.className = badgeClasses.join(' ');
      badge.textContent = skill;
      container.appendChild(badge);
    });
  }

  renderPortfolioSocialLinks(github = '', linkedin = '') {
    const container = document.getElementById('portfolioSocialLinks');
    if (!container) {
      return;
    }

    container.innerHTML = '';
    
    if (!github && !linkedin) {
      return;
    }

    const linksContainer = document.createElement('div');
    linksContainer.style.display = 'flex';
    linksContainer.style.gap = '1rem';
    linksContainer.style.flexWrap = 'wrap';
    linksContainer.style.alignItems = 'center';

    if (github) {
      const githubLink = document.createElement('a');
      githubLink.href = github;
      githubLink.target = '_blank';
      githubLink.rel = 'noopener noreferrer';
      githubLink.className = 'btn btn-secondary';
      githubLink.style.textDecoration = 'none';
      githubLink.style.display = 'inline-flex';
      githubLink.style.alignItems = 'center';
      githubLink.style.gap = '0.5rem';
      githubLink.innerHTML = '🔗 GitHub';
      linksContainer.appendChild(githubLink);
    }

    if (linkedin) {
      const linkedinLink = document.createElement('a');
      linkedinLink.href = linkedin;
      linkedinLink.target = '_blank';
      linkedinLink.rel = 'noopener noreferrer';
      linkedinLink.className = 'btn btn-secondary';
      linkedinLink.style.textDecoration = 'none';
      linkedinLink.style.display = 'inline-flex';
      linkedinLink.style.alignItems = 'center';
      linkedinLink.style.gap = '0.5rem';
      linkedinLink.innerHTML = '💼 LinkedIn';
      linksContainer.appendChild(linkedinLink);
    }

    container.appendChild(linksContainer);
  }

  renderPortfolioProjects(projects = []) {
    const container = document.getElementById('portfolioProjects');
    if (!container) {
      return;
    }

    container.innerHTML = '';
    if (!projects.length) {
      const placeholder = document.createElement('div');
      placeholder.className = 'glass-card placeholder-card';
      placeholder.innerHTML = '<p class="placeholder-text">No projects yet. Use "Edit Profile" to add your work.</p>';
      container.appendChild(placeholder);
      return;
    }

    projects.forEach(project => {
      const card = document.createElement('div');
      card.className = 'glass-card portfolio-card';

      const titleEl = document.createElement('h3');
      titleEl.textContent = project.title;
      card.appendChild(titleEl);

      if (project.description) {
        const desc = document.createElement('p');
        desc.style.color = 'var(--text-secondary)';
        desc.style.margin = '1rem 0';
        desc.textContent = project.description;
        card.appendChild(desc);
      }

      if (project.stack?.length) {
        const stackWrap = document.createElement('div');
        stackWrap.style.margin = '1rem 0';
        project.stack.forEach((tech, index) => {
          const badge = document.createElement('span');
          const badgeClasses = ['badge'];
          if (index % 3 === 0) {
            badgeClasses.push('badge-cyan');
          } else if (index % 3 === 1) {
            badgeClasses.push('badge-pink');
          } else {
            badgeClasses.push('badge-green');
          }
          badge.className = badgeClasses.join(' ');
          badge.textContent = tech;
          stackWrap.appendChild(badge);
        });
        card.appendChild(stackWrap);
      }

      if (project.role) {
        const details = document.createElement('p');
        details.style.fontSize = '0.9rem';
        details.innerHTML = `<strong>Focus:</strong> ${project.role}`;
        card.appendChild(details);
      }

      container.appendChild(card);
    });
  }

  renderPortfolioAchievements(achievements = []) {
    const container = document.getElementById('portfolioAchievements');
    if (!container) {
      return;
    }

    container.innerHTML = '';
    if (!achievements.length) {
      const placeholder = document.createElement('div');
      placeholder.className = 'glass-card placeholder-card';
      placeholder.style.textAlign = 'center';
      placeholder.innerHTML = '<p class="placeholder-text">Showcase awards, milestones, or impact once you add them.</p>';
      container.appendChild(placeholder);
      return;
    }

    achievements.forEach(text => {
      const card = document.createElement('div');
      card.className = 'glass-card';
      card.style.textAlign = 'center';
      const achievement = document.createElement('p');
      achievement.style.color = 'var(--text-secondary)';
      achievement.textContent = text;
      card.appendChild(achievement);
      container.appendChild(card);
    });
  }

  setTextWithPlaceholder(element, value, placeholderText, hasValueOverride) {
    if (!element) {
      return;
    }

    const hasValue =
      typeof hasValueOverride === 'boolean'
        ? hasValueOverride
        : Boolean(value && value.length);

    if (hasValue) {
      element.textContent = value;
      element.classList.remove('placeholder-text');
    } else {
      element.textContent = placeholderText;
      element.classList.add('placeholder-text');
    }
  }

  parseProjectsInput(raw) {
    return raw
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => {
        const [title = '', description = '', stack = '', role = ''] = line
          .split('|')
          .map(part => part.trim());
        if (!title) {
          return null;
        }
        const stackList = stack
          ? stack.split(',').map(item => item.trim()).filter(Boolean)
          : [];
        return {
          title,
          description,
          stack: stackList,
          role,
        };
      })
      .filter(Boolean);
  }

  formatProjectsForInput(projects = []) {
    if (!projects.length) {
      return '';
    }
    return projects
      .map(project => {
        const stackText = Array.isArray(project.stack) ? project.stack.join(', ') : '';
        return [project.title || '', project.description || '', stackText, project.role || '']
          .map(section => section || '')
          .join(' | ');
      })
      .join('\n');
  }

  parseAchievementsInput(raw) {
    return raw
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean);
  }

  formatAchievementsForInput(achievements = []) {
    if (!achievements.length) {
      return '';
    }
    return achievements.join('\n');
  }

  loadProfile() {
    try {
      const stored = localStorage.getItem(this.profileStorageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...this.getDefaultProfile(),
          ...parsed,
          skills: Array.isArray(parsed.skills) ? parsed.skills : [],
          projects: Array.isArray(parsed.projects) ? parsed.projects : [],
          achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
        };
      }
    } catch (error) {
      console.error('Failed to load profile data', error);
    }
    return this.getDefaultProfile();
  }

  saveProfile() {
    try {
      localStorage.setItem(this.profileStorageKey, JSON.stringify(this.userProfile));
    } catch (error) {
      console.error('Failed to save profile data', error);
    }
  }

  getDefaultProfile() {
    return {
      name: '',
      title: '',
      bio: '',
      skills: [],
      projects: [],
      achievements: [],
      github: '',
      linkedin: '',
      photo: '',
    };
  }

  updateLeaderboardData() {
    // Store user data for leaderboard when profile is updated
    if (this.currentUser && this.userProfile) {
      const leaderboardData = {
        userId: this.currentUser.id || this.currentUser._id,
        name: this.currentUser.name || this.userProfile.name,
        specialization: this.userProfile.title || 'Developer',
        projects: this.userProfile.projects?.length || 0,
        skills: this.userProfile.skills || [],
        points: this.calculateUserPoints(
          this.userProfile.projects?.length || 0,
          this.userProfile.skills?.length || 0
        ),
        updatedAt: new Date().toISOString(),
      };

      try {
        localStorage.setItem(`leaderboard_${leaderboardData.userId}`, JSON.stringify(leaderboardData));
      } catch (error) {
        console.error('Failed to save leaderboard data', error);
      }
    }
  }

  setupMessaging() {
    // Setup message buttons in team finder
    document.querySelectorAll('[data-message]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const recipientName = btn.getAttribute('data-message');
        this.openMessageModal(recipientName);
      });
    });

    // Setup connect buttons
    document.querySelectorAll('[data-connect]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const recipientName = btn.getAttribute('data-connect');
        this.showNotification(`Connection request sent to ${recipientName}!`, 'success');
      });
    });

    // Setup join team buttons
    document.querySelectorAll('[data-join]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const teamName = btn.getAttribute('data-join');
        this.showNotification(`Join request sent to ${teamName}!`, 'success');
      });
    });

    // Setup message modal
    const modal = document.getElementById('messageModal');
    const closeModalBtn = document.getElementById('closeMessageModal');
    const modalForm = document.getElementById('modalSendMessageForm');

    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', () => {
        this.closeMessageModal();
      });
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.closeMessageModal();
        }
      });
    }

    if (modalForm) {
      modalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('modalMessageInput');
        const message = input.value.trim();
        if (message && this.currentConversation) {
          this.sendMessage(this.currentConversation, message);
          input.value = '';
        }
      });
    }

    // Setup messages page
    const closeMessageViewBtn = document.getElementById('closeMessageView');
    const sendMessageForm = document.getElementById('sendMessageForm');

    if (closeMessageViewBtn) {
      closeMessageViewBtn.addEventListener('click', () => {
        this.closeMessageView();
      });
    }

    if (sendMessageForm) {
      sendMessageForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('messageInput');
        const message = input.value.trim();
        if (message && this.currentConversation) {
          this.sendMessage(this.currentConversation, message);
          input.value = '';
        }
      });
    }

    // Update message badge on page load
    this.updateMessageBadge();
    this.renderConversations();
  }

  openMessageModal(recipientName) {
    if (!this.currentUser) {
      this.showNotification('Please sign in to send messages', 'error');
      return;
    }

    this.currentConversation = recipientName;
    const modal = document.getElementById('messageModal');
    const recipientNameEl = document.getElementById('modalRecipientName');
    const threadEl = document.getElementById('modalMessageThread');

    if (recipientNameEl) {
      recipientNameEl.textContent = `Message ${recipientName}`;
    }

    if (threadEl) {
      this.renderMessageThread(threadEl, recipientName);
    }

    if (modal) {
      modal.classList.add('open');
      setTimeout(() => {
        document.getElementById('modalMessageInput')?.focus();
        if (threadEl) {
          threadEl.scrollTop = threadEl.scrollHeight;
        }
      }, 100);
    }
  }

  closeMessageModal() {
    const modal = document.getElementById('messageModal');
    if (modal) {
      modal.classList.remove('open');
      this.currentConversation = null;
    }
  }

  sendMessage(recipientName, messageText) {
    if (!this.currentUser) {
      return;
    }

    const senderName = this.currentUser.name || 'You';
    const message = {
      id: Date.now().toString(),
      sender: senderName,
      recipient: recipientName,
      message: messageText,
      timestamp: new Date().toISOString(),
      read: false,
    };

    const messages = this.loadMessages();
    messages.push(message);
    this.saveMessages(messages);

    // Update UI
    this.updateMessageBadge();
    
    // If modal is open, refresh thread
    const modal = document.getElementById('messageModal');
    if (modal && modal.classList.contains('open')) {
      const threadEl = document.getElementById('modalMessageThread');
      if (threadEl) {
        this.renderMessageThread(threadEl, recipientName);
        setTimeout(() => {
          threadEl.scrollTop = threadEl.scrollHeight;
        }, 100);
      }
    }

    // If messages page is open, refresh
    if (this.currentPage === 'messages') {
      this.renderConversations();
      if (this.currentConversation === recipientName) {
        const threadEl = document.getElementById('messageThread');
        if (threadEl) {
          this.renderMessageThread(threadEl, recipientName);
          setTimeout(() => {
            threadEl.scrollTop = threadEl.scrollHeight;
          }, 100);
        }
      }
    }

    this.showNotification('Message sent!', 'success');
  }

  loadMessages() {
    try {
      const stored = localStorage.getItem(this.messagesStorageKey);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load messages', error);
    }
    return [];
  }

  saveMessages(messages) {
    try {
      localStorage.setItem(this.messagesStorageKey, JSON.stringify(messages));
    } catch (error) {
      console.error('Failed to save messages', error);
    }
  }

  renderMessageThread(container, recipientName) {
    if (!container) return;

    const messages = this.loadMessages();
    const senderName = this.currentUser?.name || 'You';
    
    // Get messages between current user and recipient
    const conversationMessages = messages.filter(msg => 
      (msg.sender === senderName && msg.recipient === recipientName) ||
      (msg.sender === recipientName && msg.recipient === senderName)
    ).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    container.innerHTML = '';

    if (conversationMessages.length === 0) {
      container.innerHTML = '<p class="placeholder-text" style="text-align: center; padding: 2rem;">No messages yet. Start the conversation!</p>';
      return;
    }

    conversationMessages.forEach(msg => {
      const isSent = msg.sender === senderName;
      const messageEl = document.createElement('div');
      messageEl.className = `message-item ${isSent ? 'sent' : 'received'}`;

      const bubble = document.createElement('div');
      bubble.className = 'message-bubble';
      bubble.textContent = msg.message;

      const time = document.createElement('div');
      time.className = 'message-time';
      time.textContent = this.formatMessageTime(msg.timestamp);

      messageEl.appendChild(bubble);
      messageEl.appendChild(time);
      container.appendChild(messageEl);
    });

    // Mark messages as read
    const allMessages = this.loadMessages();
    const unreadMessages = conversationMessages.filter(msg => 
      msg.recipient === senderName && !msg.read
    );
    if (unreadMessages.length > 0) {
      unreadMessages.forEach(msg => {
        const index = allMessages.findIndex(m => m.id === msg.id);
        if (index !== -1) {
          allMessages[index].read = true;
        }
      });
      this.saveMessages(allMessages);
      this.updateMessageBadge();
    }
  }

  renderConversations() {
    const container = document.getElementById('conversationsList');
    if (!container) return;

    const messages = this.loadMessages();
    const senderName = this.currentUser?.name || 'You';

    // Get unique recipients
    const recipients = new Set();
    messages.forEach(msg => {
      if (msg.sender === senderName) {
        recipients.add(msg.recipient);
      } else if (msg.recipient === senderName) {
        recipients.add(msg.sender);
      }
    });

    if (recipients.size === 0) {
      container.innerHTML = '<p class="placeholder-text" style="text-align: center; padding: 2rem;">No conversations yet. Start messaging from Team Finder!</p>';
      return;
    }

    container.innerHTML = '';

    Array.from(recipients).forEach(recipient => {
      const conversationMessages = messages.filter(msg => 
        (msg.sender === senderName && msg.recipient === recipient) ||
        (msg.sender === recipient && msg.recipient === senderName)
      ).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

      const lastMessage = conversationMessages[0];
      const unreadCount = conversationMessages.filter(msg => 
        msg.recipient === senderName && !msg.read
      ).length;

      const item = document.createElement('div');
      item.className = 'conversation-item';
      if (this.currentConversation === recipient) {
        item.classList.add('active');
      }

      item.innerHTML = `
        <div class="conversation-name">${recipient}</div>
        <div class="conversation-preview">${lastMessage?.message || 'No messages'}</div>
        <div class="conversation-time">${lastMessage ? this.formatMessageTime(lastMessage.timestamp) : ''}</div>
        ${unreadCount > 0 ? `<div class="conversation-unread">${unreadCount}</div>` : ''}
      `;

      item.addEventListener('click', () => {
        this.openConversation(recipient);
      });

      container.appendChild(item);
    });
  }

  openConversation(recipientName) {
    this.currentConversation = recipientName;
    
    // Update UI
    document.querySelectorAll('.conversation-item').forEach(item => {
      item.classList.remove('active');
    });
    event?.currentTarget?.classList.add('active');

    const messageView = document.getElementById('messageView');
    const noMessageSelected = document.getElementById('noMessageSelected');
    const recipientNameEl = document.getElementById('messageRecipientName');
    const threadEl = document.getElementById('messageThread');

    if (messageView) messageView.style.display = 'block';
    if (noMessageSelected) noMessageSelected.style.display = 'none';
    if (recipientNameEl) recipientNameEl.textContent = recipientName;
    if (threadEl) {
      this.renderMessageThread(threadEl, recipientName);
      setTimeout(() => {
        threadEl.scrollTop = threadEl.scrollHeight;
      }, 100);
    }

    document.getElementById('messageInput')?.focus();
  }

  closeMessageView() {
    this.currentConversation = null;
    const messageView = document.getElementById('messageView');
    const noMessageSelected = document.getElementById('noMessageSelected');
    
    if (messageView) messageView.style.display = 'none';
    if (noMessageSelected) noMessageSelected.style.display = 'block';
  }

  updateMessageBadge() {
    if (!this.currentUser) return;

    const messages = this.loadMessages();
    const senderName = this.currentUser.name || 'You';
    const unreadCount = messages.filter(msg => 
      msg.recipient === senderName && !msg.read
    ).length;

    const badge = document.getElementById('messageBadge');
    if (badge) {
      if (unreadCount > 0) {
        badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
        badge.style.display = 'inline-block';
      } else {
        badge.style.display = 'none';
      }
    }
  }

  formatMessageTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return date.toLocaleDateString();
  }

  async renderLeaderboard() {
    const container = document.getElementById('leaderboardList');
    if (!container) return;

    try {
      // Try to fetch users from API
      const users = await this.fetchLeaderboardUsers();
      
      if (users && users.length > 0) {
        // Sort by points (descending)
        users.sort((a, b) => (b.points || 0) - (a.points || 0));
        
        container.innerHTML = '';
        
        users.forEach((user, index) => {
          const rank = index + 1;
          const item = this.createLeaderboardItem(user, rank);
          container.appendChild(item);
        });
      } else {
        // Fallback to static data if no users found
        this.renderStaticLeaderboard(container);
      }
    } catch (error) {
      console.error('Error rendering leaderboard:', error);
      // Fallback to static data on error
      const container = document.getElementById('leaderboardList');
      if (container) {
        this.renderStaticLeaderboard(container);
      }
    }
  }

  async fetchLeaderboardUsers() {
    try {
      // Try to fetch from API
      const response = await fetch(`${this.apiUrl}/users/leaderboard`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        return data.users || [];
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard from API:', error);
    }

    // Fallback: Get users from localStorage (registered users)
    return this.getLocalLeaderboardUsers();
  }

  getLocalLeaderboardUsers() {
    const users = [];
    
    // Get all leaderboard entries from localStorage
    const allKeys = Object.keys(localStorage);
    const leaderboardKeys = allKeys.filter(key => key.startsWith('leaderboard_'));
    
    leaderboardKeys.forEach(key => {
      try {
        const data = JSON.parse(localStorage.getItem(key));
        if (data && data.name) {
          users.push(data);
        }
      } catch (error) {
        console.error('Error parsing leaderboard data:', error);
      }
    });

    // Get current user's profile if logged in
    if (this.currentUser && this.userProfile) {
      const projects = this.userProfile.projects || [];
      const skills = this.userProfile.skills || [];
      const points = this.calculateUserPoints(projects.length, skills.length);
      
      const currentUserData = {
        id: this.currentUser.id || this.currentUser._id,
        name: this.currentUser.name || this.userProfile.name || 'User',
        specialization: this.userProfile.title || 'Developer',
        projects: projects.length,
        skills: skills,
        points: points,
      };

      // Check if already in list, if not add it
      const existingIndex = users.findIndex(u => u.id === currentUserData.id);
      if (existingIndex >= 0) {
        users[existingIndex] = currentUserData;
      } else {
        users.push(currentUserData);
      }
    }

    return users;
  }

  calculateUserPoints(projectCount, skillCount) {
    // Calculate points based on projects and skills
    return (projectCount * 100) + (skillCount * 50);
  }

  createLeaderboardItem(user, rank) {
    const item = document.createElement('div');
    item.className = 'leaderboard-item';

    const rankClass = rank === 1 ? 'rank-1' : rank === 2 ? 'rank-2' : rank === 3 ? 'rank-3' : '';
    const rankEl = document.createElement('div');
    rankEl.className = `rank ${rankClass}`;
    rankEl.textContent = rank;

    const userInfo = document.createElement('div');
    userInfo.className = 'user-info';

    const userName = document.createElement('div');
    userName.className = 'user-name';
    userName.textContent = user.name;

    const specialization = document.createElement('div');
    specialization.className = 'user-specialization';
    const badgeColor = rank % 3 === 0 ? 'badge-cyan' : rank % 3 === 1 ? 'badge-pink' : 'badge-green';
    specialization.innerHTML = `<span class="badge ${badgeColor}">${user.specialization}</span>`;

    const stats = document.createElement('div');
    stats.className = 'user-stats';
    
    const projectBadge = document.createElement('span');
    projectBadge.className = 'stat-badge';
    projectBadge.innerHTML = `<strong>${user.projects || 0}</strong> Projects`;

    const skillsBadge = document.createElement('span');
    skillsBadge.className = 'stat-badge';
    const skillsText = (user.skills || []).slice(0, 3).map(skill => `<strong>${skill}</strong>`).join(', ');
    skillsBadge.innerHTML = skillsText || '<strong>No skills listed</strong>';

    stats.appendChild(projectBadge);
    stats.appendChild(skillsBadge);

    userInfo.appendChild(userName);
    userInfo.appendChild(specialization);
    userInfo.appendChild(stats);

    const points = document.createElement('div');
    points.className = 'user-points';
    points.textContent = (user.points || 0).toLocaleString();

    item.appendChild(rankEl);
    item.appendChild(userInfo);
    item.appendChild(points);

    return item;
  }

  renderStaticLeaderboard(container) {
    // Keep the static leaderboard as fallback
    // This is already in the HTML, so we don't need to recreate it
    // Just ensure it's visible
    if (container.children.length === 0) {
      // If container is empty, we could reload the page or show a message
      console.log('No users found, showing static leaderboard');
    }
  }

  async loadUserProjects() {
    if (!this.token) {
      return;
    }

    try {
      const response = await fetch(`${this.apiUrl}/projects/user/my-projects`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        this.renderDashboardProjects(data.projects || []);
        this.updateDashboardStats(data.projects || []);
      } else {
        // If no projects or error, show empty state
        this.renderDashboardProjects([]);
        this.updateDashboardStats([]);
      }
    } catch (error) {
      console.error('Error loading user projects:', error);
      // On error, keep static content
    }
  }

  renderDashboardProjects(projects) {
    const container = document.getElementById('dashboardProjects');
    if (!container) {
      return;
    }

    // Clear existing content
    container.innerHTML = '';

    if (projects.length === 0) {
      const emptyCard = document.createElement('div');
      emptyCard.className = 'glass-card project-card';
      emptyCard.style.gridColumn = '1 / -1';
      emptyCard.style.textAlign = 'center';
      emptyCard.style.padding = '3rem';
      emptyCard.innerHTML = `
        <p style="color: var(--text-secondary); margin-bottom: 1rem;">You haven't created any projects yet.</p>
        <button class="btn btn-primary" data-page="createproject">Create Your First Project</button>
      `;
      container.appendChild(emptyCard);
      return;
    }

    // Show only the 4 most recent projects
    const recentProjects = projects.slice(0, 4);

    recentProjects.forEach((project, index) => {
      const card = document.createElement('div');
      card.className = 'glass-card project-card';

      const title = document.createElement('h3');
      title.textContent = project.name;
      card.appendChild(title);

      const description = document.createElement('p');
      description.style.color = 'var(--text-secondary)';
      description.style.margin = '1rem 0';
      description.textContent = project.description || 'No description provided.';
      card.appendChild(description);

      // Tech stack badges
      if (project.techStack && project.techStack.length > 0) {
        const techContainer = document.createElement('div');
        project.techStack.slice(0, 5).forEach((tech, techIndex) => {
          const badge = document.createElement('span');
          const badgeClasses = ['badge'];
          if (techIndex % 3 === 0) {
            badgeClasses.push('badge-cyan');
          } else if (techIndex % 3 === 1) {
            badgeClasses.push('badge-pink');
          } else {
            badgeClasses.push('badge-green');
          }
          badge.className = badgeClasses.join(' ');
          badge.textContent = tech;
          techContainer.appendChild(badge);
        });
        card.appendChild(techContainer);
      }

      // Project meta info
      const meta = document.createElement('div');
      meta.style.marginTop = '1rem';
      meta.style.fontSize = '0.9rem';
      meta.style.color = 'var(--text-secondary)';
      meta.innerHTML = `
        <div style="margin-bottom: 0.5rem;">
          <strong>Category:</strong> ${project.category} | 
          <strong>Duration:</strong> ${project.duration}
        </div>
        <div>
          <strong>Team:</strong> ${project.membersCount || 1}/${project.teamSizeNeeded} members
        </div>
      `;
      card.appendChild(meta);

      const openBtn = document.createElement('button');
      openBtn.className = 'btn btn-secondary';
      openBtn.style.marginTop = '1rem';
      openBtn.textContent = 'Open Project';
      openBtn.setAttribute('data-page', 'collaboration');
      card.appendChild(openBtn);

      container.appendChild(card);
    });
  }

  updateDashboardStats(projects) {
    const activeProjects = projects.filter(p => p.status === 'active').length;
    const totalMembers = projects.reduce((sum, p) => sum + (p.membersCount || 1), 0);
    const totalPoints = this.calculateUserPoints(projects.length, 0);

    const activeProjectsEl = document.getElementById('activeProjectsCount');
    const teamMembersEl = document.getElementById('teamMembersCount');
    const totalPointsEl = document.getElementById('totalPointsCount');

    if (activeProjectsEl) {
      activeProjectsEl.textContent = activeProjects;
    }
    if (teamMembersEl) {
      teamMembersEl.textContent = totalMembers;
    }
    if (totalPointsEl) {
      totalPointsEl.textContent = totalPoints >= 1000 ? `${(totalPoints / 1000).toFixed(1)}k` : totalPoints;
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new CrewConnect();
});
