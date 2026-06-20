/* ==========================================================================
   AUTHENTICATION LOGIC - MINDCARE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Default Mock Account creation for easy testing
    if (!localStorage.getItem('registered_users')) {
        const defaultUsers = [
            { name: 'Alex Mercer', email: 'student@mindcare.edu', password: 'password123', role: 'student' }
        ];
        localStorage.setItem('registered_users', JSON.stringify(defaultUsers));
    }

    // 1. Password Visibility Toggle
    const togglePasswordButtons = document.querySelectorAll('.password-toggle');
    togglePasswordButtons.forEach(button => {
        button.addEventListener('click', () => {
            const inputWrapper = button.closest('.input-wrapper');
            const passwordInput = inputWrapper.querySelector('input');
            const icon = button.querySelector('i') || button;

            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                button.innerHTML = '<i data-lucide="eye-off"></i>';
            } else {
                passwordInput.type = 'password';
                button.innerHTML = '<i data-lucide="eye"></i>';
            }
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        });
    });

    // 2. Password Strength Meter (Signup Page Only)
    const passwordInput = document.getElementById('signup-password');
    const strengthBar = document.querySelector('.strength-bar');
    
    if (passwordInput && strengthBar) {
        passwordInput.addEventListener('input', () => {
            const val = passwordInput.value;
            let score = 0;
            
            if (val.length >= 6) score += 20;
            if (val.length >= 10) score += 20;
            if (/[A-Z]/.test(val)) score += 20;
            if (/[0-9]/.test(val)) score += 20;
            if (/[^A-Za-z0-9]/.test(val)) score += 20;

            strengthBar.style.width = score + '%';

            // Color adjustments
            if (score <= 40) {
                strengthBar.style.backgroundColor = 'var(--danger)';
            } else if (score <= 80) {
                strengthBar.style.backgroundColor = 'var(--warning)';
            } else {
                strengthBar.style.backgroundColor = 'var(--success)';
            }
        });
    }

    // 3. Form Validation and Errors
    const setError = (groupElement, message) => {
        groupElement.classList.add('has-error');
        const errorMsg = groupElement.querySelector('.form-error-msg');
        if (errorMsg) {
            errorMsg.textContent = message;
        }
    };

    const clearError = (groupElement) => {
        groupElement.classList.remove('has-error');
    };

    // 4. Handle Mock Login
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const emailGroup = document.getElementById('email-group');
            const passGroup = document.getElementById('pass-group');
            const emailInput = document.getElementById('login-email');
            const passInput = document.getElementById('login-password');
            const submitBtn = loginForm.querySelector('.btn-primary');

            let isValid = true;
            clearError(emailGroup);
            clearError(passGroup);

            // Validation
            if (!emailInput.value.trim()) {
                setError(emailGroup, 'Email is required');
                isValid = false;
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value)) {
                setError(emailGroup, 'Invalid email format');
                isValid = false;
            }

            if (!passInput.value) {
                setError(passGroup, 'Password is required');
                isValid = false;
            }

            if (!isValid) return;

            // Mock DB check
            const registeredUsers = JSON.parse(localStorage.getItem('registered_users')) || [];
            const matchedUser = registeredUsers.find(
                u => u.email.toLowerCase() === emailInput.value.trim().toLowerCase() && u.password === passInput.value
            );

            if (matchedUser) {
                // Animate login state
                submitBtn.innerHTML = 'Signing In... <span class="shimmer-bg" style="display:inline-block;width:12px;height:12px;border-radius:50%;border:2px solid white;border-top-color:transparent;animation:spin 1s infinite linear"></span>';
                submitBtn.disabled = true;

                setTimeout(() => {
                    localStorage.setItem('mindcare_user', JSON.stringify({
                        name: matchedUser.name,
                        email: matchedUser.email,
                        role: matchedUser.role
                    }));
                    
                    // Route to dashboard or redirect parameter
                    const urlParams = new URLSearchParams(window.location.search);
                    const redirect = urlParams.get('redirect') || 'dashboard.html';
                    window.location.href = redirect;
                }, 1200);
            } else {
                setError(emailGroup, 'Invalid email or password');
                setError(passGroup, 'Invalid email or password');
            }
        });
    }

    // 5. Handle Mock Signup
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const nameGroup = document.getElementById('name-group');
            const emailGroup = document.getElementById('email-group');
            const passGroup = document.getElementById('pass-group');
            const confirmGroup = document.getElementById('confirm-group');

            const nameInput = document.getElementById('signup-name');
            const emailInput = document.getElementById('signup-email');
            const passInput = document.getElementById('signup-password');
            const confirmInput = document.getElementById('signup-confirm');
            const roleSelect = document.getElementById('signup-role');
            const submitBtn = signupForm.querySelector('.btn-primary');

            let isValid = true;
            clearError(nameGroup);
            clearError(emailGroup);
            clearError(passGroup);
            clearError(confirmGroup);

            // Validation
            if (!nameInput.value.trim()) {
                setError(nameGroup, 'Full name is required');
                isValid = false;
            }

            if (!emailInput.value.trim()) {
                setError(emailGroup, 'Email is required');
                isValid = false;
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value)) {
                setError(emailGroup, 'Invalid email format');
                isValid = false;
            }

            if (passInput.value.length < 6) {
                setError(passGroup, 'Password must be at least 6 characters');
                isValid = false;
            }

            if (confirmInput.value !== passInput.value) {
                setError(confirmGroup, 'Passwords do not match');
                isValid = false;
            }

            if (!isValid) return;

            // Check if user already exists
            const registeredUsers = JSON.parse(localStorage.getItem('registered_users')) || [];
            const userExists = registeredUsers.some(u => u.email.toLowerCase() === emailInput.value.trim().toLowerCase());

            if (userExists) {
                setError(emailGroup, 'Email is already registered');
                return;
            }

            // Save user
            const newUser = {
                name: nameInput.value.trim(),
                email: emailInput.value.trim().toLowerCase(),
                password: passInput.value,
                role: roleSelect ? roleSelect.value : 'student'
            };

            registeredUsers.push(newUser);
            localStorage.setItem('registered_users', JSON.stringify(registeredUsers));

            // Animate signup state
            submitBtn.innerHTML = 'Registering Account...';
            submitBtn.disabled = true;

            setTimeout(() => {
                // Log the user in
                localStorage.setItem('mindcare_user', JSON.stringify({
                    name: newUser.name,
                    email: newUser.email,
                    role: newUser.role
                }));
                
                window.location.href = 'dashboard.html';
            }, 1200);
        });
    }
});
